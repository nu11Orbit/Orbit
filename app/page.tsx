"use client";

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6">
      <h1 className="text-4xl font-bold">Welcome to My App</h1>
      <div className="flex gap-4">
        <Link href="/sign-in" className="btn">
          Sign In
        </Link>
        <Link href="/sign-up" className="btn">
          Sign Up
        </Link>
      </div>
    </div>
  );
}
