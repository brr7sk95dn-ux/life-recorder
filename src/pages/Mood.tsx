import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { MoodRecord } from '../types'

const moodOptions: { key: MoodRecord['mood']; emoji: string; label: string }[] = [
  { key: 'happy', emoji: '😊', label: '开心' },
  { key: 'excited', emoji: '🤩', label: '兴奋' },
  { key: 'calm', emoji: '😌', label: '平静' },
  { key: 'tired', emoji: '😴', label: '疲惫' },
  { key: 'sad', emoji: '😢', label: '难过' },
  { key: 'anxious', emoji: '😰', label: '焦虑' },
  { key: 'angry', emoji: '😤', label: '生气' }
]

export default function Mood() {
  const navigate = useNavigate()
  const [records, setRecords] = useState<MoodRecord[]>(() => loadData<MoodRecord>('moods'))
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({
    mood: 'happy' as MoodRecord['mood'], level: '3', notes: '', tags: '',
    date: getToday()
  })

  const handleSave = () => {
    const record: MoodRecord = {
      id: generateId(), date: form.date, mood: form.mood,
      level: Number(form.level), notes: form.notes,
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
      createdAt: new Date().toISOString()
    }
    const items = [...records, record]
    saveData('moods', items)
    setRecords(items)
    setShowModal(false)
    setForm({ mood: 'happy', level: '3', notes: '', tags: '', date: getToday() })
  }

  const handleDelete = (id: string) => setRecords(deleteItem<MoodRecord>('moods', id))

  const sorted = [...records].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const getMoodCounts = () => {
    const counts: Record<string, number> = {}
    records.forEach((r) => {
      counts[r.mood] = (counts[r.mood] || 0) + 1
    })
    return counts
  }

  const moodCounts = getMoodCounts()
  const mostFrequent = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>心情日记</h2>
        <div style={{ width: 32 }} />
      </div>

      {records.length > 0 && (
        <div className="card">
          <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>心情统计</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {moodOptions.map((m) => (
              (moodCounts[m.key] || 0) > 0 && (
                <div key={m.key} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 24 }}>{m.emoji}</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{moodCounts[m.key]}</div>
                  <div style={{ fontSize: 11, color: '#6B7280' }}>{m.label}</div>
                </div>
              )
            ))}
          </div>
          {mostFrequent && (
            <div style={{ marginTop: 8, fontSize: 13, color: '#6B7280' }}>
              最近最多的心情: {moodOptions.find((m) => m.key === mostFrequent[0])?.emoji}
              {moodOptions.find((m) => m.key === mostFrequent[0])?.label} ({mostFrequent[1]}次)
            </div>
          )}
        </div>
      )}

      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>心情记录</div>
      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">😊</div>
          <p>记录今天的心情吧</p>
        </div>
      ) : (
        sorted.map((r) => (
          <div key={r.id} className="list-item">
            <div className="list-item-left" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 28 }}>{moodOptions.find((m) => m.key === r.mood)?.emoji}</span>
              <div>
                <div className="list-item-title">
                  {moodOptions.find((m) => m.key === r.mood)?.label}
                  {' · '}{'⭐'.repeat(Math.min(r.level, 5))}
                </div>
                <div className="list-item-sub">{r.date}{r.notes ? ` · ${r.notes}` : ''}</div>
                {r.tags.length > 0 && (
                  <div style={{ marginTop: 4 }}>
                    {r.tags.map((t, i) => <span key={i} className="tag tag-pink">{t}</span>)}
                  </div>
                )}
              </div>
            </div>
            <button className="btn-danger" style={{ fontSize: 10, padding: '2px 8px' }}
              onClick={() => handleDelete(r.id)}>删除</button>
          </div>
        ))
      )}

      <button className="add-btn" onClick={() => {
        setForm({ mood: 'happy', level: '3', notes: '', tags: '', date: getToday() })
        setShowModal(true)
      }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">记录心情</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="mood-selector">
              {moodOptions.map((m) => (
                <div key={m.key}
                  className={`mood-option ${form.mood === m.key ? 'selected' : ''}`}
                  onClick={() => setForm({ ...form, mood: m.key })}
                  title={m.label}
                >
                  {m.emoji}
                </div>
              ))}
            </div>

            <div className="form-group">
              <label className="form-label">强度 {'⭐'.repeat(Math.min(Number(form.level), 5))}</label>
              <input type="range" min="1" max="5" value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                style={{ width: '100%' }} />
            </div>

            <div className="form-group">
              <label className="form-label">日期</label>
              <input className="form-input" type="date" value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">说说为什么</label>
              <input className="form-input" value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="今天发生了什么..." />
            </div>

            <div className="form-group">
              <label className="form-label">标签 (逗号分隔)</label>
              <input className="form-input" value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="工作, 朋友, 美食" />
            </div>

            <button className="btn-primary" onClick={handleSave}>保存心情</button>
          </div>
        </div>
      )}
    </div>
  )
}