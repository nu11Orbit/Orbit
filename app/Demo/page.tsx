"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export default function Demo() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (status === "unauthenticated") {
    return <p className="text-center mt-10">You are not logged in.</p>;
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-100 dark:bg-gray-900 p-4 flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-semibold mb-6">Menu</h2>
          <nav className="flex flex-col gap-3">
            <Link href="/task" className="text-blue-600 hover:underline">
              Todo
            </Link>
            <Link href="#" className="text-blue-600 hover:underline">
              Option 2
            </Link>
            <Link href="#" className="text-blue-600 hover:underline">
              Option 3
            </Link>
            <Link href="#" className="text-blue-600 hover:underline">
              Option 4
            </Link>
          </nav>
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">
          Welcome, {session?.user?.email}
        </h1>

        {/* Grid of Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
          {/* Card 1: Todo */}
          <Link href="/tasks">
            <Card className="cursor-pointer hover:shadow-lg transition">
              <CardHeader>
                <CardTitle>Todo</CardTitle>
              </CardHeader>
            </Card>
          </Link>

          {/* Card 2 */}
          <Card className="cursor-pointer hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>Option 2</CardTitle>
            </CardHeader>
          </Card>

          {/* Card 3 */}
          <Card className="cursor-pointer hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>Option 3</CardTitle>
            </CardHeader>
          </Card>

          {/* Card 4 */}
          <Card className="cursor-pointer hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>Option 4</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </main>
    </div>
  );
}
