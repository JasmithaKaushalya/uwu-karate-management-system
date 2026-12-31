import React, { useState } from 'react'

const belts = ['White', 'Yellow', 'Orange', 'Green', 'Blue', 'Purple', 'Brown', 'Black']

export default function Members({ members, save, setDirty }) {
  const [form, setForm] = useState(null)
  const [search, setSearch] = useState('')
  const [level, setLevel] = useState('')

  const visible = members.filter(member => {
    const text = member.name + ' ' + member.studentId
    return text.toLowerCase().includes(search.trim().toLowerCase()) && (!level || member.belt === level)
  })

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.target))
    const ok = form._id ? await save('/members/' + form._id, 'PUT', data)
                        : await save('/members', 'POST', data)
    if (ok) {
      setForm(null)
      setSearch('')
      setLevel('')
    }
  }

  function remove(member) {
    if (confirm('Delete ' + member.name + ' from the team?')) {
      save('/members/' + member._id, 'DELETE')
    }
  }

  if (form) return <form onSubmit={submit} onChange={() => setDirty(true)}>
    <h2>{form._id ? 'Edit member' : 'Add member'}</h2>
    <label>Full name
      <input name="name" defaultValue={form.name} autoFocus required maxLength="70"
        placeholder="e.g. Amani Perera" pattern=".*\S.*" />
    </label>
    <label>Student number
      <input name="studentId" defaultValue={form.studentId} required maxLength="35"
        placeholder="e.g. UWU/ICT/23/001" pattern="[a-zA-Z0-9]+([\/\-][a-zA-Z0-9]+)*"
        title="Use letters and numbers separated by a slash or hyphen." />
    </label>
    <label>Belt
      <select name="belt" defaultValue={form.belt}>
        {belts.map(belt => <option key={belt}>{belt}</option>)}
      </select>
    </label>
    <div className="actions">
      <button type="button" onClick={() => { setForm(null); setDirty(false) }}>Cancel</button>
      <button className="primary">Save member</button>
    </div>
  </form>

  return <>
    <div className="tools">
      <input type="search" aria-label="Search members" placeholder="Search name or student number"
        value={search} onChange={e => setSearch(e.target.value)} />
      <select aria-label="Filter by belt" value={level} onChange={e => setLevel(e.target.value)}>
        <option value="">All belts</option>
        {belts.map(belt => <option key={belt}>{belt}</option>)}
      </select>
      <button className="primary" onClick={() => setForm({})}>+ Add member</button>
    </div>
    {visible.length === 0 ? <div className="empty">
      <h2>{members.length ? 'No matching members' : 'Your team list is empty'}</h2>
      <p>{members.length ? 'Try another name or belt.' : 'Add the first member to start taking attendance.'}</p>
    </div> : <div className="list">
      <table>
        <thead><tr><th>Member</th><th>Student number</th><th>Belt</th><th>Actions</th></tr></thead>
        <tbody>{visible.map(member => <tr key={member._id}>
          <td><strong>{member.name}</strong></td>
          <td>{member.studentId}</td>
          <td><span className={'belt ' + member.belt}></span>{member.belt}</td>
          <td>
            <button onClick={() => setForm(member)}>Edit</button>
            <button className="delete" onClick={() => remove(member)}>Delete</button>
          </td>
        </tr>)}</tbody>
      </table>
      <div className="total">{members.length === 1 ? '1 member' : 'Showing ' + visible.length + ' of ' + members.length + ' members'}</div>
    </div>}
  </>
}
