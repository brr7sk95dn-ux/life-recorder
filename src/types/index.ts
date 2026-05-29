export interface ElectronicsItem {
  id: string
  name: string
  category: string
  brand: string
  model: string
  price: number
  purchaseDate: string
  warranty: string
  notes: string
  createdAt: string
}

export interface ClothingItem {
  id: string
  name: string
  type: 'top' | 'bottom' | 'outerwear' | 'shoes' | 'accessories'
  size: string
  color: string
  brand: string
  price: number
  purchaseDate: string
  season: string
  image?: string
  createdAt: string
}

export interface SportRecord {
  id: string
  type: string
  duration: number
  calories: number
  distance?: number
  date: string
  notes: string
  createdAt: string
}

export interface RecipeRecord {
  id: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  name: string
  ingredients: string[]
  calories: number
  protein: number
  carbs: number
  fat: number
  image?: string
  date: string
  notes: string
  createdAt: string
}

export interface CountdownItem {
  id: string
  title: string
  targetDate: string
  category: 'goal' | 'event' | 'deadline' | 'anniversary'
  notes: string
  completed: boolean
  createdAt: string
}

export interface CoupleEvent {
  id: string
  title: string
  date: string
  type: 'anniversary' | 'date' | 'gift' | 'travel' | 'other'
  description: string
  image?: string
  createdAt: string
}

export interface ScheduleItem {
  id: string
  title: string
  date: string
  time: string
  type: 'work' | 'personal' | 'health' | 'social' | 'other'
  description: string
  completed: boolean
  reminder: boolean
  createdAt: string
}

export interface FinanceRecord {
  id: string
  type: 'income' | 'expense'
  category: string
  amount: number
  date: string
  description: string
  relatedItemId?: string
  createdAt: string
}

export interface BodyMetric {
  id: string
  date: string
  weight: number
  height: number
  bodyFat?: number
  bmi?: number
  chest?: number
  waist?: number
  hip?: number
  notes: string
  createdAt: string
}

export interface HabitItem {
  id: string
  name: string
  icon: string
  color: string
  target: number
  unit: string
  completedDates: string[]
  streak: number
  createdAt: string
}

export interface MoodRecord {
  id: string
  date: string
  mood: 'happy' | 'calm' | 'sad' | 'anxious' | 'excited' | 'tired' | 'angry'
  level: number
  notes: string
  tags: string[]
  createdAt: string
}

export type MoodEmoji = Record<MoodRecord['mood'], string>