export interface Task {
  _id?: string
  userId: string
  title: string
  description: string
  dueDate: Date
  priority: "low" | "medium" | "high"
  status: "pending" | "completed"
  createdAt: Date
  updatedAt: Date
}

export interface TaskFilter {
  status?: "pending" | "completed" | "all"
  priority?: "low" | "medium" | "high" | "all"
  dateFrom?: Date
  dateTo?: Date
  search?: string
}