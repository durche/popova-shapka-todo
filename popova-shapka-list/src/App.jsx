import { useEffect, useMemo, useState } from 'react'
import { Mountain, Plus, Trash2, Check, Backpack, Users, PackageCheck, ListTodo, X, Snowflake, Sun, Coffee, Utensils, Car, ShieldCheck, MoreHorizontal } from 'lucide-react'

const categories = ['Food & Drinks', 'Clothing', 'Essentials', 'Activities', 'Transport', 'Other']
const icons = { 'Food & Drinks': Utensils, Clothing: Snowflake, Essentials: ShieldCheck, Activities: Sun, Transport: Car, Other: MoreHorizontal }
const API = '/api/items'

export default function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'Essentials', quantity: 1, assigned_to: '', notes: '' })

  async function loadItems() {
    try {
      const response = await fetch(API)
      if (!response.ok) throw new Error('Could not connect to the server.')
      setItems(await response.json())
      setError('')
    } catch { setError('Backend is not running. Start the app with npm run dev.') }
    finally { setLoading(false) }
  }
  useEffect(() => { loadItems() }, [])

  const packed = items.filter(item => item.packed).length
  const progress = items.length ? Math.round(packed / items.length * 100) : 0
  const visibleItems = useMemo(() => items.filter(item => filter === 'All' || (filter === 'Packed' ? item.packed : !item.packed && item.category === filter)), [items, filter])

  async function addItem(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    try {
      const response = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!response.ok) throw new Error()
      const item = await response.json()
      setItems(current => [item, ...current])
      setForm({ name: '', category: 'Essentials', quantity: 1, assigned_to: '', notes: '' })
      setShowForm(false)
      setError('')
    } catch { setError('Could not save item. Check that the backend is running.') }
  }
  async function toggleItem(item) {
    try {
      const response = await fetch(`${API}/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ packed: !item.packed }) })
      const updated = await response.json()
      setItems(current => current.map(row => row.id === item.id ? updated : row))
    } catch { setError('Could not update this item.') }
  }
  async function deleteItem(id) {
    try {
      await fetch(`${API}/${id}`, { method: 'DELETE' })
      setItems(current => current.filter(item => item.id !== id))
    } catch { setError('Could not delete this item.') }
  }
  async function clearPacked() {
    try {
      await fetch(API, { method: 'DELETE' })
      setItems(current => current.filter(item => !item.packed))
    } catch { setError('Could not clear packed items.') }
  }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><Mountain size={20}/></span><span>SHAPKA<span className="brand-light">LIST</span></span></a>
      <span className="trip-tag"><span className="live-dot"/> GROUP TRIP PLANNER</span>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span/> THE GROUP GETAWAY</div>
        <h1>Ready for<br/><em>the mountain?</em></h1>
        <p>One shared checklist. No forgotten essentials.<br/>Let's get everything ready for Popova Shapka.</p>
        <button className="add-button hero-add" onClick={() => setShowForm(true)}><Plus size={17}/> Add an item</button>
      </div>
      <div className="hero-art">
        <div className="sun-glow"/>
        <div className="mountain-back"/>
        <div className="mountain-front"/>
        <div className="mountain-snow"/>
        <div className="hero-stamp"><Mountain size={17}/><span>POPOVA<br/>SHAPKA</span></div>
        <div className="altitude">1,780 M <span>·</span> NORTH MACEDONIA</div>
      </div>
    </section>

    <section className="stats">
      <div className="stat-card progress-card">
        <div className="stat-top"><span className="stat-icon green"><PackageCheck size={18}/></span><span className="stat-label">PACKING PROGRESS</span><strong>{progress}%</strong></div>
        <div className="progress-track"><div style={{ width: `${progress}%` }}/></div>
        <div className="stat-foot">{packed} of {items.length} items packed</div>
      </div>
      <div className="stat-card"><div className="stat-top"><span className="stat-icon blue"><ListTodo size={18}/></span><span className="stat-label">TOTAL ITEMS</span></div><div className="stat-number">{items.length}</div><div className="stat-foot">Things on the checklist</div></div>
      <div className="stat-card"><div className="stat-top"><span className="stat-icon orange"><Backpack size={18}/></span><span className="stat-label">STILL TO PACK</span></div><div className="stat-number">{items.length - packed}</div><div className="stat-foot">Don't leave these behind</div></div>
    </section>

    <section className="list-section">
      <div className="section-heading"><div><div className="eyebrow dark">THE SHARED CHECKLIST</div><h2>What are we bringing?</h2></div><div className="heading-actions"><span className="member-label"><Users size={15}/> Everyone can contribute</span><button className="add-button desktop-add" onClick={() => setShowForm(true)}><Plus size={16}/> Add item</button></div></div>
      {error && <div className="error-banner">{error}</div>}
      <div className="filters">
        {['All', ...categories, 'Packed'].map(option => <button key={option} className={filter === option ? 'filter active' : 'filter'} onClick={() => setFilter(option)}>{option}</button>)}
      </div>
      {loading ? <div className="empty-state">Loading your checklist...</div> : visibleItems.length === 0 ? <div className="empty-state"><span className="empty-icon"><Backpack size={25}/></span><h3>{items.length ? 'Nothing in this category yet' : 'Your checklist starts here'}</h3><p>Add the things everyone should bring for the trip.</p><button className="text-button" onClick={() => setShowForm(true)}>Add the first item <Plus size={15}/></button></div> :
        <div className="items-list">{visibleItems.map(item => {
          const Icon = icons[item.category] || MoreHorizontal
          return <article className={`item-row ${item.packed ? 'is-packed' : ''}`} key={item.id}>
            <button className={`check-button ${item.packed ? 'checked' : ''}`} onClick={() => toggleItem(item)} aria-label="Toggle packed">{item.packed && <Check size={15}/>}</button>
            <div className="item-icon"><Icon size={18}/></div>
            <div className="item-main"><div className="item-name">{item.name}<span className="quantity">×{item.quantity}</span></div><div className="item-meta"><span>{item.category}</span>{item.assigned_to && <><i/> <span>For {item.assigned_to}</span></>}{item.notes && <><i/> <span>{item.notes}</span></>}</div></div>
            <span className={`status ${item.packed ? 'done' : ''}`}>{item.packed ? 'PACKED' : 'TO PACK'}</span>
            <button className="delete-button" onClick={() => deleteItem(item.id)} aria-label="Delete item"><Trash2 size={16}/></button>
          </article>
        })}</div>}
      {packed > 0 && <div className="list-footer"><span>{packed} item{packed === 1 ? '' : 's'} packed and ready</span><button onClick={clearPacked}>Clear packed items <Trash2 size={13}/></button></div>}
    </section>

    <footer><span>SHAPKA<span className="brand-light">LIST</span> <span className="footer-dot">·</span> MADE FOR THE GROUP</span><span>GOOD COMPANY. GREAT MOUNTAINS.</span></footer>

    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false) }}><form className="modal" onSubmit={addItem}>
      <div className="modal-head"><div><div className="eyebrow dark">ADD TO THE PLAN</div><h2>What should we bring?</h2></div><button type="button" className="close-button" onClick={() => setShowForm(false)}><X size={19}/></button></div>
      <label>Item name<input autoFocus required placeholder="e.g. Thermos, cards, speaker..." value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></label>
      <div className="form-grid"><label>Category<select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label>Quantity<input type="number" min="1" max="99" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})}/></label></div>
      <label>Who's bringing it? <span className="optional">OPTIONAL</span><input placeholder="e.g. Durim" value={form.assigned_to} onChange={e => setForm({...form, assigned_to: e.target.value})}/></label>
      <label>Notes <span className="optional">OPTIONAL</span><input placeholder="Any details..." value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}/></label>
      <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowForm(false)}>Cancel</button><button className="add-button" type="submit"><Plus size={16}/> Add to checklist</button></div>
    </form></div>}
  </main>
}
