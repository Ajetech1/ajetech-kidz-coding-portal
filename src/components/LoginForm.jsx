"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.replace(data.redirect);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const float =
    "absolute hidden h-[66px] w-[66px] items-center justify-center rounded-2xl border border-[#2a3350] bg-[#1a2236] text-3xl shadow-lg md:flex";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#111827] px-4 text-white">
      <div
        className={`${float} left-[10%] top-[8%] h-[66px] w-[98px] text-blue-400`}
      >
        <span className="text-2xl font-light">&lt;/&gt;</span>
      </div>
      <div className={`${float} right-[8%] top-[14%] h-[74px] w-[100px]`}>
        🚀
      </div>
      <div className={`${float} bottom-[8%] left-[20%] h-[66px] w-[82px]`}>
        💻
      </div>
      <div className={`${float} bottom-[7%] right-[19%] h-[66px] w-[82px]`}>
        💡
      </div>

      <div className="relative z-10 w-full max-w-[448px] -translate-y-2.5">
        <div className="mb-3 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Kidz Coding Tech Club"
            className="h-[76px] w-auto"
          />
        </div>
        <h1 className="mb-8 text-center text-5xl font-bold tracking-tight text-[#4f9bff]">
          Welcome
        </h1>

        <form
          onSubmit={submit}
          className="rounded-2xl border border-[#2a3350] bg-[#1e2639] p-8 pt-[58px] shadow-2xl"
        >
          <label className="mb-2 block text-xs font-semibold">Email</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@example.com"
            className="mb-5 w-full rounded-lg border border-[#343f5a] bg-[#374256] px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-blue-500"
          />
          <label className="mb-2 block text-xs font-semibold">Password</label>
          <div className="relative mb-5">
            <input
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-[#343f5a] bg-[#111827] px-4 py-3 pr-11 text-sm text-white placeholder:text-slate-200 outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              aria-label="Toggle password visibility"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <div className="mb-5 flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-slate-500 bg-transparent accent-blue-500"
              />
              Remember me
            </label>
            <a
              href="mailto:director@kidztech.edubeta.net.ng?subject=Password%20reset"
              className="font-semibold text-[#4f9bff] hover:underline"
            >
              Forgot password?
            </a>
          </div>

          {error && (
            <p
              className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full rounded-lg bg-blue-500 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-600 disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>
        <p className="mt-8 text-center text-[13px] text-slate-400">
          Tech skills for young minds
        </p>
      </div>
    </main>
  );
}
