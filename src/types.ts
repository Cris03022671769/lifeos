export type TaskPriority = 'Alta' | 'Media' | 'Baja'

export interface Task {
  id: string
  title: string
  category: string
  time: string
  priority: TaskPriority
  done: boolean
}

export interface Habit {
  id: string
  name: string
  detail: string
  streak: number
  done: boolean
}
