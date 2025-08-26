"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/sign-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      router.push("/demo"); // ✅ redirect to demo
    } else {
      setError(data.error || "Something went wrong");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6">
      <h1 className="text-3xl font-bold">Sign Up</h1>

      {/* OAuth Buttons */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        <button
          className="bg-red-600 text-white px-4 py-2 rounded"
          onClick={() => signIn("google", { callbackUrl: "/demo" })}
        >
          Sign Up with Google
        </button>
        <button
          className="bg-gray-800 text-white px-4 py-2 rounded"
          onClick={() => signIn("github", { callbackUrl: "/demo" })}
        >
          Sign Up with GitHub
        </button>
      </div>

      <div className="text-gray-500">OR</div>

      {/* Email/Password Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 w-full max-w-sm"
      >
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-500">{error}</p>}
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Sign Up
        </button>
      </form>
    </div>
  );
}
