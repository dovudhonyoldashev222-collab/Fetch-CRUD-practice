import { useEffect, useMemo, useState } from 'react'
import './App.css'

function App() {
  const [role, setRole] = useState('student')
  const [data, setData] = useState({ students: [], teachers: [], admins: [] })
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 'asc' })
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    id: null,
    firstname: '',
    lastname: '',
    developer: '',
    age: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    // localStorage
    localStorage.removeItem('students')
    localStorage.removeItem('teachers')
    
    ; (async () => {
      setLoading(true)
      try {
        const res = await fetch('/data.json')
        if (!res.ok) throw new Error('no data.json')
        const json = await res.json()
        setData({ students: json.students || [], teachers: json.teachers || [], admins: json.admins || [] })
        localStorage.setItem('students', JSON.stringify(json.students || []))
        localStorage.setItem('teachers', JSON.stringify(json.teachers || []))
        localStorage.setItem('admins', JSON.stringify(json.admins || []))
      } catch (error) {
        console.error('Data fetch error:', error)
       //////
        const initialData = {
          students: [
            { id: 1, firstname: "Sarvar", lastname: "Komilov", developer: "Frontend", age: 22, job: "student" },
            { id: 2, firstname: "Aziz", lastname: "Karimov", developer: "Frontend", age: 21, job: "student" },
            { id: 3, firstname: "Jasur", lastname: "Abdullayev", developer: "Backend", age: 23, job: "student" },
            { id: 4, firstname: "Bekzod", lastname: "Tursunov", developer: "Fullstack", age: 24, job: "student" },
            { id: 5, firstname: "Dilshod", lastname: "Qodirov", developer: "Frontend", age: 20, job: "student" }
          ],
          teachers: [
            { id: 1, firstname: "Hamidullo", lastname: "Abdullayev", developer: "Frontend", age: 23, job: "teacher" },
            { id: 2, firstname: "Alisher", lastname: "Karimov", developer: "Backend", age: 28, job: "teacher" },
            { id: 3, firstname: "Sherzod", lastname: "Toshpulatov", developer: "Fullstack", age: 30, job: "teacher" }
          ]
        }
        setData(initialData)
        localStorage.setItem('students', JSON.stringify(initialData.students))
        localStorage.setItem('teachers', JSON.stringify(initialData.teachers))
        localStorage.setItem('admins', JSON.stringify(initialData.admins || []))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  useEffect(() => {
    localStorage.setItem('students', JSON.stringify(data.students))
    localStorage.setItem('teachers', JSON.stringify(data.teachers))
    localStorage.setItem('admins', JSON.stringify(data.admins))
  }, [data])

  const activeList = role === 'teacher' ? data.teachers : role === 'admin' ? data.admins : data.students

  const rows = useMemo(() => {
    let arr = [...activeList]
    const term = search.trim().toLowerCase()
    if (term) {
      arr = arr.filter(
        x =>
          String(x.firstname || '').toLowerCase().includes(term) ||
          String(x.lastname || '').toLowerCase().includes(term),
      )
    }
    if (sort.key) {
      const dir = sort.dir === 'asc' ? 1 : -1
      arr.sort((a, b) => {
        const va = a[sort.key]
        const vb = b[sort.key]
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
        return String(va).localeCompare(String(vb)) * dir
      })
    }
    return arr
  }, [activeList, search, sort])

  function roleLabel() {
    return role === 'teacher' ? 'Teacher' : role === 'admin' ? 'Admin' : 'Student'
  }

  function devClass(dev) {
    const m = (dev || '').toLowerCase()
    if (m === 'frontend') return 'frontend'
    if (m === 'backend') return 'backend'
    if (m === 'fullstack') return 'fullstack'
    return ''
  }

  function nextId() {
    let max = 0
    activeList.forEach(x => {
      if (Number(x.id) > max) max = Number(x.id)
    })
    return max + 1
  }

  function onCreate() {
    setEditing(null)
    setForm({ id: null, firstname: '', lastname: '', developer: '', age: '' })
    setErrors({})
    setOpen(true)
  }

  function onEdit(id) {
    const item = activeList.find(x => x.id === id)
    if (!item) return
    setEditing(item)
    setForm({
      id: item.id,
      firstname: item.firstname || '',
      lastname: item.lastname || '',
      developer: item.developer || '',
      age: String(item.age ?? ''),
    })
    setErrors({})
    setOpen(true)
  }

  function onDelete(id) {
    const list = activeList.filter(x => x.id !== id)
    if (role === 'teacher') setData(d => ({ ...d, teachers: list }))
    else if (role === 'admin') setData(d => ({ ...d, admins: list }))
    else setData(d => ({ ...d, students: list }))
  }

  function validate() {
    const e = {}
    if (!form.firstname.trim()) e.firstname = true
    if (!form.lastname.trim()) e.lastname = true
    // Developer va Age
    const age = parseInt(form.age, 10)
    // Faqat age kiritilgan bo'lsa,
    if (form.age && (!Number.isFinite(age) || age <= 0)) e.age = true
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function onSave() {
    if (!validate()) return
    const payload = {
      id: form.id != null ? form.id : nextId(),
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      developer: form.developer || '', // Bo'sh bo'lishi mumkin
      age: form.age ? parseInt(form.age, 10) : null, // Bo'sh bo'lishi mumkin
      job: role === 'teacher' ? 'teacher' : role === 'admin' ? 'admin' : 'student'
    }
    let list = activeList
    if (editing) list = list.map(x => (x.id === editing.id ? { ...x, ...payload } : x))
    else list = list.concat(payload)
    if (role === 'teacher') setData(d => ({ ...d, teachers: list }))
    else if (role === 'admin') setData(d => ({ ...d, admins: list }))
    else setData(d => ({ ...d, students: list }))
    setOpen(false)
    setEditing(null)
  }

  function onSort(key) {
    setSort(s => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))
  }

  function escapeHTML(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  function closeModal() {
    setOpen(false)
    setEditing(null)
  }

  return (
    <div className="table-wrapper">
      {loading && (
        <div className="loading active">
          <div className="spinner"></div>
        </div>
      )}

      <div className="table-header">
        <h2>{roleLabel()}s List</h2>
        <div className="header-actions">
          <div className="searchByUser">
            <button className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}>
              Student
            </button>
            <button className={role === 'teacher' ? 'active' : ''} onClick={() => setRole('teacher')}>
              Teacher
            </button>
            <button className={role === 'admin' ? 'active' : ''} onClick={() => setRole('admin')}>
              Admin
            </button>
          </div>
          <input type="search" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn-create" onClick={onCreate}>
            + Create
          </button>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th className={'sortable' + (sort.key === 'firstname' ? ' active' : '')} onClick={() => onSort('firstname')}>
              Firstname <span className="sort-icons"> ▲ ▼ </span>
            </th>
            <th className={'sortable' + (sort.key === 'lastname' ? ' active' : '')} onClick={() => onSort('lastname')}>
              Lastname <span className="sort-icons"> ▲ ▼ </span>
            </th>
            <th className={'sortable' + (sort.key === 'developer' ? ' active' : '')} onClick={() => onSort('developer')}>
              Developer <span className="sort-icons"> ▲ ▼ </span>
            </th>
            <th className={'sortable' + (sort.key === 'age' ? ' active' : '')} onClick={() => onSort('age')}>
              Age <span className="sort-icons"> ▲ ▼ </span>
            </th>
            <th>Job</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr className="empty-state">
              <td colSpan="8">
                <div className="empty">
                  <div className="empty-icon">
                    <svg
                      width="72"
                      height="72"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                  </div>
                  <div className="empty-text">
                    <h4>{search.trim() ? `"${escapeHTML(search.trim())}" bo'yicha natija topilmadi` : 'Ma\'lumot topilmadi'}</h4>
                    <p>Qidiruv so\'zini o\'zgartiring yoki filtrni almashtiring.</p>
                  </div>
                </div>
              </td>
            </tr>
          ) : (
            rows.map(x => (
              <tr key={x.id}>
                <td>{x.id ?? '-'}</td>
                <td className="image-cell">
                  {x.image ? (
                    <img src={x.image} alt={`${x.firstname} ${x.lastname}`} className="user-image" />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </td>
                <td>{x.firstname || '-'}</td>
                <td>{x.lastname || '-'}</td>
                <td className={devClass(x.developer)}>{x.developer || '-'}</td>
                <td>{x.age ? x.age : '-'}</td>
                <td>{roleLabel()}</td>
                <td className="actions">
                  <button className="btn-edit" onClick={() => onEdit(x.id)}>
                    Edit
                  </button>
                  <button className="btn-delete" onClick={() => onDelete(x.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {open && (
        <div className="modal-form active" onClick={e => e.target.classList.contains('modal-form') && closeModal()}>
          <div className="modal-content">
            <span className="close-modal" onClick={closeModal}>
              &times;
            </span>
            <h3>{editing ? `Edit ${roleLabel()}` : `Create ${roleLabel()}`}</h3>
            <div className={'form-error' + (Object.keys(errors).length ? ' active' : '')}>
              {Object.keys(errors).length
                ? 'Formani to\'g\'ri to\'ldiring: barcha maydonlar majburiy, Age > 0 bo\'lishi kerak.'
                : ''}
            </div>
            <div className="react-form">
              <div className="form-group">
                <label>Firstname</label>
                <input
                  className={errors.firstname ? 'input-error' : ''}
                  type="text"
                  placeholder="Enter firstname"
                  value={form.firstname}
                  onChange={e => setForm(f => ({ ...f, firstname: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Lastname</label>
                <input
                  className={errors.lastname ? 'input-error' : ''}
                  type="text"
                  placeholder="Enter lastname"
                  value={form.lastname}
                  onChange={e => setForm(f => ({ ...f, lastname: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label>Developer</label>
                <select
                  className={errors.developer ? 'input-error' : ''}
                  value={form.developer}
                  onChange={e => setForm(f => ({ ...f, developer: e.target.value }))}
                >
                  <option value="">Select developer</option>
                  <option>Frontend</option>
                  <option>Backend</option>
                  <option>Fullstack</option>
                </select>
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  className={errors.age ? 'input-error' : ''}
                  type="number"
                  placeholder="Enter age"
                  value={form.age}
                  onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-save" onClick={onSave}>
                  Save
                </button>
                <button type="button" className="btn-cancel" onClick={closeModal}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
