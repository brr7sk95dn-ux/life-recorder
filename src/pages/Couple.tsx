import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { CoupleEvent } from '../types'

const eventTypes = [
  { key: 'anniversary', label: '纪念日', emoji: '💝' },
  { key: 'date', label: '约会', emoji: '🌹' },
  { key: 'gift', label: '礼物', emoji: '🎁' },
  { key: 'travel', label: '旅行', emoji: '✈️' },
  { key: 'other', label: '其他', emoji: '💫' }
]

export default function Couple() {
  const navigate = useNavigate()
  const [events, setEvents] = useState<CoupleEvent[]>(() => loadData<CoupleEvent>('couple'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [anniversary, setAnniversary] = useState(() => localStorage.getItem('couple_anniversary') || '')
  const [showAnniversary, setShowAnniversary] = useState(false)

  const [form, setForm] = useState({
    title: '', date: getToday(), type: 'date' as CoupleEvent['type'], description: ''
  })

  useEffect(() => {
    localStorage.setItem('couple_anniversary', anniversary)
  }, [anniversary])

  const resetForm = () => {
    setForm({ title: '', date: getToday(), type: 'date', description: '' })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.title) return
    const event: CoupleEvent = {
      id: editingId || generateId(),
      title: form.title, date: form.date, type: form.type,
      description: form.description, createdAt: new Date().toISOString()
    }
    const items = editingId
      ? events.map((e) => e.id === editingId ? event : e)
      : [...events, event]
    saveData('couple', items)
    setEvents(items)
    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => setEvents(deleteItem<CoupleEvent>('couple', id))

  const sortedEvents = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  let daysTogether = 0
  if (anniversary) {
    daysTogether = Math.max(0, Math.ceil((Date.now() - new Date(anniversary).getTime()) / 86400000))
  }

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>情侣空间</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="couple-header">
        <div className="couple-avatar">💕</div>
        {anniversary ? (
          <div onClick={() => setShowAnniversary(true)}>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#EC4899' }}>{daysTogether}</div>
            <div style={{ fontSize: 14, color: '#6B7280' }}>我们已经在一起</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>
              从 {anniversary} 开始
            </div>
          </div>
        ) : (
          <div onClick={() => setShowAnniversary(true)} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: 14, color: '#EC4899' }}>点击设置纪念日 💝</div>
          </div>
        )}
      </div>

      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>甜蜜记录</div>
      {sortedEvents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💌</div>
          <p>记录你们的甜蜜时刻吧</p>
        </div>
      ) : (
        sortedEvents.map((event) => (
          <div key={event.id} className="list-item">
            <div className="list-item-left">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{eventTypes.find((t) => t.key === event.type)?.emoji}</span>
                <div>
                  <div className="list-item-title">{event.title}</div>
                  <div className="list-item-sub">{event.date}</div>
                  {event.description && (
                    <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{event.description}</div>
                  )}
                </div>
              </div>
            </div>
            <button className="btn-danger" style={{ fontSize: 11, padding: '2px 8px' }}
              onClick={() => handleDelete(event.id)}>删除</button>
          </div>
        ))
      )}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showAnniversary && (
        <div className="modal-overlay" onClick={() => setShowAnniversary(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">设置纪念日</span>
              <button className="modal-close" onClick={() => setShowAnniversary(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">在一起的日子</label>
              <input className="form-input" type="date" value={anniversary}
                onChange={(e) => setAnniversary(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={() => setShowAnniversary(false)}>确定</button>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">添加记录</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">标题 *</label>
              <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="如: 第一次看电影" />
            </div>

            <div className="form-group">
              <label className="form-label">类型</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {eventTypes.map((t) => (
                  <button key={t.key} className={`tab-btn ${form.type === t.key ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, type: t.key as CoupleEvent['type'] })}>
                    {t.emoji} {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">日期</label>
              <input className="form-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">描述</label>
              <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="甜蜜的描述..." />
            </div>

            <button className="btn-primary" onClick={handleSave}>保存</button>
          </div>
        </div>
      )}
    </div>
  )
}