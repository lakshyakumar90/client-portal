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
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { Mark } from "./BrandLogo";

export const clientCredentialError =
  "Email or password is incorrect. Use the credentials provided for your client portal account.";

type PreviewTab = "deliverables" | "milestones" | "messages";

const PREVIEW_TABS: { id: PreviewTab; label: string; icon: typeof FileCheck2 }[] = [
  { id: "deliverables", label: "Deliverables", icon: FileCheck2 },
  { id: "milestones", label: "Milestones", icon: CalendarCheck2 },
  { id: "messages", label: "Team chat", icon: MessageSquare },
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
  const [activeTab, setActiveTab] = useState<PreviewTab>("deliverables");

  return (
    <div className="login-stage-card" aria-label="Interactive client portal preview">
      <div className="login-stage-head">
        <div className="login-stage-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="login-stage-tabs" role="tablist" aria-label="Workspace highlights">
          {PREVIEW_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`login-stage-tab${active ? " is-active" : ""}`}
                onClick={() => setActiveTab(id)}
              >
                {active && (
                  <motion.span
                    layoutId="loginStagePill"
                    className="login-stage-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon size={13} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="login-stage-body">
        <AnimatePresence mode="wait">
          {activeTab === "deliverables" && (
            <motion.div
              key="deliverables"
              className="login-preview-pane"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="login-preview-top">
                <div>
                  <span className="login-preview-kicker">Brand &amp; Digital Experience</span>
                  <strong>Deliverable approvals</strong>
                </div>
                <span className="login-badge login-badge-green">3 / 3 approved</span>
              </div>
              <div className="login-preview-rows">
                <div className="login-preview-row">
                  <span className="login-row-icon is-blue"><FileCheck2 size={14} /></span>
                  <div>
                    <b>Homepage design system</b>
                    <small>Version 2 · Shared 2 hours ago</small>
                  </div>
                  <span className="login-badge login-badge-green">Approved</span>
                </div>
                <div className="login-preview-row">
                  <span className="login-row-icon is-amber"><FileCheck2 size={14} /></span>
                  <div>
                    <b>Mobile checkout prototype</b>
                    <small>Version 1 · Ready for review</small>
                  </div>
                  <span className="login-badge login-badge-amber">Review</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "milestones" && (
            <motion.div
              key="milestones"
              className="login-preview-pane"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="login-preview-top">
                <div>
                  <span className="login-preview-kicker">Delivery timeline</span>
                  <strong>Milestone completion</strong>
                </div>
                <span className="login-badge login-badge-blue">84% on track</span>
              </div>
              <div className="login-progress-track" aria-hidden="true">
                <motion.span
                  initial={{ width: "0%" }}
                  animate={{ width: "84%" }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <div className="login-preview-rows">
                <div className="login-preview-row">
                  <span className="login-row-icon is-green"><Check size={14} /></span>
                  <div>
                    <b>Visual design review</b>
                    <small>All 2 deliverables signed off</small>
                  </div>
                  <span className="login-stage-ratio">2/2</span>
                </div>
                <div className="login-preview-row">
                  <span className="login-row-icon is-blue"><CalendarCheck2 size={14} /></span>
                  <div>
                    <b>Build &amp; production handoff</b>
                    <small>In active QA review</small>
                  </div>
                  <span className="login-stage-ratio">1/2</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "messages" && (
            <motion.div
              key="messages"
              className="login-preview-pane"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="login-preview-top">
                <div>
                  <span className="login-preview-kicker">Direct channel</span>
                  <strong>Ophanim project team</strong>
                </div>
                <span className="login-badge login-badge-violet">1 pinned</span>
              </div>
              <div className="login-chat-preview">
                <div className="login-chat-msg is-team">
                  <b>Ophanim Lead</b>
                  <p>Updated homepage hero and mobile breakpoints are ready for your sign-off.</p>
                </div>
                <div className="login-chat-msg is-client">
                  <b>You</b>
                  <p>Looks super crisp — approved v2 so we can move straight to handoff.</p>
                </div>
              </div>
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
            <ArrowLeft size={14} /> ophanimtechnologies.com
          </a>
        </div>

        <motion.div
          className="login-brand-copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="login-eyebrow-pill">
            <ShieldCheck size={13} /> Private Client Workspace
          </span>
          <h1>Everything moving on your project, in one calm place.</h1>
          <p>
            Review shared deliverables, track delivery stages, and message your
            Ophanim team without digging through email threads.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        >
          <LoginStagePreview />
        </motion.div>

        <div className="login-trust-strip">
          <span>
            <LockKeyhole size={13} /> Company-scoped access
          </span>
          <span>
            <CheckCircle2 size={13} /> Versioned approvals
          </span>
          <span>
            <MessageSquare size={13} /> Direct team channel
          </span>
        </div>
      </aside>

      <section className="login-form-stage">
        <motion.div
          className="auth-panel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="auth-mobile-brand">
            <Mark />
            <a
              className="login-back-link"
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
                  whileTap={{ scale: 0.99 }}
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
          </div>
          <footer className="auth-legal">
            © 2026 Ophanim Technologies <span>·</span> Encrypted client access
          </footer>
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
        <div className="login-brand-copy">
          <span className="login-eyebrow-pill">
            <ShieldCheck size={13} /> One quick security step
          </span>
          <h1>Make this workspace yours.</h1>
          <p>
            Choose a personal password before continuing to your shared
            projects.
          </p>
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
