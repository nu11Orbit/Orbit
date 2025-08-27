import { NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"


export async function GET() {
  try {

    const session = await getServerSession(authOptions)
        if (!session || !session.user?.email) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
    
    const db = await getDatabase()
    const collection = db.collection("tasks")

    const [totalTasks, completedTasks, pendingTasks, highPriorityTasks, overdueTasks, dueTodayTasks] =
      await Promise.all([
        collection.countDocuments(),
        collection.countDocuments({ status: "completed" }),
        collection.countDocuments({ status: "pending" }),
        collection.countDocuments({ priority: "high", status: "pending" }),
        collection.countDocuments({
          status: "pending",
          dueDate: { $lt: new Date(new Date().setHours(0, 0, 0, 0)) },
        }),
        collection.countDocuments({
          status: "pending",
          dueDate: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        }),
      ])

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    return NextResponse.json({
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      highPriority: highPriorityTasks,
      overdue: overdueTasks,
      dueToday: dueTodayTasks,
      completionRate,
    })
  } catch (error) {
    console.error("Error fetching task stats:", error)
    return NextResponse.json({ error: "Internal server error while fetching stats" }, { status: 500 })
  }
}