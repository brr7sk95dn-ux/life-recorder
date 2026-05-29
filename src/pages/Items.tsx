import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { ElectronicsItem, ClothingItem } from '../types'

type ItemTab = 'electronics' | 'clothes' | 'shoes' | 'pants'

const tabs: { key: ItemTab; label: string }[] = [
  { key: 'electronics', label: '电子产品' },
  { key: 'clothes', label: '衣服' },
  { key: 'shoes', label: '鞋子' },
  { key: 'pants', label: '裤子' }
]

export default function Items() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ItemTab>('electronics')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [electronics, setElectronics] = useState<ElectronicsItem[]>(() => loadData<ElectronicsItem>('electronics'))
  const [clothing, setClothing] = useState<ClothingItem[]>(() => loadData<ClothingItem>('clothing'))

  const getClothingByType = (type: string) => clothing.filter((c) => c.type === type)

  const [form, setForm] = useState({
    name: '', category: '', brand: '', model: '', price: '', purchaseDate: getToday(),
    warranty: '', notes: '', size: '', color: '', season: '', type: 'top' as ClothingItem['type']
  })

  const resetForm = () => {
    setForm({
      name: '', category: '', brand: '', model: '', price: '', purchaseDate: getToday(),
      warranty: '', notes: '', size: '', color: '', season: '', type: 'top'
    })
    setEditingId(null)
  }

  const openAdd = () => {
    resetForm()
    setShowModal(true)
  }

  const openEdit = (type: ItemTab, item: any) => {
    setEditingId(item.id)
    if (type === 'electronics') {
      setForm({
        ...form, name: item.name, category: item.category, brand: item.brand,
        model: item.model, price: String(item.price), purchaseDate: item.purchaseDate,
        warranty: item.warranty, notes: item.notes, size: '', color: '', season: '', type: 'top'
      })
    } else {
      setForm({
        ...form, name: item.name, brand: item.brand, price: String(item.price),
        purchaseDate: item.purchaseDate, size: item.size, color: item.color,
        season: item.season, type: item.type, category: '', model: '', warranty: '', notes: item.notes || ''
      })
    }
    setShowModal(true)
  }

  const handleSave = () => {
    if (!form.name) return

    if (activeTab === 'electronics') {
      const item: ElectronicsItem = {
        id: editingId || generateId(),
        name: form.name, category: form.category, brand: form.brand,
        model: form.model, price: Number(form.price) || 0,
        purchaseDate: form.purchaseDate, warranty: form.warranty,
        notes: form.notes, createdAt: new Date().toISOString()
      }
      const items = editingId
        ? electronics.map((e) => e.id === editingId ? item : e)
        : [...electronics, item]
      saveData('electronics', items)
      setElectronics(items)
    } else {
      const item: ClothingItem = {
        id: editingId || generateId(),
        name: form.name, type: form.type, size: form.size, color: form.color,
        brand: form.brand, price: Number(form.price) || 0,
        purchaseDate: form.purchaseDate, season: form.season,
        notes: form.notes, createdAt: new Date().toISOString()
      }
      const items = editingId
        ? clothing.map((c) => c.id === editingId ? item : c)
        : [...clothing, item]
      saveData('clothing', items)
      setClothing(items)
    }

    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    if (activeTab === 'electronics') {
      const items = deleteItem<ElectronicsItem>('electronics', id)
      setElectronics(items)
    } else {
      const items = deleteItem<ClothingItem>('clothing', id)
      setClothing(items)
    }
  }

  const getCurrentItems = () => {
    if (activeTab === 'electronics') return { data: electronics, type: 'electronics' as const }
    if (activeTab === 'shoes') return { data: getClothingByType('shoes'), type: 'clothing' as const }
    if (activeTab === 'pants') return { data: getClothingByType('bottom'), type: 'clothing' as const }
    return { data: getClothingByType('top').concat(getClothingByType('outerwear'), getClothingByType('accessories')), type: 'clothing' as const }
  }

  const { data: items } = getCurrentItems()
  const totalValue = items.reduce((sum: number, i: any) => sum + (i.price || 0), 0)

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>物品管理</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="tab-switch">
        {tabs.map((t) => (
          <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}>{t.label}</button>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, color: '#6B7280' }}>共计 {items.length} 件</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#4F46E5' }}>¥{totalValue.toLocaleString()}</span>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <p>还没有记录，点击下方按钮添加</p>
        </div>
      ) : (
        items.map((item: any) => (
          <div key={item.id} className="list-item" onClick={() => openEdit(activeTab, item)}>
            <div className="list-item-left">
              <div className="list-item-title">{item.name}</div>
              <div className="list-item-sub">
                {item.brand && `${item.brand} · `}
                {item.model || item.size || ''}
                {item.color && ` · ${item.color}`}
                {' · '}{item.purchaseDate}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="list-item-right">¥{item.price}</div>
              <button className="btn-danger" style={{ marginTop: 4, fontSize: 11, padding: '2px 8px' }}
                onClick={(e) => { e.stopPropagation(); handleDelete(item.id) }}>删除</button>
            </div>
          </div>
        ))
      )}

      <button className="add-btn" onClick={openAdd}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editingId ? '编辑' : '添加'}物品</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">名称 *</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="物品名称" />
            </div>

            <div className="form-group">
              <label className="form-label">品牌</label>
              <input className="form-input" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="品牌" />
            </div>

            {activeTab === 'electronics' ? (
              <>
                <div className="form-group">
                  <label className="form-label">类别</label>
                  <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option value="">选择类别</option>
                    <option value="手机">手机</option>
                    <option value="电脑">电脑</option>
                    <option value="平板">平板</option>
                    <option value="耳机">耳机</option>
                    <option value="手表">手表</option>
                    <option value="相机">相机</option>
                    <option value="游戏机">游戏机</option>
                    <option value="其他">其他</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">型号</label>
                  <input className="form-input" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="型号" />
                </div>
                <div className="form-group">
                  <label className="form-label">保修期</label>
                  <input className="form-input" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} placeholder="如: 2025-12-31" />
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">尺码</label>
                    <input className="form-input" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} placeholder="S/M/L/XL" />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">颜色</label>
                    <input className="form-input" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} placeholder="颜色" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">季节</label>
                  <select className="form-select" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}>
                    <option value="">选择季节</option>
                    <option value="春">春季</option>
                    <option value="夏">夏季</option>
                    <option value="秋">秋季</option>
                    <option value="冬">冬季</option>
                    <option value="四季">四季通用</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">价格 (¥)</label>
              <input className="form-input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0" />
            </div>

            <div className="form-group">
              <label className="form-label">购买日期</label>
              <input className="form-input" type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">备注</label>
              <input className="form-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="备注信息" />
            </div>

            <button className="btn-primary" onClick={handleSave}>
              {editingId ? '更新' : '添加'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}