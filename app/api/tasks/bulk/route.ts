import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { ObjectId } from "mongodb"
import { authOptions } from "@/lib/auth"
import { getServerSession } from "next-auth"

export async function PATCH(request: NextRequest) {
  try {

    const session = await getServerSession(authOptions)
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const body = await request.json()

    if (!body.action || !body.taskIds || !Array.isArray(body.taskIds)) {
      return NextResponse.json({ error: "Action and taskIds array are required" }, { status: 400 })
    }

    // Validate all task IDs
    const invalidIds = body.taskIds.filter((id: string) => !ObjectId.isValid(id))
    if (invalidIds.length > 0) {
      return NextResponse.json({ error: "Invalid task ID(s) provided" }, { status: 400 })
    }

    const objectIds = body.taskIds.map((id: string) => new ObjectId(id))

    let result
    switch (body.action) {
      case "complete":
        result = await db
          .collection("tasks")
          .updateMany({ _id: { $in: objectIds } }, { $set: { status: "completed", updatedAt: new Date() } })
        break

      case "reopen":
        result = await db
          .collection("tasks")
          .updateMany({ _id: { $in: objectIds } }, { $set: { status: "pending", updatedAt: new Date() } })
        break

      case "delete":
        result = await db.collection("tasks").deleteMany({ _id: { $in: objectIds } })
        return NextResponse.json({
          message: `${result.deletedCount} task(s) deleted successfully`,
          deletedCount: result.deletedCount,
        })

      case "setPriority":
        if (!body.priority || !["low", "medium", "high"].includes(body.priority)) {
          return NextResponse.json({ error: "Valid priority is required for setPriority action" }, { status: 400 })
        }
        result = await db
          .collection("tasks")
          .updateMany({ _id: { $in: objectIds } }, { $set: { priority: body.priority, updatedAt: new Date() } })
        break

      default:
        return NextResponse.json(
          { error: "Invalid action. Supported actions: complete, reopen, delete, setPriority" },
          { status: 400 },
        )
    }

    return NextResponse.json({
      message: `${result.modifiedCount} task(s) updated successfully`,
      modifiedCount: result.modifiedCount,
    })
  } catch (error) {
    console.error("Error performing bulk operation:", error)
    return NextResponse.json({ error: "Internal server error during bulk operation" }, { status: 500 })
  }
}