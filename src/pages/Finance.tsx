import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadData, saveData, generateId, getToday, deleteItem } from '../store/storage'
import type { FinanceRecord } from '../types'

const expenseCats = ['餐饮', '购物', '电子产品', '服饰', '交通', '住房', '娱乐', '医疗', '教育', '运动', '礼物', '其他']
const incomeCats = ['工资', '奖金', '理财', '兼职', '红包', '其他']

export default function Finance() {
  const navigate = useNavigate()
  const [records, setRecords] = useState<FinanceRecord[]>(() => loadData<FinanceRecord>('finance'))
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [viewType, setViewType] = useState<'expense' | 'income'>('expense')
  const [form, setForm] = useState({
    type: 'expense' as FinanceRecord['type'], category: '餐饮', amount: '',
    date: getToday(), description: ''
  })

  const resetForm = () => {
    setForm({ type: viewType, category: viewType === 'expense' ? '餐饮' : '工资', amount: '', date: getToday(), description: '' })
    setEditingId(null)
  }

  const handleSave = () => {
    if (!form.amount) return
    const record: FinanceRecord = {
      id: editingId || generateId(),
      type: form.type, category: form.category, amount: Number(form.amount),
      date: form.date, description: form.description, createdAt: new Date().toISOString()
    }
    const items = editingId
      ? records.map((r) => r.id === editingId ? record : r)
      : [...records, record]
    saveData('finance', items)
    setRecords(items)
    setShowModal(false)
    resetForm()
  }

  const handleDelete = (id: string) => setRecords(deleteItem<FinanceRecord>('finance', id))

  const filtered = records.filter((r) => r.type === viewType).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const totalIncome = records.filter((r) => r.type === 'income').reduce((s, r) => s + r.amount, 0)
  const totalExpense = records.filter((r) => r.type === 'expense').reduce((s, r) => s + r.amount, 0)

  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthExpense = records.filter((r) => r.type === 'expense' && r.date.startsWith(thisMonth)).reduce((s, r) => s + r.amount, 0)
  const monthIncome = records.filter((r) => r.type === 'income' && r.date.startsWith(thisMonth)).reduce((s, r) => s + r.amount, 0)

  return (
    <div className="page-container">
      <div className="header-bar">
        <button className="back-btn" onClick={() => navigate('/')}>←</button>
        <h2 className="page-title" style={{ margin: 0 }}>记账本</h2>
        <div style={{ width: 32 }} />
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#EF4444' }}>¥{monthExpense.toLocaleString()}</div>
          <div className="stat-label">本月支出</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#10B981' }}>¥{monthIncome.toLocaleString()}</div>
          <div className="stat-label">本月收入</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">¥{totalExpense.toLocaleString()}</div>
          <div className="stat-label">累计支出</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">¥{totalIncome.toLocaleString()}</div>
          <div className="stat-label">累计收入</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`tab-btn ${viewType === 'expense' ? 'active' : ''}`}
          onClick={() => setViewType('expense')} style={{ flex: 1 }}>📤 支出</button>
        <button className={`tab-btn ${viewType === 'income' ? 'active' : ''}`}
          onClick={() => setViewType('income')} style={{ flex: 1 }}>📥 收入</button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💰</div>
          <p>暂无{viewType === 'expense' ? '支出' : '收入'}记录</p>
        </div>
      ) : (
        filtered.map((r) => (
          <div key={r.id} className="list-item">
            <div className="list-item-left">
              <div className="list-item-title">{r.category}</div>
              <div className="list-item-sub">{r.date}{r.description ? ` · ${r.description}` : ''}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="list-item-right" style={{ color: r.type === 'expense' ? '#EF4444' : '#10B981' }}>
                {r.type === 'expense' ? '-' : '+'}¥{r.amount.toLocaleString()}
              </div>
              <button className="btn-danger" style={{ fontSize: 10, padding: '1px 6px', marginTop: 2 }}
                onClick={() => handleDelete(r.id)}>删除</button>
            </div>
          </div>
        ))
      )}

      <button className="add-btn" onClick={() => { resetForm(); setShowModal(true) }}>+</button>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editingId ? '编辑' : '添加'}记录</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div className="form-group">
              <label className="form-label">类型</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className={`tab-btn ${form.type === 'expense' ? 'active' : ''}`}
                  style={{ flex: 1, ...(form.type === 'expense' ? { background: '#EF4444', borderColor: '#EF4444' } : {}) }}
                  onClick={() => setForm({ ...form, type: 'expense', category: '餐饮' })}>支出</button>
                <button className={`tab-btn ${form.type === 'income' ? 'active' : ''}`}
                  style={{ flex: 1, ...(form.type === 'income' ? { background: '#10B981', borderColor: '#10B981' } : {}) }}
                  onClick={() => setForm({ ...form, type: 'income', category: '工资' })}>收入</button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">类别</label>
              <select className="form-select" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {(form.type === 'expense' ? expenseCats : incomeCats).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">金额 (¥) *</label>
              <input className="form-input" type="number" value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
            </div>

            <div className="form-group">
              <label className="form-label">日期</label>
              <input className="form-input" type="date" value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label">备注</label>
              <input className="form-input" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <button className="btn-primary" onClick={handleSave}>保存</button>
          </div>
        </div>
      )}
    </div>
  )
}