import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { RecipeRecord } from '../types'

const mealTypes: { key: RecipeRecord['mealType']; label: string; emoji: string }[] = [
  { key: 'breakfast', label: '早餐', emoji: '🌅' },
  { key: 'lunch', label: '午餐', emoji: '☀️' },
  { key: 'dinner', label: '晚餐', emoji: '🌙' },
  { key: 'snack', label: '加餐', emoji: '🍪' }
]

export default function Recipes() {
  const navigate = useNavigate()
  const [records, setRecords] = useState<RecipeRecord[]>(() => loadData<RecipeRecord>('recipes'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    mealType: 'breakfast' as RecipeRecord['mealType'], name: '', ingredients: '',
    calories: '', protein: '', carbs: '', fat: '', date: getToday(), notes: ''
  })
  const [activeMeal, setActiveMeal] = useState<RecipeRecord['mealType']>('breakfast')
  const today = getToday()
  const todayRecords = records.filter((r) => r.date === today)

  const resetForm = () => {
    setForm({ mealType: 'breakfast', name: '', ingredients: '', calories: '', protein: '', carbs: '', fat: '', date: getToday(), notes: '' })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.name) return
    const record: RecipeRecord = {
      id: editingId || generateId(),
      mealType: form.mealType, name: form.name,
      ingredients: form.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
      calories: Number(form.calories) || 0, protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0, fat: Number(form.fat) || 0,
      date: form.date, notes: form.notes, createdAt: new Date().toISOString()
    }
    const items = editingId
      ? records.map((r) => r.id === editingId ? record : r)
      : [...records, record]
    saveData('recipes', items)
    setRecords(items)
    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    setRecords(deleteItem<RecipeRecord>('recipes', id))
  }

  const totalCal = todayRecords.reduce((s, r) => s + r.calories, 0)
  const totalProtein = todayRecords.reduce((s, r) => s + r.protein, 0)
  const totalCarbs = todayRecords.reduce((s, r) => s + r.carbs, 0)
  const totalFat = todayRecords.reduce((s, r) => s + r.fat, 0)

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>每日食谱</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="card">
        <div style={{ fontSize: 14, color: '#6B7280', marginBottom: 8 }}>今日营养摄入</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div><span style={{ fontWeight: 700, fontSize: 20 }}>{totalCal}</span><span style={{ fontSize: 12, color: '#6B7280' }}> 千卡</span></div>
          <div><span style={{ fontWeight: 700, fontSize: 20, color: '#EF4444' }}>{totalProtein}g</span><span style={{ fontSize: 12, color: '#6B7280' }}> 蛋白质</span></div>
          <div><span style={{ fontWeight: 700, fontSize: 20, color: '#F59E0B' }}>{totalCarbs}g</span><span style={{ fontSize: 12, color: '#6B7280' }}> 碳水</span></div>
          <div><span style={{ fontWeight: 700, fontSize: 20, color: '#8B5CF6' }}>{totalFat}g</span><span style={{ fontSize: 12, color: '#6B7280' }}> 脂肪</span></div>
        </div>
      </div>

      <div className="tab-switch">
        {mealTypes.map((m) => (
          <button key={m.key} className={`tab-btn ${activeMeal === m.key ? 'active' : ''}`}
            onClick={() => setActiveMeal(m.key)}>{m.emoji} {m.label}</button>
        ))}
      </div>

      {todayRecords.filter((r) => r.mealType === activeMeal).length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🍽️</div>
          <p>还没有{mealTypes.find((m) => m.key === activeMeal)?.label}记录</p>
        </div>
      ) : (
        todayRecords.filter((r) => r.mealType === activeMeal).map((r) => (
          <div key={r.id} className="list-item">
            <div className="list-item-left">
              <div className="list-item-title">{r.name}</div>
              <div className="list-item-sub">
                {r.calories}千卡 · 蛋白{r.protein}g · 碳水{r.carbs}g · 脂肪{r.fat}g
              </div>
              {r.ingredients.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  {r.ingredients.map((ing, i) => (
                    <span key={i} className="tag tag-green">{ing}</span>
                  ))}
                </div>
              )}
            </div>
            <button className="btn-danger" style={{ fontSize: 11, padding: '2px 8px' }}
              onClick={() => handleDelete(r.id)}>删除</button>
          </div>
        ))
      )}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">添加食谱</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">餐类</label>
              <div style={{ display: 'flex', gap: 8 }}>
                {mealTypes.map((m) => (
                  <button key={m.key} className={`tab-btn ${form.mealType === m.key ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, mealType: m.key })}>{m.emoji} {m.label}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">名称 *</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: 番茄炒蛋" />
            </div>

            <div className="form-group">
              <label className="form-label">食材 (逗号分隔)</label>
              <input className="form-input" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} placeholder="番茄, 鸡蛋, 葱" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="form-group">
                <label className="form-label">热量 (千卡)</label>
                <input className="form-input" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">蛋白质 (g)</label>
                <input className="form-input" type="number" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">碳水 (g)</label>
                <input className="form-input" type="number" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">脂肪 (g)</label>
                <input className="form-input" type="number" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} />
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