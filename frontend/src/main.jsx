import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Members from './Members'
import Training from './Training'
import Attendance from './Attendance'
import { request } from './api'
import './style.css'

function App() {
  const [page, setPage] = useState('Members')
  const [members, setMembers] = useState([])
  const [sessions, setSessions] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)

  async function load() {
    try {
      const roster = await request('/members')
      const training = await request('/training')
      setMembers(roster)
      setSessions(training)
      setError('')
    } catch {
      setError('Could not load the club records. Start MongoDB and the backend, then refresh.')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function save(path, method, data) {
    setSaving(true)
    try {
      await request(path, method, data)
      setDirty(false)
      await load()
      return true
    } catch (err) {
      alert(err.message === 'Failed to fetch' ? 'Check the backend and try again.' : err.message)
      return false
    } finally {
      setSaving(false)
    }
  }

  function openPage(next, id = '') {
    if (dirty && !confirm('Leave without saving your changes?')) return
    setDirty(false)
    setSelectedId(id)
    setPage(next)
  }

  // Compare dates using the club’s local time.
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Colombo' })
  const available = sessions.filter(session => session.date <= today)
  const selected = available.find(session => session._id === selectedId) || available[0]
  const titles = { Members: 'Team members', Training: 'Training sessions', Attendance: 'Attendance' }

  return <>
    <header>
      <div className="wrap top">
        <div className="brand"><img alt="" src="/belt.svg" />UWU Karate</div>
        <nav>
          {Object.keys(titles).map(tab =>
            <button key={tab} aria-current={page === tab ? 'page' : undefined}
              disabled={saving} onClick={() => { if (tab !== page) openPage(tab) }}>{tab}</button>
          )}
        </nav>
      </div>
    </header>
    <main className="wrap">
      <div className="banner">
        <span>Uva Wellassa University</span>
        <h1>{titles[page]}</h1>
      </div>
      {loading && <p>Loading club records…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && <fieldset disabled={saving}>
        {page === 'Members' && <Members members={members} save={save} setDirty={setDirty} />}
        {page === 'Training' && <Training sessions={sessions} today={today} save={save}
          setDirty={setDirty} openPage={openPage} />}
        {page === 'Attendance' && <Attendance key={selected?._id} members={members}
          sessions={available} selected={selected} openPage={openPage} save={save} setDirty={setDirty} />}
      </fieldset>}
    </main>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
