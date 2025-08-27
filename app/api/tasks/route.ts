import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import type { Task } from "@/models/task"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"

export async function GET(request: NextRequest) {
  try {

    const session = await getServerSession(authOptions)
      if (!session || !session.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      }

    const db = await getDatabase()
    const searchParams = request.nextUrl.searchParams

    // Build filter query with validation
    const filter: any = {}
    const status = searchParams.get("status")
    const priority = searchParams.get("priority")
    const dateFrom = searchParams.get("dateFrom")
    const dateTo = searchParams.get("dateTo")
    const search = searchParams.get("search")

    // Validate status parameter
    if (status && status !== "all" && !["pending", "completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status parameter" }, { status: 400 })
    }

    // Validate priority parameter
    if (priority && priority !== "all" && !["low", "medium", "high"].includes(priority)) {
      return NextResponse.json({ error: "Invalid priority parameter" }, { status: 400 })
    }

    if (status && status !== "all") {
      filter.status = status
    }

    if (priority && priority !== "all") {
      filter.priority = priority
    }

    // Validate and parse date parameters
    if (dateFrom || dateTo) {
      filter.dueDate = {}
      if (dateFrom) {
        const fromDate = new Date(dateFrom)
        if (isNaN(fromDate.getTime())) {
          return NextResponse.json({ error: "Invalid dateFrom parameter" }, { status: 400 })
        }
        filter.dueDate.$gte = fromDate
      }
      if (dateTo) {
        const toDate = new Date(dateTo)
        if (isNaN(toDate.getTime())) {
          return NextResponse.json({ error: "Invalid dateTo parameter" }, { status: 400 })
        }
        // Set to end of day for dateTo
        toDate.setHours(23, 59, 59, 999)
        filter.dueDate.$lte = toDate
      }
    }

    if (search && search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
      ]
    }

    const tasks = await db.collection("tasks").find(filter).sort({ createdAt: -1 }).toArray()

    // Transform _id to string for JSON serialization
    const transformedTasks = tasks.map((task) => ({
      ...task,
      _id: task._id.toString(),
    }))

    return NextResponse.json(transformedTasks)
  } catch (error) {
    console.error("Error fetching tasks:", error)
    return NextResponse.json({ error: "Internal server error while fetching tasks" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const body = await request.json()

    // Validate required fields
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json({ error: "Title is required and must be a non-empty string" }, { status: 400 })
    }

    if (body.title.trim().length > 200) {
      return NextResponse.json({ error: "Title must be less than 200 characters" }, { status: 400 })
    }

    if (body.description && typeof body.description !== "string") {
      return NextResponse.json({ error: "Description must be a string" }, { status: 400 })
    }

    if (body.description && body.description.length > 1000) {
      return NextResponse.json({ error: "Description must be less than 1000 characters" }, { status: 400 })
    }

    // Validate due date
    if (!body.dueDate) {
      return NextResponse.json({ error: "Due date is required" }, { status: 400 })
    }

    const dueDate = new Date(body.dueDate)
    if (isNaN(dueDate.getTime())) {
      return NextResponse.json({ error: "Invalid due date format" }, { status: 400 })
    }

    // Validate priority
    if (!body.priority || !["low", "medium", "high"].includes(body.priority)) {
      return NextResponse.json({ error: "Priority must be one of: low, medium, high" }, { status: 400 })
    }

    const task: Omit<Task, "_id"> = {
      title: body.title.trim(),
      description: body.description?.trim() || "",
      dueDate: dueDate,
      priority: body.priority,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: session.user.email,
    }

    const result = await db.collection("tasks").insertOne(task)

    const createdTask = {
      _id: result.insertedId.toString(),
      ...task,
    }

    return NextResponse.json(createdTask, { status: 201 })
  } catch (error) {
    console.error("Error creating task:", error)
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }
    return NextResponse.json({ error: "Internal server error while creating task" }, { status: 500 })
  }
}