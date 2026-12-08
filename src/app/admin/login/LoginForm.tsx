"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import type { z } from "zod";
import { loginSchema } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (v: z.infer<typeof loginSchema>) => {
    setError(null);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "Sign-in failed.");
    router.push(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div>
        <label htmlFor="email" className="a-label">Email</label>
        <input id="email" type="email" autoComplete="username" className="a-input h-11" aria-invalid={!!errors.email} {...register("email")} />
        {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className="a-label">Password</label>
        <input id="password" type="password" autoComplete="current-password" className="a-input h-11" aria-invalid={!!errors.password} {...register("password")} />
        {errors.password && <p className="mt-1 text-xs text-red-700">{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting} className="a-btn-primary mt-2 h-11">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Sign in
      </button>
    </form>
  );
}
