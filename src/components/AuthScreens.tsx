import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleHelp,
  Eye,
  EyeOff,
  FileCheck2,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LockKeyhole,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import type React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export const clientCredentialError =
  "Email or password is incorrect. Use the credentials provided for your client portal account.";

const SHOWCASE_TABS = [
  { id: "milestones", label: "Milestones", icon: FolderKanban },
  { id: "deliverables", label: "Deliverables", icon: FileCheck2 },
  { id: "chat", label: "Team Chat", icon: MessageCircle },
] as const;

type ShowcaseTabId = (typeof SHOWCASE_TABS)[number]["id"];

export function PasswordInput({
  label,
  value,
  onChange,
  autoComplete,
  required = false,
  minLength = 8,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
      <span>{label}</span>
      <span className="relative flex items-center">
        <input
          className="h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 pr-11 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
          autoComplete={autoComplete}
          placeholder={placeholder}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          minLength={minLength}
        />
        <button
          type="button"
          className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  );
}

function ShowcasePreview() {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>("milestones");
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveTab((current) => {
        const index = SHOWCASE_TABS.findIndex((t) => t.id === current);
        return SHOWCASE_TABS[(index + 1) % SHOWCASE_TABS.length].id;
      });
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      className="relative rounded-2xl border border-white/12 bg-white/[0.04] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-xl border border-white/10 bg-black/30 p-1"
          role="tablist"
          aria-label="Portal preview"
        >
          {SHOWCASE_TABS.map(({ id, label, icon: Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(id);
                  setPaused(true);
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="showcaseTabPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/80 to-violet-500/80 shadow-sm"
                  />
                )}
                <Icon size={13} className="relative z-10" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Live preview
        </span>
      </div>

      <div className="min-h-[178px]">
        <AnimatePresence mode="wait">
          {activeTab === "milestones" && (
            <motion.div
              key="milestones"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  Phase 2 · Core Platform Launch
                </span>
                <span className="font-semibold tabular-nums text-amber-300">
                  78% complete
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "78%" }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-amber-300"
                />
              </div>
              <div className="grid gap-2 pt-1">
                {[
                  { title: "Architecture & API Spec", status: "Approved", tone: "emerald" },
                  { title: "Interactive Prototype", status: "Approved", tone: "emerald" },
                  { title: "Staging QA Sign-Off", status: "In review", tone: "amber" },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-medium text-slate-200">{row.title}</span>
                    <span
                      className={
                        row.tone === "emerald"
                          ? "inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300"
                          : "inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300"
                      }
                    >
                      <CheckCircle2 size={11} />
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "deliverables" && (
            <motion.div
              key="deliverables"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-3"
            >
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className="rounded-xl border border-indigo-400/30 bg-gradient-to-br from-indigo-500/15 via-white/[0.04] to-amber-500/10 p-4 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-200 uppercase">
                      v2.4 · Ready for sign-off
                    </span>
                    <h4 className="mt-2 text-sm font-semibold text-white">
                      Brand Architecture &amp; Design System
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Updated typography tokens, responsive grid, and interactive states
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                    Approve
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <span>Published 2 hours ago · 4.2 MB PDF</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                    Open review <ArrowUpRight size={12} />
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}

          {activeTab === "chat" && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2.5"
            >
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 }}
                className="max-w-[85%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs text-slate-200"
              >
                <span className="mb-1 block text-[10px] font-semibold text-amber-300">
                  Ophanim Delivery Lead
                </span>
                We’ve published v2.4 to staging. Let us know if the checkout flow feels right!
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22 }}
                className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-500 to-violet-500 px-3.5 py-2.5 text-xs text-white shadow-md"
              >
                <span className="mb-1 block text-[10px] font-semibold text-indigo-100">
                  You
                </span>
                Reviewed and approved—looks sharp across mobile and desktop.
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AuthScreen({
  onDemo,
  onLive,
  initialError = "",
}: {
  onDemo: () => void;
  onLive: (session: Session) => void;
  initialError?: string;
}) {
  const [email, setEmail] = useState(
    () => localStorage.getItem("portal-remembered-email") ?? "",
  );
  const [rememberEmail, setRememberEmail] = useState(() =>
    Boolean(localStorage.getItem("portal-remembered-email")),
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);
  const demoEnabled =
    import.meta.env.DEV || import.meta.env.VITE_ENABLE_PORTAL_DEMO === "true";

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase)
      return setError(
        "Live sign-in needs the portal Supabase URL and publishable key in its local environment.",
      );
    setBusy(true);
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (authError) return setError(authError.message);
    if (data.session?.user.app_metadata?.portal_role !== "client") {
      await supabase.auth.signOut({ scope: "local" });
      return setError(clientCredentialError);
    }
    if (rememberEmail)
      localStorage.setItem("portal-remembered-email", email.trim());
    else localStorage.removeItem("portal-remembered-email");
    onLive(data.session);
  }

  async function sendRecovery(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase)
      return setError("Password recovery is not configured for this preview.");
    if (!email.trim()) return setError("Enter your work email first.");
    setBusy(true);
    setError("");
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/auth/callback` },
    );
    setBusy(false);
    if (recoveryError) setError(recoveryError.message);
    else setRecoverySent(true);
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#070B14] lg:grid lg:grid-cols-12">
      {/* Left Panel (7 cols): Interactive Brand Showcase */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#070B14] px-10 py-9 text-white lg:col-span-7 lg:flex xl:px-14 xl:py-11">
        {/* Subtle dot-grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        {/* Slow-drifting aurora orbs */}
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 35, -15, 0], y: [0, -25, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-24 -left-20 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -30, 25, 0], y: [0, 30, -20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 25, -25, 0], y: [0, -20, 15, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl"
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/loggggooooo-nobg.svg"
              alt="Ophanim Technologies"
              className="h-8 w-auto brightness-0 invert"
            />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">
              <span className="text-white">OPHANIM </span>
              <span className="text-amber-400">TECHNOLOGIES</span>
            </span>
          </div>
          <a
            href="https://ophanimtechnologies.com"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-amber-400/40 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={13} />
            Back to ophanimtechnologies.com
          </a>
        </div>

        {/* Headline + Interactive 3-tab preview */}
        <div className="relative z-10 my-auto max-w-xl space-y-7 py-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-indigo-200">
              <Sparkles size={12} className="text-amber-300" />
              Client Portal
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-white xl:text-[42px] xl:leading-[1.12]">
              Your project headquarters,{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-white to-amber-300 bg-clip-text text-transparent">
                live in real time.
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Review deliverables, follow delivery milestones, and collaborate directly with your Ophanim team.
            </p>
          </motion.div>

          <ShowcasePreview />
        </div>

        {/* Bottom trust strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            Encrypted workspace
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle size={14} className="text-sky-400" />
            Direct team access
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Activity size={14} className="text-amber-400" />
            Live delivery tracking
          </span>
        </div>
      </aside>

      {/* Right Panel (5 cols): Elevated Sign-In Form */}
      <section className="relative flex min-h-screen flex-col justify-between bg-[#070B14] px-4 py-6 sm:px-8 lg:col-span-5 lg:bg-gradient-to-br lg:from-slate-50 lg:via-white lg:to-indigo-50/60 lg:px-10 lg:py-9 dark:lg:from-[#0B0F19] dark:lg:via-[#0E1422] dark:lg:to-[#12192B]">
        {/* Mobile compact animated brand header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex flex-col gap-3 text-white lg:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img
                src="/loggggooooo-nobg.svg"
                alt="Ophanim Technologies"
                className="h-7 w-auto brightness-0 invert"
              />
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase">
                <span className="text-white">OPHANIM </span>
                <span className="text-amber-400">TECHNOLOGIES</span>
              </span>
            </div>
            <a
              href="https://ophanimtechnologies.com"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
            >
              <ArrowLeft size={11} />
              Site
            </a>
          </div>
          <p className="text-sm font-medium text-slate-300">
            Your project headquarters, live in real time.
          </p>
        </motion.div>

        <div className="my-auto flex w-full justify-center">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-2xl shadow-indigo-950/10 backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/50"
          >
            <div className="mb-6 space-y-1.5">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {showRecovery ? "Reset your password" : "Welcome back"}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {showRecovery
                  ? "We’ll send a secure reset link to your work email."
                  : "Access your projects, deliverables, and team updates."}
              </p>
            </div>

            {showRecovery && recoverySent ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="grid gap-1">
                  <strong className="font-semibold">Check your inbox</strong>
                  <span>
                    If an account exists for {email}, a reset link is on its way.
                  </span>
                </div>
              </div>
            ) : (
              <form
                onSubmit={showRecovery ? sendRecovery : signIn}
                className="grid gap-4"
              >
                <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>Email address</span>
                  <input
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white/90 px-3.5 text-sm text-slate-900 shadow-xs outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
                    autoComplete="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    required
                  />
                </label>

                {!showRecovery && (
                  <PasswordInput
                    label="Password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={setPassword}
                    required
                  />
                )}

                {error && (
                  <p
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                {!showRecovery && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rememberEmail}
                        onChange={(event) =>
                          setRememberEmail(event.target.checked)
                        }
                        className="h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600"
                      />
                      <span>Remember email</span>
                    </label>
                    <button
                      type="button"
                      className="text-xs font-semibold text-indigo-600 transition-colors hover:text-amber-600 dark:text-amber-400 dark:hover:text-indigo-300"
                      onClick={() => {
                        setShowRecovery(true);
                        setError("");
                        setRecoverySent(false);
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: busy ? 1 : 1.01 }}
                  whileTap={{ scale: busy ? 1 : 0.985 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Please wait…</span>
                    </>
                  ) : (
                    <>
                      <span>{showRecovery ? "Send reset link" : "Sign in"}</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </motion.button>

                {showRecovery && (
                  <button
                    className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-transparent text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                    type="button"
                    onClick={() => {
                      setShowRecovery(false);
                      setError("");
                      setRecoverySent(false);
                    }}
                  >
                    Back to sign in
                  </button>
                )}
              </form>
            )}

            {!showRecovery && demoEnabled && (
              <div className="mt-5 space-y-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
                <p className="text-center text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                  Or explore the portal
                </p>
                <button
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  type="button"
                  onClick={onDemo}
                >
                  <LayoutDashboard size={15} />
                  Open interactive demo
                  <ArrowUpRight size={14} />
                </button>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CircleHelp size={14} className="shrink-0 text-indigo-500 dark:text-amber-400" />
                Need access? Contact your Ophanim account lead
              </span>
              <LockKeyhole size={13} className="shrink-0 opacity-60" />
            </div>
          </motion.div>
        </div>

        <footer className="mt-6 text-center text-xs text-slate-400 lg:text-slate-500 dark:text-slate-500">
          © 2026 Ophanim Technologies · Secure client access
        </footer>
      </section>
    </main>
  );
}

export function PasswordSetup({
  onComplete,
  recovery = false,
}: {
  onComplete: () => void;
  recovery?: boolean;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function update(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The passwords do not match.");
    if (!supabase)
      return setError("Password changes are unavailable in preview mode.");
    setBusy(true);
    setError("");
    const { error: updateError } = recovery
      ? await supabase.auth.updateUser({ password })
      : await supabase.functions.invoke("complete-client-password-setup", {
          body: { password },
        });
    setBusy(false);
    if (updateError) return setError(updateError.message);
    onComplete();
  }
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#070B14] via-[#0F172A] to-[#1E1B4B] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white/95 p-7 shadow-2xl backdrop-blur-xl sm:p-8 dark:bg-slate-900/90">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck size={17} />
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-amber-400">
              Account setup
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Create your password
            </h2>
          </div>
        </div>
        <p className="mb-5 text-sm text-slate-500 dark:text-slate-400">
          Choose at least 8 characters that you haven’t used elsewhere.
        </p>
        <form onSubmit={update} className="grid gap-4">
          <PasswordInput
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            required
          />
          <PasswordInput
            label="Confirm password"
            autoComplete="new-password"
            value={confirm}
            onChange={setConfirm}
            required
          />
          {error && (
            <p
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              role="alert"
            >
              {error}
            </p>
          )}
          <button
            className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 disabled:opacity-60"
            disabled={busy}
          >
            {busy ? "Saving…" : "Save password"} <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </main>
  );
}
