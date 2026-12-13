import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const app = express()
const PORT = process.env.PORT || 4000
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const db = new Database(path.join(__dirname, 'trip.sqlite'))
db.pragma('journal_mode = WAL')
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Other',
    quantity INTEGER NOT NULL DEFAULT 1,
    assigned_to TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    packed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)
app.use(cors())
app.use(express.json())

app.get('/api/items', (_req, res) => {
  res.json(db.prepare('SELECT * FROM items ORDER BY packed ASC, created_at DESC, id DESC').all())
})
app.post('/api/items', (req, res) => {
  const { name, category = 'Other', quantity = 1, assigned_to = '', notes = '' } = req.body || {}
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Item name is required.' })
  const result = db.prepare('INSERT INTO items (name, category, quantity, assigned_to, notes) VALUES (?, ?, ?, ?, ?)')
    .run(String(name).trim(), String(category), Math.max(1, Number(quantity) || 1), String(assigned_to), String(notes))
  res.status(201).json(db.prepare('SELECT * FROM items WHERE id = ?').get(result.lastInsertRowid))
})
app.patch('/api/items/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Item not found.' })
  const packed = req.body.packed === undefined ? existing.packed : (req.body.packed ? 1 : 0)
  db.prepare('UPDATE items SET packed = ? WHERE id = ?').run(packed, req.params.id)
  res.json(db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id))
})
app.delete('/api/items/:id', (req, res) => {
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(req.params.id)
  if (!result.changes) return res.status(404).json({ error: 'Item not found.' })
  res.json({ success: true })
})
app.delete('/api/items', (_req, res) => {
  db.prepare('DELETE FROM items WHERE packed = 1').run()
  res.json({ success: true })
})

if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../dist')
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}
app.listen(PORT, () => console.log(`Trip Todo API running at http://localhost:${PORT}`))
