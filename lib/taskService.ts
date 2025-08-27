import { getDatabase } from "./db"
import type { Task, TaskFilter } from "@/models/task"
import { ObjectId } from "mongodb"

export class TaskService {
  static async getAllTasks(userId: string, filters: TaskFilter = {}): Promise<Task[]> {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    // Build MongoDB filter query
    const query: any = { userId }

    if (filters.status && filters.status !== "all") {
      query.status = filters.status
    }

    if (filters.priority && filters.priority !== "all") {
      query.priority = filters.priority
    }

    if (filters.dateFrom || filters.dateTo) {
      query.dueDate = {}
      if (filters.dateFrom) query.dueDate.$gte = filters.dateFrom
      if (filters.dateTo) query.dueDate.$lte = filters.dateTo
    }

    if (filters.search) {
      query.$text = { $search: filters.search }
    }

    const tasks = await collection.find(query).sort({ createdAt: -1 }).toArray()

    return tasks.map((task) => ({
      ...task,
      _id: task._id.toString(),
    })) as Task[]
  }

  static async createTask(userId: string, taskData: Omit<Task, "_id" | "createdAt" | "updatedAt">): Promise<Task> {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    const newTask = {
      ...taskData,
      userId,
      status: "pending" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await collection.insertOne(newTask)

    return {
      ...newTask,
      _id: result.insertedId.toString(),
    } as Task
  }

  static async updateTask(userId: string, id: string, updates: Partial<Task>): Promise<boolean> {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid task ID")
    }

    const updateData = {
      ...updates,
      updatedAt: new Date(),
    }

    const result = await collection.updateOne({ _id: new ObjectId(id), userId }, { $set: updateData })

    return result.matchedCount > 0
  }

  static async deleteTask(id: string): Promise<boolean> {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid task ID")
    }

    const result = await collection.deleteOne({ _id: new ObjectId(id) })

    return result.deletedCount > 0
  }

  static async getTaskById(id: string): Promise<Task | null> {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    if (!ObjectId.isValid(id)) {
      return null
    }

    const task = await collection.findOne({ _id: new ObjectId(id) })

    if (!task) return null

    return {
      ...task,
      _id: task._id.toString(),
    } as Task
  }

  static async getTaskStats(userId: string) {
    const db = await getDatabase()
    const collection = db.collection("tasks")

    const [totalTasks, completedTasks, pendingTasks, highPriorityTasks] = await Promise.all([
      collection.countDocuments({ userId }),
      collection.countDocuments({ userId, status: "completed" }),
      collection.countDocuments({ userId, status: "pending" }),
      collection.countDocuments({ userId, priority: "high", status: "pending" }),
    ])

    return {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      highPriority: highPriorityTasks,
    }
  }
}