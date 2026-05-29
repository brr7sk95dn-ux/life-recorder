import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { BodyMetric } from '../types'

export default function BodyMetrics() {
  const navigate = useNavigate()
  const [metrics, setMetrics] = useState<BodyMetric[]>(() => loadData<BodyMetric>('bodyMetrics'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    date: getToday(), weight: '', height: '170', bodyFat: '',
    chest: '', waist: '', hip: '', notes: ''
  })

  const resetForm = () => {
    setForm({ date: getToday(), weight: '', height: '170', bodyFat: '', chest: '', waist: '', hip: '', notes: '' })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.weight || !form.height) return
    const h = Number(form.height) / 100
    const w = Number(form.weight)
    const bmi = Math.round((w / (h * h)) * 10) / 10

    const metric: BodyMetric = {
      id: editingId || generateId(),
      date: form.date, weight: w, height: Number(form.height), bmi,
      bodyFat: form.bodyFat ? Number(form.bodyFat) : undefined,
      chest: form.chest ? Number(form.chest) : undefined,
      waist: form.waist ? Number(form.waist) : undefined,
      hip: form.hip ? Number(form.hip) : undefined,
      notes: form.notes, createdAt: new Date().toISOString()
    }
    const items = editingId
      ? metrics.map((m) => m.id === editingId ? metric : m)
      : [...metrics, metric]
    saveData('bodyMetrics', items)
    setMetrics(items)
    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => setMetrics(deleteItem<BodyMetric>('bodyMetrics', id))

  const sorted = [...metrics].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const latest = sorted[0]

  const getBmiStatus = (bmi: number) => {
    if (bmi < 18.5) return { text: '偏瘦', color: '#F59E0B' }
    if (bmi < 24) return { text: '标准', color: '#10B981' }
    if (bmi < 28) return { text: '偏胖', color: '#F59E0B' }
    return { text: '肥胖', color: '#EF4444' }
  }

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>身体数据</h2>
        <div style={{ width: 32 }} />
      </div>

      {latest && (
        <div className="card">
          <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>最新记录 · {latest.date}</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <span style={{ fontWeight: 700, fontSize: 28 }}>{latest.weight}</span>
              <span style={{ fontSize: 14, color: '#6B7280' }}> kg</span>
            </div>
            {latest.bmi && (
              <div>
                <span style={{ fontWeight: 700, fontSize: 28 }}>{latest.bmi}</span>
                <span style={{ fontSize: 14, color: '#6B7280' }}> BMI </span>
                <span className="tag" style={{
                  background: getBmiStatus(latest.bmi).color + '20',
                  color: getBmiStatus(latest.bmi).color
                }}>{getBmiStatus(latest.bmi).text}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>历史记录</div>
      {sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📏</div>
          <p>还没有身体数据记录</p>
        </div>
      ) : (
        sorted.map((m) => (
          <div key={m.id} className="list-item">
            <div className="list-item-left">
              <div className="list-item-title">{m.date}</div>
              <div className="list-item-sub">
                {m.weight}kg · BMI {m.bmi}
                {m.bodyFat && ` · 体脂 ${m.bodyFat}%`}
                {m.waist && ` · 腰围 ${m.waist}cm`}
              </div>
            </div>
            <button className="btn-danger" style={{ fontSize: 11, padding: '2px 8px' }}
              onClick={() => handleDelete(m.id)}>删除</button>
          </div>
        ))
      )}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">记录身体数据</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="form-group">
                <label className="form-label">体重 (kg) *</label>
                <input className="form-input" type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} step="0.1" />
              </div>
              <div className="form-group">
                <label className="form-label">身高 (cm) *</label>
                <input className="form-input" type="number" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">体脂率 (%)</label>
                <input className="form-input" type="number" value={form.bodyFat} onChange={(e) => setForm({ ...form, bodyFat: e.target.value })} step="0.1" />
              </div>
              <div className="form-group">
                <label className="form-label">胸围 (cm)</label>
                <input className="form-input" type="number" value={form.chest} onChange={(e) => setForm({ ...form, chest: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">腰围 (cm)</label>
                <input className="form-input" type="number" value={form.waist} onChange={(e) => setForm({ ...form, waist: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">臀围 (cm)</label>
                <input className="form-input" type="number" value={form.hip} onChange={(e) => setForm({ ...form, hip: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">日期</label>
              <input className="form-input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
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