import React, { useState } from 'react'

export default function Training({ sessions, today, save, setDirty, openPage }) {
  const [form, setForm] = useState(null)

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.target))
    const ok = form._id ? await save('/training/' + form._id, 'PUT', data)
                        : await save('/training', 'POST', data)
    if (ok) setForm(null)
  }

  function remove(session) {
    if (confirm('Delete ' + session.topic + ' on ' + session.date + ' and its attendance?')) {
      save('/training/' + session._id, 'DELETE')
    }
  }

  if (form) return <form onSubmit={submit} onChange={() => setDirty(true)}>
    <h2>{form._id ? 'Edit session' : 'Add session'}</h2>
    <label>Training focus
      <input name="topic" defaultValue={form.topic} autoFocus required maxLength="60"
        placeholder="e.g. Kata practice" pattern=".*\S.*" />
    </label>
    <div className="when">
      <label>Date<input type="date" name="date" required defaultValue={form.date || today} /></label>
      <label>Time<input type="time" name="time" required defaultValue={form.time || '17:00'} /></label>
    </div>
    <label>Venue
      <input name="venue" defaultValue={form.venue} required maxLength="60"
        placeholder="e.g. University gym" pattern=".*\S.*" />
    </label>
    <div className="actions">
      <button type="button" onClick={() => { setForm(null); setDirty(false) }}>Cancel</button>
      <button className="primary">Save session</button>
    </div>
  </form>

  return <>
    <div className="tools">
      <strong>{sessions.length === 1 ? '1 session' : sessions.length + ' sessions'}</strong>
      <button className="primary" onClick={() => setForm({})}>+ Add session</button>
    </div>
    {!sessions.length ? <div className="empty">
      <h2>No training sessions yet</h2><p>Add a date, time and venue for your first practice.</p>
    </div> : <div className="list">
      <table>
        <thead><tr><th>Session</th><th>Date &amp; time</th><th>Attendance</th><th>Actions</th></tr></thead>
        <tbody>{sessions.map(session => <tr key={session._id}>
          <td><strong>{session.topic}</strong><small>{session.venue}</small></td>
          <td>{session.date}<small>{session.time}</small></td>
          <td>{session.date > today ? 'Upcoming' :
            <button className="link" onClick={() => openPage('Attendance', session._id)}>
              {session.present ? session.present.length + ' present' : 'Take attendance'}
            </button>}
          </td>
          <td>
            <button onClick={() => setForm(session)}>Edit</button>
            <button className="delete" onClick={() => remove(session)}>Delete</button>
          </td>
        </tr>)}</tbody>
      </table>
    </div>}
  </>
}
