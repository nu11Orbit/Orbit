"use client";

import { useSession, signOut } from "next-auth/react";

export default function Demo() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <p className="text-center mt-10">Loading...</p>;
  }

  if (status === "unauthenticated") {
    return <p className="text-center mt-10">You are not logged in.</p>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold">Welcome, {session?.user?.email}</h1>
      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
      >
        Logout
      </button>
    </div>
  );
}
