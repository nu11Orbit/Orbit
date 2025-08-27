import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth" // adjust path if needed

async function requireUser() {
  const session = await getServerSession(authOptions)
  if (!session || !session.user?.email) {
    return null
  }
  return session.user
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const body = await request.json()
    const { id } = params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task ID format" }, { status: 400 })
    }

    // Only update tasks belonging to the user
    const existingTask = await db.collection("tasks").findOne({
      _id: new ObjectId(id),
      userEmail: user.email,
    })

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 })
    }

    const updateData: any = { updatedAt: new Date() }

    if (body.title) updateData.title = body.title.trim()
    if (body.description) updateData.description = body.description.trim()
    if (body.dueDate) updateData.dueDate = new Date(body.dueDate)
    if (body.priority) updateData.priority = body.priority
    if (body.status) updateData.status = body.status

    await db.collection("tasks").updateOne({ _id: existingTask._id }, { $set: updateData })

    const updatedTask = await db.collection("tasks").findOne({ _id: existingTask._id })
    return NextResponse.json({ ...updatedTask, _id: updatedTask!._id.toString() })
  } catch (error) {
    console.error("Error updating task:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const { id } = params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task ID format" }, { status: 400 })
    }

    const existingTask = await db.collection("tasks").findOne({
      _id: new ObjectId(id),
      userEmail: user.email,
    })

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 })
    }

    await db.collection("tasks").deleteOne({ _id: existingTask._id })

    return NextResponse.json({
      message: "Task deleted successfully",
      deletedTask: {
        _id: existingTask._id.toString(),
        title: existingTask.title,
      },
    })
  } catch (error) {
    console.error("Error deleting task:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const { id } = params

    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid task ID format" }, { status: 400 })
    }

    const task = await db.collection("tasks").findOne({
      _id: new ObjectId(id),
      userEmail: user.email,
    })

    if (!task) {
      return NextResponse.json({ error: "Task not found or unauthorized" }, { status: 404 })
    }

    return NextResponse.json({ ...task, _id: task._id.toString() })
  } catch (error) {
    console.error("Error fetching task:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
