"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Credentials login
  const handleCredentialsLogin = async () => {
    setLoading(true);
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    setLoading(false);

    if (res?.ok) {
      router.push("/demo");
    } else {
      alert(res?.error || "Login failed");
    }
  };

  // OAuth login
  const handleOAuthLogin = (provider: "google" | "github") => {
    signIn(provider, { callbackUrl: "/demo" });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6">
      <h1 className="text-4xl font-bold">Sign In</h1>

      {/* Credentials Form */}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="input"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="input"
      />
      <button
        onClick={handleCredentialsLogin}
        className="btn"
        disabled={loading}
      >
        {loading ? "Signing In..." : "Sign In"}
      </button>

      <div className="flex items-center gap-2 mt-4">
        <span>Or sign in with:</span>
        <button
          onClick={() => handleOAuthLogin("google")}
          className="btn"
        >
          Google
        </button>
        <button
          onClick={() => handleOAuthLogin("github")}
          className="btn"
        >
          GitHub
        </button>
      </div>
    </div>
  );
}
