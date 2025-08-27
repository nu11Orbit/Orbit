"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import type { Task, TaskFilter } from "@/models/task"
import { TaskCard } from "@/components/task-card"
import { TaskForm } from "@/components/task-form"
import { TaskFilters } from "@/components/task-filters"

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskStats, setTaskStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    overdue: 0,
    dueToday: 0,
    highPriority: 0,
  })
  const [filters, setFilters] = useState<TaskFilter>({
    status: "all",
    priority: "all",
    search: "",
  })

  // Fetch task statistics
  const fetchTaskStats = async () => {
    try {
      const response = await fetch("/api/tasks/stats")
      if (response.ok) {
        const stats = await response.json()
        setTaskStats(stats)
      }
    } catch (error) {
      console.error("Error fetching task stats:", error)
    }
  }

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      if (filters.status && filters.status !== "all") params.append("status", filters.status)
      if (filters.priority && filters.priority !== "all") params.append("priority", filters.priority)
      if (filters.dateFrom) params.append("dateFrom", filters.dateFrom.toISOString())
      if (filters.dateTo) params.append("dateTo", filters.dateTo.toISOString())
      if (filters.search) params.append("search", filters.search)

      const response = await fetch(`/api/tasks?${params}`)
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error("Error fetching tasks:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
    fetchTaskStats()
  }, [filters])

  const handleTaskCreated = () => {
    setShowTaskForm(false)
    fetchTasks()
    fetchTaskStats()
  }

  const handleTaskUpdated = () => {
    setEditingTask(null)
    fetchTasks()
    fetchTaskStats()
  }

  const handleTaskDeleted = () => {
    fetchTasks()
    fetchTaskStats()
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowTaskForm(true)
  }

  const pendingTasks = tasks.filter((task) => task.status === "pending")
  const completedTasks = tasks.filter((task) => task.status === "completed")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Pastel</h1>
              <p className="text-muted-foreground mt-1">Your personal task management companion</p>
            </div>
            <Button onClick={() => setShowTaskForm(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{taskStats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{taskStats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{taskStats.completed}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">{taskStats.overdue}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Due Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-500">{taskStats.dueToday}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">High Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-500">{taskStats.highPriority}</div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Filters with Advanced Search */}
        <TaskFilters filters={filters} onFiltersChange={setFilters} taskCounts={taskStats} />

        {/* Task Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pending Tasks */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              Pending Tasks
              <Badge variant="secondary">{pendingTasks.length}</Badge>
            </h2>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading tasks...</div>
              ) : pendingTasks.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No pending tasks found. Great job!
                  </CardContent>
                </Card>
              ) : (
                pendingTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleTaskDeleted}
                    onStatusChange={handleTaskUpdated}
                    searchTerm={filters.search || ""}
                  />
                ))
              )}
            </div>
          </div>

          {/* Completed Tasks */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              Completed Tasks
              <Badge variant="secondary">{completedTasks.length}</Badge>
            </h2>
            <div className="space-y-4">
              {completedTasks.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">No completed tasks yet.</CardContent>
                </Card>
              ) : (
                completedTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleTaskDeleted}
                    onStatusChange={handleTaskUpdated}
                    searchTerm={filters.search || ""}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Form Modal */}
      {showTaskForm && (
        <TaskForm
          task={editingTask}
          onClose={() => {
            setShowTaskForm(false)
            setEditingTask(null)
          }}
          onSave={editingTask ? handleTaskUpdated : handleTaskCreated}
        />
      )}
    </div>
  )
}