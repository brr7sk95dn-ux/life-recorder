import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { ScheduleItem } from '../types'

const types = [
  { key: 'work', label: '工作', color: '#4F46E5' },
  { key: 'personal', label: '个人', color: '#F59E0B' },
  { key: 'health', label: '健康', color: '#10B981' },
  { key: 'social', label: '社交', color: '#EC4899' },
  { key: 'other', label: '其他', color: '#6B7280' }
]

export default function Schedule() {
  const navigate = useNavigate()
  const [items, setItems] = useState<ScheduleItem[]>(() => loadData<ScheduleItem>('schedules'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(getToday())
  const [form, setForm] = useState({
    title: '', date: getToday(), time: '', type: 'personal' as ScheduleItem['type'],
    description: '', reminder: true
  })

  const resetForm = () => {
    setForm({ title: '', date: selectedDate, time: '', type: 'personal', description: '', reminder: true })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.title || !form.time) return
    const item: ScheduleItem = {
      id: editingId || generateId(),
      title: form.title, date: form.date, time: form.time, type: form.type,
      description: form.description, completed: false, reminder: form.reminder,
      createdAt: new Date().toISOString()
    }
    const list = editingId
      ? items.map((i) => i.id === editingId ? item : i)
      : [...items, item]
    saveData('schedules', list)
    setItems(list)
    setShowModal(false)
    resetForm()
  }

  const toggleComplete = (id: string) => {
    const list = items.map((i) => i.id === id ? { ...i, completed: !i.completed } : i)
    saveData('schedules', list)
    setItems(list)
  }

  const handleDelete = (id: string) => setItems(deleteItem<ScheduleItem>('schedules', id))

  const dateItems = useMemo(() =>
    items.filter((i) => i.date === selectedDate).sort((a, b) => a.time.localeCompare(b.time)),
    [items, selectedDate]
  )

  const pendingItems = dateItems.filter((i) => !i.completed)
  const doneItems = dateItems.filter((i) => i.completed)

  const getTypeInfo = (type: string) => types.find((t) => t.key === type) || types[4]

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>日程表</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input className="form-input" type="date" value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)} style={{ flex: 1 }} />
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
          <span style={{ fontSize: 13, color: '#6B7280' }}>
            待办 {pendingItems.length} · 已完成 {doneItems.length}
          </span>
        </div>
      </div>

      {dateItems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <p>{selectedDate} 暂无日程</p>
        </div>
      ) : (
        <>
          {pendingItems.map((item) => (
            <div key={item.id} className="list-item" onClick={() => toggleComplete(item.id)}>
              <span className="schedule-time">{item.time}</span>
              <div className="list-item-left" style={{ marginLeft: 12 }}>
                <div className="list-item-title">{item.title}</div>
                {item.description && <div className="list-item-sub">{item.description}</div>}
              </div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <span className="tag" style={{ background: getTypeInfo(item.type).color + '20', color: getTypeInfo(item.type).color }}>
                  {getTypeInfo(item.type).label}
                </span>
                <button className="btn-danger" style={{ fontSize: 10, padding: '1px 6px' }}
                  onClick={(e) => { e.stopPropagation(); handleDelete(item.id) }}>✕</button>
              </div>
            </div>
          ))}
          {doneItems.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, color: '#6B7280' }}>已完成</div>
              {doneItems.map((item) => (
                <div key={item.id} className="list-item" style={{ opacity: 0.5 }}
                  onClick={() => toggleComplete(item.id)}>
                  <span className="schedule-time">{item.time}</span>
                  <div className="list-item-left" style={{ marginLeft: 12 }}>
                    <div className="list-item-title" style={{ textDecoration: 'line-through' }}>{item.title}</div>
                  </div>
                  <button className="btn-small" onClick={(e) => { e.stopPropagation(); handleDelete(item.id) }}>✕</button>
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
              <span className="modal-title">添加日程</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">标题 *</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="日程标题" />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">日期 *</label>
                <input className="form-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">时间 *</label>
                <input className="form-input" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">类型</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {types.map((t) => (
                  <button key={t.key} className={`tab-btn ${form.type === t.key ? 'active' : ''}`}
                    style={form.type === t.key ? { background: t.color, borderColor: t.color } : {}}
                    onClick={() => setForm({ ...form, type: t.key as ScheduleItem['type'] })}>{t.label}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">描述</label>
              <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={form.reminder} onChange={(e) => setForm({ ...form, reminder: e.target.checked })} />
              <label className="form-label" style={{ margin: 0 }}>开启提醒</label>
            </div>

            <button className="btn-primary" onClick={handleSave}>保存</button>
          </div>
        </div>
      )}
    </div>
  )
}