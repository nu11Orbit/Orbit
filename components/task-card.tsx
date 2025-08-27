"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Edit, Trash2, Calendar } from "lucide-react"
import { format, isBefore, startOfDay } from "date-fns"
import type { Task } from "@/models/task"
import { SearchHighlighter } from "./search-results-highlighter"

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: () => void
  onStatusChange: () => void
  searchTerm?: string
}

export function TaskCard({ task, onEdit, onDelete, onStatusChange, searchTerm = "" }: TaskCardProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusToggle = async () => {
    setIsUpdating(true)
    try {
      const newStatus = task.status === "pending" ? "completed" : "pending"
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...task, status: newStatus }),
      })

      if (response.ok) {
        onStatusChange()
      }
    } catch (error) {
      console.error("Error updating task:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return

    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onDelete()
      }
    } catch (error) {
      console.error("Error deleting task:", error)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "low":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const isOverdue = task.status === "pending" && isBefore(new Date(task.dueDate), startOfDay(new Date()))
  const isDueToday = format(new Date(task.dueDate), "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd")

  return (
    <Card className={`transition-all hover:shadow-md ${task.status === "completed" ? "opacity-75" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1">
            <Checkbox
              checked={task.status === "completed"}
              onCheckedChange={handleStatusToggle}
              disabled={isUpdating}
              className="mt-1"
            />
            <div className="flex-1 min-w-0">
              <h3
                className={`font-semibold text-sm leading-tight ${
                  task.status === "completed" ? "line-through text-muted-foreground" : ""
                }`}
              >
                <SearchHighlighter text={task.title} searchTerm={searchTerm} />
              </h3>
              {task.description && (
                <p
                  className={`text-sm mt-1 ${
                    task.status === "completed" ? "text-muted-foreground" : "text-muted-foreground"
                  }`}
                >
                  <SearchHighlighter text={task.description} searchTerm={searchTerm} />
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => onEdit(task)} className="h-8 w-8 p-0">
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge className={getPriorityColor(task.priority)} variant="outline">
              {task.priority}
            </Badge>
            <div
              className={`flex items-center gap-1 text-xs ${
                isOverdue ? "text-red-500" : isDueToday ? "text-yellow-500" : "text-muted-foreground"
              }`}
            >
              <Calendar className="h-3 w-3" />
              {format(new Date(task.dueDate), "MMM d, yyyy")}
            </div>
          </div>
          {isOverdue && (
            <Badge variant="destructive" className="text-xs">
              Overdue
            </Badge>
          )}
          {isDueToday && !isOverdue && (
            <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-500">
              Due Today
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  )
}