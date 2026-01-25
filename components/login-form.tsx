"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { APP_NAME } from "@/lib/constants";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const inputClassName =
    "h-12 rounded-2xl border border-white/10 bg-white/5 px-4 text-[15px] text-white placeholder:text-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error("Unable to confirm your session.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("app")
        .eq("id", user.id)
        .single();

      if (profileError || profile?.app !== APP_NAME) {
        await supabase.auth.signOut();
        toast({
          variant: "destructive",
          title: "Not authorized",
          description: "Your account is not authorized to access Cryptogram.",
        });
        setError("Not authorized.");
        return;
      }

      // Update this route to redirect to an authenticated route. The user already has an active session.
      router.push("/dashboard");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="space-y-3">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/70">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Sign in
        </div>
        <h2 className="text-3xl font-semibold text-white md:text-[34px]">
          Sign in to your copy trading desk
        </h2>
        <p className="text-sm text-white/60">
          Review your copy trading investment performance, adjust allocations, and manage the traders you follow.
        </p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="email" className="text-white/80">
            Email address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={inputClassName}
          />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-white/80">
              Password
            </Label>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className={`${inputClassName} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-white/70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-white/60">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded-md border-white/20 bg-transparent text-primary accent-primary focus:ring-primary"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-white underline decoration-primary underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>

        {error && <p className="text-sm text-rose-400">{error}</p>}

        <Button
          type="submit"
          className="w-full rounded-full bg-gradient-to-r from-[#50e58b] via-[#34d177] to-[#1da455] px-6 py-3 text-base font-semibold text-black shadow-[0_24px_60px_-36px_rgba(74,222,128,0.55)] transition-transform hover:-translate-y-0.5 hover:opacity-90 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b10]"
          disabled={isLoading}
        >
          {isLoading ? "Logging in..." : "Sign In"}
        </Button>
        <div className="text-center text-sm text-white/50">
          New to copy trading?{" "}
          <Link
            href="/signup"
            className="font-semibold text-white underline decoration-primary underline-offset-4"
          >
            Create an account
          </Link>
        </div>
      </form>
    </div>
  );
}
