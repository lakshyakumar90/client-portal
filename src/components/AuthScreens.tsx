import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  CircleHelp,
  Eye,
  EyeOff,
  FileCheck2,
  LayoutDashboard,
  LockKeyhole,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { Mark } from "./BrandLogo";

export const clientCredentialError =
  "Email or password is incorrect. Use the credentials provided for your client portal account.";

type StageTab = "review" | "stages" | "channel";

const STAGE_TABS: { id: StageTab; label: string; icon: typeof FileCheck2 }[] = [
  { id: "review", label: "Sign-off", icon: FileCheck2 },
  { id: "stages", label: "Stages", icon: CalendarCheck2 },
  { id: "channel", label: "Studio chat", icon: MessageSquare },
];

const STAGE_ITEMS = [
  { index: "01", title: "Architecture & scope", state: "Approved", ratio: "2 / 2", pct: 100 },
  { index: "02", title: "Interface & system review", state: "In review", ratio: "2 / 3", pct: 67 },
  { index: "03", title: "Production release", state: "Scheduled", ratio: "0 / 2", pct: 12 },
];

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
    <label>
      {label}
      <span className="password-control">
        <input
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

function LoginStagePreview() {
  const [activeTab, setActiveTab] = useState<StageTab>("review");
  const [approvedDemo, setApprovedDemo] = useState(false);
  const [selectedStage, setSelectedStage] = useState(1);
  const [sentNote, setSentNote] = useState(false);

  return (
    <div className="stageshow-stack" aria-label="Interactive workspace preview">
      <div className="stageshow-frame">
        <div className="stageshow-bar">
          <span className="stageshow-live-tag">
            <span className="stageshow-live-dot" aria-hidden="true" />
            STUDIO WORKSPACE
          </span>
          <div className="stageshow-tabs" role="tablist" aria-label="Workspace highlights">
            {STAGE_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`stageshow-tab${active ? " is-active" : ""}`}
                  onClick={() => setActiveTab(id)}
                >
                  {active && (
                    <motion.span
                      layoutId="stageshowTabIndicator"
                      className="stageshow-tab-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    />
                  )}
                  <Icon size={12} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="stageshow-canvas">
          <AnimatePresence mode="wait">
            {activeTab === "review" && (
              <motion.div
                key="review"
                className="stageshow-pane"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="stageshow-head-row">
                  <div>
                    <span className="stageshow-meta">DELIVERABLE · VERSION 2</span>
                    <strong>Production interface handoff</strong>
                  </div>
                  <motion.span
                    layout
                    className={`stageshow-pill${approvedDemo ? " is-sage" : " is-clay"}`}
                  >
                    <span className="stageshow-pill-dot" />
                    {approvedDemo ? "Approved" : "Awaiting review"}
                  </motion.span>
                </div>

                <div className="stageshow-meter-wrap">
                  <div className="stageshow-meter-labels">
                    <span>Milestone sign-off</span>
                    <span className="stageshow-mono">{approvedDemo ? "3 / 3" : "2 / 3"}</span>
                  </div>
                  <div className="stageshow-meter-track" aria-hidden="true">
                    <motion.span
                      className={approvedDemo ? "is-sage" : ""}
                      initial={false}
                      animate={{ width: approvedDemo ? "100%" : "66%" }}
                      transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    />
                  </div>
                </div>

                <div className="stageshow-action-row">
                  <span className="stageshow-caption">
                    {approvedDemo
                      ? "Signed off — next delivery stage unlocked."
                      : "Try approving a versioned deliverable:"}
                  </span>
                  {approvedDemo ? (
                    <button
                      type="button"
                      className="stageshow-btn stageshow-btn-quiet"
                      onClick={() => setApprovedDemo(false)}
                    >
                      <RotateCcw size={12} /> Replay
                    </button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      className="stageshow-btn stageshow-btn-solid"
                      onClick={() => setApprovedDemo(true)}
                    >
                      <Check size={13} /> Approve v2
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "stages" && (
              <motion.div
                key="stages"
                className="stageshow-pane"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="stageshow-stage-list">
                  {STAGE_ITEMS.map((stage, idx) => {
                    const isSelected = selectedStage === idx;
                    return (
                      <button
                        key={stage.index}
                        type="button"
                        className={`stageshow-stage-row${isSelected ? " is-selected" : ""}`}
                        onClick={() => setSelectedStage(idx)}
                      >
                        <span className="stageshow-mono">{stage.index}</span>
                        <span className="stageshow-stage-copy">
                          <b>{stage.title}</b>
                          <small>{stage.state}</small>
                        </span>
                        <span className="stageshow-mono">{stage.ratio}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="stageshow-meter-track" aria-hidden="true">
                  <motion.span
                    initial={false}
                    animate={{ width: `${STAGE_ITEMS[selectedStage].pct}%` }}
                    transition={{ type: "spring", stiffness: 280, damping: 30 }}
                  />
                </div>
              </motion.div>
            )}

            {activeTab === "channel" && (
              <motion.div
                key="channel"
                className="stageshow-pane"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="stageshow-chat-stack">
                  <div className="stageshow-chat-row is-studio">
                    <span className="stageshow-meta">OPHANIM STUDIO · 09:42</span>
                    <p>Updated navigation and mobile breakpoints are live for your review.</p>
                  </div>
                  <AnimatePresence>
                    {sentNote && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="stageshow-chat-row is-client"
                      >
                        <span className="stageshow-meta">YOU · JUST NOW</span>
                        <p>Reviewed and approved — ready for release.</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="stageshow-action-row">
                  <span className="stageshow-caption">
                    Direct thread synced with your project team.
                  </span>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    className={`stageshow-btn ${sentNote ? "stageshow-btn-quiet" : "stageshow-btn-solid"}`}
                    onClick={() => setSentNote((v) => !v)}
                  >
                    {sentNote ? (
                      <>
                        <RotateCcw size={12} /> Reset
                      </>
                    ) : (
                      <>
                        <Send size={12} /> Send reply
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="stageshow-ledger">
          <div>
            <span>01</span>
            <b>Versioned files</b>
          </div>
          <div>
            <span>02</span>
            <b>Stage sign-off</b>
          </div>
          <div>
            <span>03</span>
            <b>Direct team chat</b>
          </div>
        </div>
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
    <main className="auth-page portal-sign-in">
      <aside className="portal-sign-in-brand">
        <div className="login-brand-top">
          <Mark />
          <a
            className="login-back-link"
            href="https://ophanimtechnologies.com"
            rel="noopener noreferrer"
          >
            <ArrowLeft size={13} /> ophanimtechnologies.com
          </a>
        </div>

        <div className="login-brand-center">
          <motion.div
            className="login-brand-copy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="login-eyebrow-pill">
              <ShieldCheck size={12} /> Private client workspace
            </span>
            <h1>
              Your project studio, in <em>calm clarity.</em>
            </h1>
            <p>
              Review deliverables, sign off on milestones, and talk directly
              with your Ophanim team—privately scoped to your company.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <LoginStagePreview />
          </motion.div>
        </div>

        <div className="login-trust-strip">
          <span>
            <LockKeyhole size={12} /> Company-scoped access
          </span>
          <span>
            <CheckCircle2 size={12} /> Versioned approvals
          </span>
          <span>
            <MessageSquare size={12} /> Direct studio thread
          </span>
        </div>
      </aside>

      <section className="login-form-stage">
        <motion.div
          className="auth-panel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-mobile-brand">
            <Mark />
            <a
              className="login-back-link login-back-link-light"
              href="https://ophanimtechnologies.com"
              rel="noopener noreferrer"
            >
              <ArrowLeft size={13} /> Main site
            </a>
          </div>
          <div className="auth-form-wrap">
            <div className="auth-heading">
              <h2>{showRecovery ? "Reset your password" : "Welcome back"}</h2>
              <p>
                {showRecovery
                  ? "We’ll send a secure reset link to your work email."
                  : "Sign in to review deliverables, milestones, and team updates."}
              </p>
            </div>
            {showRecovery && recoverySent ? (
              <div className="inline-success">
                <CheckCircle2 size={19} />
                <div>
                  <strong>Check your inbox</strong>
                  <span>
                    If an account exists for {email}, a reset link is on its
                    way.
                  </span>
                </div>
              </div>
            ) : (
              <form
                onSubmit={showRecovery ? sendRecovery : signIn}
                className="auth-form"
              >
                <label>
                  Work email
                  <input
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
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                {!showRecovery && (
                  <div className="auth-between">
                    <label className="auth-remember">
                      <input
                        type="checkbox"
                        checked={rememberEmail}
                        onChange={(event) =>
                          setRememberEmail(event.target.checked)
                        }
                      />
                      <span>Remember email</span>
                    </label>
                    <button
                      type="button"
                      className="text-button"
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
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.14 }}
                  className="button button-primary button-wide auth-submit"
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "Signing in…"
                    : showRecovery
                      ? "Send reset link"
                      : "Sign in"}{" "}
                  <ArrowRight size={16} />
                </motion.button>
                {showRecovery && (
                  <button
                    className="button button-quiet button-wide"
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
            {!showRecovery &&
              (import.meta.env.DEV ||
                import.meta.env.VITE_ENABLE_PORTAL_DEMO === "true") && (
                <>
                  <div className="demo-divider">
                    <span>Or preview a sample workspace</span>
                  </div>
                  <button
                    className="button button-demo button-wide auth-demo"
                    type="button"
                    onClick={onDemo}
                  >
                    <LayoutDashboard size={16} /> Open interactive demo{" "}
                    <ArrowUpRight size={15} />
                  </button>
                </>
              )}
            <p className="auth-help">
              <CircleHelp size={14} /> Need access? Contact your Ophanim account
              lead.
            </p>
            <footer className="auth-legal">
              © 2026 Ophanim Technologies <span>·</span> Encrypted client access
            </footer>
          </div>
        </motion.div>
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
    <main className="auth-page portal-sign-in">
      <aside className="portal-sign-in-brand">
        <div className="login-brand-top">
          <Mark />
        </div>
        <div className="login-brand-center">
          <div className="login-brand-copy">
            <span className="login-eyebrow-pill">
              <ShieldCheck size={12} /> One quick security step
            </span>
            <h1>
              Make this workspace <em>yours.</em>
            </h1>
            <p>
              Choose a personal password before continuing to your shared
              projects.
            </p>
          </div>
        </div>
        <div className="login-trust-strip">
          <span>
            <LockKeyhole size={12} /> Encrypted credentials
          </span>
        </div>
      </aside>
      <section className="login-form-stage">
        <div className="auth-panel">
          <div className="auth-form-wrap">
            <div className="auth-heading">
              <h2>Create your password</h2>
              <p>
                Choose at least 8 characters that you haven’t used elsewhere.
              </p>
            </div>
            <form onSubmit={update} className="auth-form">
              <PasswordInput
                label="New password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={password}
                onChange={setPassword}
                required
              />
              <PasswordInput
                label="Confirm password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirm}
                onChange={setConfirm}
                required
              />
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button button-primary button-wide auth-submit"
                disabled={busy}
              >
                {busy ? "Saving…" : "Save password"} <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
