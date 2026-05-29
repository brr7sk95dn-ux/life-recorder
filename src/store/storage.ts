const DB_KEY_PREFIX = 'life_tracker_'

function getKey(collection: string): string {
  return DB_KEY_PREFIX + collection
}

export function loadData<T>(collection: string): T[] {
  try {
    const raw = localStorage.getItem(getKey(collection))
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveData<T>(collection: string, data: T[]): void {
  localStorage.setItem(getKey(collection), JSON.stringify(data))
}

export function addItem<T extends { id: string }>(collection: string, item: T): T[] {
  const items = loadData<T>(collection)
  items.push(item)
  saveData(collection, items)
  return items
}

export function updateItem<T extends { id: string }>(collection: string, id: string, updates: Partial<T>): T[] {
  const items = loadData<T>(collection)
  const index = items.findIndex((item) => item.id === id)
  if (index !== -1) {
    items[index] = { ...items[index], ...updates }
    saveData(collection, items)
  }
  return items
}

export function deleteItem<T extends { id: string }>(collection: string, id: string): T[] {
  const items = loadData<T>(collection)
  const filtered = items.filter((item) => item.id !== id)
  saveData(collection, filtered)
  return filtered
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

export function formatDate(date: string): string {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function getToday(): string {
  return formatDate(new Date().toISOString())
}