import { useNavigate } from 'react-router-dom'
import { loadData, getToday } from '../store/storage'
import type { SportRecord, RecipeRecord, CountdownItem, ScheduleItem } from '../types'

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 9) return '早上好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
}

export default function Dashboard() {
  const navigate = useNavigate()
  const today = getToday()

  const sports = loadData<SportRecord>('sports')
  const todaySports = sports.filter((s) => s.date === today)
  const totalSportMin = todaySports.reduce((sum, s) => sum + s.duration, 0)
  const totalCalories = todaySports.reduce((sum, s) => sum + s.calories, 0)

  const recipes = loadData<RecipeRecord>('recipes')
  const todayRecipes = recipes.filter((r) => r.date === today)
  const totalRecipeCal = todayRecipes.reduce((sum, r) => sum + r.calories, 0)

  const countdowns = loadData<CountdownItem>('countdowns')
    .filter((c) => !c.completed)
    .sort((a, b) => new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime())
  const nextCountdown = countdowns[0]

  const schedules = loadData<ScheduleItem>('schedules')
  const todaySchedules = schedules
    .filter((s) => s.date === today && !s.completed)
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 3)

  const quickModules = [
    { label: '物品', path: '/items', emoji: '📦' },
    { label: '运动', path: '/sports', emoji: '🏃' },
    { label: '食谱', path: '/recipes', emoji: '🍳' },
    { label: '日程', path: '/schedule', emoji: '📅' },
    { label: '记账', path: '/finance', emoji: '💰' },
    { label: '习惯', path: '/habits', emoji: '✅' },
    { label: '心情', path: '/mood', emoji: '😊' },
    { label: '情侣', path: '/couple', emoji: '💕' }
  ]

  return (
    <div className="page-container">
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 24, fontWeight: 700 }}>{getGreeting()} 👋</h2>
        <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>{today} · 记录你的精彩生活</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{totalSportMin}</div>
          <div className="stat-label">今日运动 (分钟)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalCalories}</div>
          <div className="stat-label">消耗卡路里</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalRecipeCal}</div>
          <div className="stat-label">摄入卡路里</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{todaySchedules.length}</div>
          <div className="stat-label">待办事项</div>
        </div>
      </div>

      {nextCountdown && (
        <div className="countdown-card" onClick={() => navigate('/countdown')}>
          <div style={{ fontSize: 13, opacity: 0.85 }}>距离</div>
          <div className="countdown-days">
            {Math.max(0, Math.ceil((new Date(nextCountdown.targetDate).getTime() - Date.now()) / 86400000))} 天
          </div>
          <div className="countdown-label">{nextCountdown.title} · {nextCountdown.targetDate}</div>
        </div>
      )}

      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>快捷入口</span>
        </div>
        <div className="module-grid">
          {quickModules.map((m) => (
            <div key={m.path} className="module-card" onClick={() => navigate(m.path)}>
              <div style={{ fontSize: 28 }}>{m.emoji}</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {todaySchedules.length > 0 && (
        <div>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>今日待办</div>
          {todaySchedules.map((s) => (
            <div key={s.id} className="list-item">
              <div className="list-item-left">
                <div className="list-item-title">{s.title}</div>
                <div className="list-item-sub">{s.time}</div>
              </div>
              <span className={`tag ${s.type === 'work' ? 'tag-blue' : s.type === 'health' ? 'tag-green' : s.type === 'social' ? 'tag-purple' : 'tag-yellow'}`}>
                {s.type === 'work' ? '工作' : s.type === 'health' ? '健康' : s.type === 'social' ? '社交' : '个人'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}