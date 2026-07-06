import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/login")({
  component: Login,
});

function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { login } = await import("~/lib/auth");
      const res = await login({ data: { email, password } });

      if ("error" in res) {
        setError(res.error as string);
        setLoading(false);
        return;
      }

      if (res.success) {
        localStorage.setItem("periglow_session", res.sessionId!);
        localStorage.setItem("periglow_user", JSON.stringify(res.user));
        router.navigate({ to: "/dashboard" });
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#0a0a1a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-[#00f0ff] opacity-[0.04] blur-[80px]" />
        <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-[#b44dff] opacity-[0.04] blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-xl">✨</span>
            <span className="neon-text-cyan text-lg font-bold">PeriGlow</span>
          </a>
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-400 mt-2">Log in to your symptom tracker</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm text-gray-400 mb-1.5">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="neon-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-gray-400 mb-1.5">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Your password"
              className="neon-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="neon-btn w-full justify-center mt-2">
            {loading ? "Logging in..." : "Log In"}
          </button>

          <p className="text-center text-sm text-gray-500 pt-2">
            Don't have an account?{" "}
            <a href="/signup" className="neon-text-pink hover:underline">Sign up</a>
          </p>
        </form>
      </div>
    </div>
  );
}