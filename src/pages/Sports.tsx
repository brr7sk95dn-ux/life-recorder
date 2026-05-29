import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { SportRecord } from '../types'

const sportTypes = ['跑步', '游泳', '骑行', '健身', '瑜伽', '篮球', '足球', '羽毛球', '乒乓球', '跳绳', '散步', '登山', '其他']

export default function Sports() {
  const navigate = useNavigate()
  const [records, setRecords] = useState<SportRecord[]>(() => loadData<SportRecord>('sports'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ type: '跑步', duration: '', calories: '', distance: '', date: getToday(), notes: '' })
  const today = getToday()

  const resetForm = () => {
    setForm({ type: '跑步', duration: '', calories: '', distance: '', date: getToday(), notes: '' })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.duration) return
    const record: SportRecord = {
      id: editingId || generateId(),
      type: form.type, duration: Number(form.duration), calories: Number(form.calories) || 0,
      distance: form.distance ? Number(form.distance) : undefined,
      date: form.date, notes: form.notes, createdAt: new Date().toISOString()
    }
    const items = editingId
      ? records.map((r) => r.id === editingId ? record : r)
      : [...records, record]
    saveData('sports', items)
    setRecords(items)
    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    setRecords(deleteItem<SportRecord>('sports', id))
  }

  const todayRecords = records.filter((r) => r.date === today)
  const weekRecords = records.filter((r) => {
    const d = new Date(r.date)
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 86400000)
    return d >= weekAgo
  })
  const weekTotal = weekRecords.reduce((s, r) => s + r.duration, 0)
  const weekCalories = weekRecords.reduce((s, r) => s + r.calories, 0)

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>运动健身</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{todayRecords.length}</div>
          <div className="stat-label">今日运动次数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{todayRecords.reduce((s, r) => s + r.duration, 0)}</div>
          <div className="stat-label">今日运动 (分钟)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{weekTotal}</div>
          <div className="stat-label">本周运动 (分钟)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{weekCalories}</div>
          <div className="stat-label">本周消耗 (千卡)</div>
        </div>
      </div>

      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>今日记录</div>
      {todayRecords.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏃</div>
          <p>今天还没有运动记录</p>
        </div>
      ) : (
        todayRecords.map((r) => (
          <div key={r.id} className="list-item">
            <div className="list-item-left">
              <div className="list-item-title">{r.type}</div>
              <div className="list-item-sub">
                {r.duration}分钟 · {r.calories}千卡
                {r.distance ? ` · ${r.distance}km` : ''}
              </div>
            </div>
            <button className="btn-danger" style={{ fontSize: 11, padding: '2px 8px' }}
              onClick={() => handleDelete(r.id)}>删除</button>
          </div>
        ))
      )}

      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8, marginTop: 20 }}>历史记录</div>
      {records.filter((r) => r.date !== today).slice(0, 10).map((r) => (
        <div key={r.id} className="list-item" style={{ opacity: 0.7 }}>
          <div className="list-item-left">
            <div className="list-item-title">{r.type}</div>
            <div className="list-item-sub">{r.date} · {r.duration}分钟 · {r.calories}千卡</div>
          </div>
          <button className="btn-danger" style={{ fontSize: 11, padding: '2px 8px' }}
            onClick={() => handleDelete(r.id)}>删除</button>
        </div>
      ))}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">记录运动</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">运动类型</label>
              <select className="form-select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {sportTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">时长 (分钟) *</label>
                <input className="form-input" type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">消耗 (千卡)</label>
                <input className="form-input" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">距离 (公里)</label>
              <input className="form-input" type="number" value={form.distance} onChange={(e) => setForm({ ...form, distance: e.target.value })} placeholder="选填" />
            </div>

            <div className="form-group">
              <label className="form-label">日期</label>
              <input className="form-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">备注</label>
              <input className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="运动感受..." />
            </div>

            <button className="btn-primary" onClick={handleSave}>保存记录</button>
          </div>
        </div>
      )}
    </div>
  )
}