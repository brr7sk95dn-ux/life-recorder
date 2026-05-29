import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { HabitItem } from '../types'

const habitPresets = [
  { name: '喝水', icon: '💧', color: '#3B82F6', target: 8, unit: '杯' },
  { name: '阅读', icon: '📖', color: '#8B5CF6', target: 30, unit: '分钟' },
  { name: '运动', icon: '🏃', color: '#10B981', target: 30, unit: '分钟' },
  { name: '早睡', icon: '🌙', color: '#6366F1', target: 1, unit: '次' },
  { name: '冥想', icon: '🧘', color: '#EC4899', target: 10, unit: '分钟' },
  { name: '学习', icon: '📚', color: '#F59E0B', target: 60, unit: '分钟' }
]

export default function Habits() {
  const navigate = useNavigate()
  const [habits, setHabits] = useState<HabitItem[]>(() => loadData<HabitItem>('habits'))
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', icon: '✅', color: '#4F46E5', target: '1', unit: '次' })
  const today = getToday()

  const handleSave = () => {
    if (!form.name) return
    const habit: HabitItem = {
      id: generateId(), name: form.name, icon: form.icon, color: form.color,
      target: Number(form.target) || 1, unit: form.unit,
      completedDates: [], streak: 0, createdAt: new Date().toISOString()
    }
    const items = [...habits, habit]
    saveData('habits', items)
    setHabits(items)
    setShowModal(false)
    setForm({ name: '', icon: '✅', color: '#4F46E5', target: '1', unit: '次' })
  }

  const handleDelete = (id: string) => setHabits(deleteItem<HabitItem>('habits', id))

  const toggleDay = (habit: HabitItem) => {
    const isDone = habit.completedDates.includes(today)
    const newDates = isDone
      ? habit.completedDates.filter((d) => d !== today)
      : [...habit.completedDates, today]

    let streak = 0
    const sorted = [...newDates].sort()
    const todayDate = new Date(today)
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(todayDate)
      checkDate.setDate(checkDate.getDate() - i)
      const dateStr = checkDate.toISOString().slice(0, 10)
      if (sorted.includes(dateStr)) {
        streak++
      } else if (i === 0) {
        continue
      } else {
        break
      }
    }

    const items = habits.map((h) =>
      h.id === habit.id ? { ...h, completedDates: newDates, streak } : h
    )
    saveData('habits', items)
    setHabits(items)
  }

  const addPreset = (preset: typeof habitPresets[number]) => {
    const habit: HabitItem = {
      id: generateId(), name: preset.name, icon: preset.icon, color: preset.color,
      target: preset.target, unit: preset.unit,
      completedDates: [], streak: 0, createdAt: new Date().toISOString()
    }
    const items = [...habits, habit]
    saveData('habits', items)
    setHabits(items)
  }

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>习惯打卡</h2>
        <div style={{ width: 32 }} />
      </div>

      {habits.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: 20 }}>
          <div className="empty-state-icon">✅</div>
          <p>还没有习惯，选择一个快速添加</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12 }}>
            {habitPresets.map((p) => (
              <button key={p.name} className="tab-btn"
                onClick={() => addPreset(p)}>{p.icon} {p.name}</button>
            ))}
          </div>
        </div>
      ) : (
        habits.map((habit) => {
          const isDone = habit.completedDates.includes(today)
          return (
            <div key={habit.id} className="card" style={{ borderLeft: `4px solid ${habit.color}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    className={`habit-check ${isDone ? 'done' : ''}`}
                    onClick={() => toggleDay(habit)}
                  >
                    {isDone ? '✓' : ''}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>
                      {habit.icon} {habit.name}
                    </div>
                    <div style={{ fontSize: 12, color: '#6B7280' }}>
                      目标: {habit.target}{habit.unit}/天 · 连续 {habit.streak} 天 🔥
                    </div>
                  </div>
                </div>
                <button className="btn-danger" style={{ fontSize: 10, padding: '2px 8px' }}
                  onClick={() => handleDelete(habit.id)}>删除</button>
              </div>
              <div className="progress-bar" style={{ marginTop: 10 }}>
                <div className="progress-fill" style={{
                  width: `${Math.min(100, (isDone ? 1 : 0) / habit.target * 100)}%`,
                  background: habit.color
                }} />
              </div>
            </div>
          )
        })
      )}

      <button className="add-btn" onClick={() => setShowModal(true)}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">添加习惯</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">习惯名称 *</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: 每日喝水" />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">图标</label>
                <input className="form-input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="emoji" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">颜色</label>
                <input className="form-input" type="color" value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  style={{ height: 38, padding: 2 }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">每日目标</label>
                <input className="form-input" type="number" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">单位</label>
                <input className="form-input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="次/分钟/杯" />
              </div>
            </div>

            <button className="btn-primary" onClick={handleSave}>添加习惯</button>
          </div>
        </div>
      )}
    </div>
  )
}