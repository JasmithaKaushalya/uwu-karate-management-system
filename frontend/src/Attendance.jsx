import React, { useState } from 'react'

export default function Attendance({ members, sessions, selected, openPage, save, setDirty }) {
  const [present, setPresent] = useState(selected?.present || [])
  const [saved, setSaved] = useState(false)

  if (!members.length || !selected) return <div className="empty">
    <h2>{!members.length ? 'Add your team first' : 'No sessions available'}</h2>
    <p>Attendance needs at least one member and a session dated today or earlier.</p>
    <button onClick={() => openPage(!members.length ? 'Members' : 'Training')}>
      {!members.length ? 'Go to Members' : 'Go to Training'}
    </button>
  </div>

  function toggle(id) {
    if (present.includes(id)) setPresent(present.filter(item => item !== id))
    else setPresent([...present, id])
    setDirty(true)
    setSaved(false)
  }

  async function submit() {
    if (!present.length && !confirm('Save this session with nobody present?')) return
    const ok = await save('/training/' + selected._id + '/attendance', 'PUT', { present })
    setSaved(ok)
  }

  return <>
    <div className="tools">
      <select aria-label="Training session" value={selected._id}
        onChange={e => openPage('Attendance', e.target.value)}>
        {sessions.map(session =>
          <option key={session._id} value={session._id}>
            {session.date} · {session.time} · {session.topic}
          </option>)}
      </select>
      <strong>{present.length} present</strong>
    </div>
    <div className="list">
      <div className="instruction">Tick the members who attended at {selected.venue}.</div>
      {members.map(member => <label className="row" key={member._id}>
        <input type="checkbox" checked={present.includes(member._id)} onChange={() => toggle(member._id)} />
        <span><strong>{member.name}</strong><small>{member.studentId}</small></span>
        <span><span className={'belt ' + member.belt}></span>{member.belt}</span>
      </label>)}
    </div>
    <div className="actions">
      <span role="status">{saved && 'Attendance saved.'}</span>
      <button className="primary" onClick={submit}>Save attendance</button>
    </div>
  </>
}
