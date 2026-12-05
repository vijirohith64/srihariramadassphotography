"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .eq("role", "admin")
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setError("This account is not authorized as an administrator.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to authenticate. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-white">
      <div className="w-full max-w-md border border-[#292929] bg-[#121212] p-8 sm:p-10">
        <div className="mb-8 space-y-2 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center border border-[#292929] bg-[#181818]">
            <Lock className="h-4 w-4 text-white" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#686868]">
            SRI HARI
          </p>
          <h1 className="font-serif text-3xl font-light text-white">
            Admin Studio
          </h1>
          <p className="text-xs text-[#A0A0A0]">
            Authorized administrator access only.
          </p>
        </div>

        {!configured && (
          <div className="mb-6 border border-amber-800/60 bg-amber-950/30 p-4 text-xs leading-relaxed text-amber-200">
            Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>{" "}
            to enable authentication.
          </div>
        )}

        {error && (
          <div className="mb-6 border border-red-900/60 bg-red-950/30 px-4 py-3 text-xs text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="srihari@gmail.com"
              className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-[0.18em] text-[#A0A0A0]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white placeholder:text-[#686868] focus:border-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-white bg-white py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#080808] transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-8 border-t border-[#292929] pt-6 text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.18em] text-[#686868] hover:text-white"
          >
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
