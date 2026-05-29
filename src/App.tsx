import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { TabBar } from 'tdesign-mobile-react'
import { HomeIcon, AppIcon, UserIcon } from 'tdesign-icons-react'
import Dashboard from './pages/Dashboard'
import Items from './pages/Items'
import Sports from './pages/Sports'
import Recipes from './pages/Recipes'
import Countdown from './pages/Countdown'
import Couple from './pages/Couple'
import Schedule from './pages/Schedule'
import Finance from './pages/Finance'
import BodyMetrics from './pages/BodyMetrics'
import Habits from './pages/Habits'
import Mood from './pages/Mood'

const tabs = [
  { value: 'dashboard', label: '首页', icon: <HomeIcon /> },
  { value: 'modules', label: '模块', icon: <AppIcon /> },
  { value: 'profile', label: '我的', icon: <UserIcon /> }
]

const moduleList = [
  { value: 'items', label: '物品管理' },
  { value: 'sports', label: '运动健身' },
  { value: 'recipes', label: '每日食谱' },
  { value: 'countdown', label: '倒计时' },
  { value: 'couple', label: '情侣空间' },
  { value: 'schedule', label: '日程表' },
  { value: 'finance', label: '记账本' },
  { value: 'body', label: '身体数据' },
  { value: 'habits', label: '习惯打卡' },
  { value: 'mood', label: '心情日记' }
]

function ModulesPage() {
  const navigate = useNavigate()
  return (
    <div className="page-container">
      <h2 className="page-title">功能模块</h2>
      <div className="module-grid">
        {moduleList.map((m) => (
          <div key={m.value} className="module-card" onClick={() => navigate('/' + m.value)}>
            {m.label}
          </div>
        ))}
      </div>
    </div>
  )
}

function ProfilePage() {
  return (
    <div className="page-container">
      <h2 className="page-title">我的</h2>
      <div className="profile-section">
        <p style={{ textAlign: 'center', color: '#999', padding: '40px 0' }}>
          生活记录管家 v1.0<br />用心记录每一天
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()

  const currentTab = tabs.find((t) => location.pathname === '/' || location.pathname.startsWith('/' + t.value))
    ? (location.pathname === '/' ? 'dashboard' : location.pathname.split('/')[1])
    : 'dashboard'

  const showTabBar = ['dashboard', 'modules', 'profile'].includes(currentTab) ||
    location.pathname === '/'

  return (
    <div className="app">
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/modules" element={<ModulesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/items" element={<Items />} />
          <Route path="/sports" element={<Sports />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/countdown" element={<Countdown />} />
          <Route path="/couple" element={<Couple />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/body" element={<BodyMetrics />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/mood" element={<Mood />} />
        </Routes>
      </div>
      {showTabBar && (
        <TabBar
          value={currentTab}
          onChange={(v) => navigate(v === 'dashboard' ? '/' : '/' + v)}
          style={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}
        >
          {tabs.map((tab) => (
            <TabBar.TabBarItem key={tab.value} value={tab.value} icon={tab.icon} />
          ))}
        </TabBar>
      )}
    </div>
  )
}