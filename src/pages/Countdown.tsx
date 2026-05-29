import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { CountdownItem } from '../types'

const categories = [
  { key: 'goal', label: '目标', color: '#4F46E5' },
  { key: 'event', label: '事件', color: '#F59E0B' },
  { key: 'deadline', label: '截止', color: '#EF4444' },
  { key: 'anniversary', label: '纪念日', color: '#EC4899' }
]

export default function Countdown() {
  const navigate = useNavigate()
  const [items, setItems] = useState<CountdownItem[]>(() => loadData<CountdownItem>('countdowns'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', targetDate: '', category: 'goal' as CountdownItem['category'], notes: '' })

  const resetForm = () => {
    setForm({ title: '', targetDate: '', category: 'goal', notes: '' })
    setEditingId(null)
  }

  const active = items.filter((i) => !i.completed).sort((a, b) =>
    new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime()
  )
  const completed = items.filter((i) => i.completed)

  const handleSave = () => {
    if (!form.title || !form.targetDate) return
    const item: CountdownItem = {
      id: editingId || generateId(),
      title: form.title, targetDate: form.targetDate, category: form.category,
      notes: form.notes, completed: false, createdAt: new Date().toISOString()
    }
    const list = editingId
      ? items.map((i) => i.id === editingId ? item : i)
      : [...items, item]
    saveData('countdowns', list)
    setItems(list)
    setShowModal(false)
    resetForm()
  }

  const toggleComplete = (id: string) => {
    const list = items.map((i) => i.id === id ? { ...i, completed: !i.completed } : i)
    saveData('countdowns', list)
    setItems(list)
  }

  const handleDelete = (id: string) => setItems(deleteItem<CountdownItem>('countdowns', id))

  const getDays = (date: string) => Math.max(0, Math.ceil((new Date(date).getTime() - Date.now()) / 86400000))

  const getCatColor = (cat: string) => categories.find((c) => c.key === cat)?.color || '#4F46E5'

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>倒计时 & 目标</h2>
        <div style={{ width: 32 }} />
      </div>

      {active.length === 0 && completed.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">⏰</div>
          <p>还没有倒计时，添加一个吧</p>
        </div>
      ) : (
        <>
          {active.map((item) => {
            const days = getDays(item.targetDate)
            return (
              <div key={item.id} className="countdown-card" style={{ background: `linear-gradient(135deg, ${getCatColor(item.category)}, ${getCatColor(item.category)}88)` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 13, opacity: 0.85 }}>
                      {categories.find((c) => c.key === item.category)?.label} · 距离
                    </div>
                    <div className="countdown-days">{days} 天</div>
                    <div className="countdown-label">{item.title} · {item.targetDate}</div>
                    {item.notes && <div style={{ fontSize: 12, marginTop: 4, opacity: 0.7 }}>{item.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexDirection: 'column' }}>
                    <button className="btn-small" style={{ background: 'rgba(255,255,255,0.3)', border: 'none', color: 'white' }}
                      onClick={() => toggleComplete(item.id)}>✓</button>
                    <button className="btn-small" style={{ background: 'rgba(255,255,255,0.3)', border: 'none', color: 'white' }}
                      onClick={() => handleDelete(item.id)}>✕</button>
                  </div>
                </div>
              </div>
            )
          })}

          {completed.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, color: '#6B7280' }}>已完成</div>
              {completed.map((item) => (
                <div key={item.id} className="list-item" style={{ opacity: 0.6 }}>
                  <div className="list-item-left">
                    <div className="list-item-title" style={{ textDecoration: 'line-through' }}>{item.title}</div>
                    <div className="list-item-sub">{item.targetDate}</div>
                  </div>
                  <button className="btn-small" onClick={() => toggleComplete(item.id)}>恢复</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">添加倒计时</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">标题 *</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="如: 考研倒计时" />
            </div>

            <div className="form-group">
              <label className="form-label">目标日期 *</label>
              <input className="form-input" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">类别</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {categories.map((c) => (
                  <button key={c.key} className={`tab-btn ${form.category === c.key ? 'active' : ''}`}
                    style={form.category === c.key ? { background: c.color, borderColor: c.color } : {}}
                    onClick={() => setForm({ ...form, category: c.key as CountdownItem['category'] })}>{c.label}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">备注</label>
              <input className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>

            <button className="btn-primary" onClick={handleSave}>保存</button>
          </div>
        </div>
      )}
    </div>
  )
}