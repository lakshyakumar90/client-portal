import { ArrowRight, ArrowUpRight, CheckCircle2, CircleHelp, Eye, EyeOff, LayoutDashboard, LockKeyhole, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { Mark } from "./BrandLogo";

export const clientCredentialError = "Email or password is incorrect. Use the credentials provided for your client portal account.";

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

export function AuthScreen({
  onDemo,
  onLive,
  initialError = "",
}: {
  onDemo: () => void;
  onLive: (session: Session) => void;
  initialError?: string;
}) {
  const [email, setEmail] = useState(() => localStorage.getItem("portal-remembered-email") ?? "");
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(localStorage.getItem("portal-remembered-email")));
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
    if (rememberEmail) localStorage.setItem("portal-remembered-email", email.trim());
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
        <Mark />
        <h1>Your projects with Ophanim</h1>
        <p>Review deliverables, follow milestones, and contact your project team in one private workspace.</p>
        <details><summary>What can I do here?</summary><p>Open a shared milestone, review the latest deliverable version, and approve it or request changes.</p></details>
        <a href="https://ophanimtechnologies.com">← Back to Ophanim Technologies</a>
      </aside>
      <section className="auth-panel">
        <div className="auth-mobile-brand">
          <Mark />
        </div>
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <h2>{showRecovery ? "Reset your password" : "Welcome back"}</h2>
            <p>
              {showRecovery
                ? "We’ll send a secure reset link to your work email."
                : "Access your projects, deliverables, and team updates."}
            </p>
          </div>
          {showRecovery && recoverySent ? (
            <div className="inline-success">
              <CheckCircle2 size={19} />
              <div>
                <strong>Check your inbox</strong>
                <span>
                  If an account exists for {email}, a reset link is on its way.
                </span>
              </div>
            </div>
          ) : (
            <form
              onSubmit={showRecovery ? sendRecovery : signIn}
              className="auth-form"
            >
              <label>
                Email address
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
                  <span>
                    <LockKeyhole size={13} /> Private to your company
                  </span>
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
              {!showRecovery && <label className="auth-remember"><input type="checkbox" checked={rememberEmail} onChange={event => setRememberEmail(event.target.checked)} /> Remember email</label>}
              <button
                className="button button-primary button-wide"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Please wait…"
                  : showRecovery
                    ? "Send reset link"
                    : "Sign in"}{" "}
                <ArrowRight size={16} />
              </button>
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
          {!showRecovery && (import.meta.env.DEV || import.meta.env.VITE_ENABLE_PORTAL_DEMO === "true") && (
            <div className="demo-divider">
              <span>Or explore the portal</span>
            </div>
          )}
          {!showRecovery && (import.meta.env.DEV || import.meta.env.VITE_ENABLE_PORTAL_DEMO === "true") && (
            <button
              className="button button-demo button-wide"
              type="button"
              onClick={onDemo}
            >
              <LayoutDashboard size={16} /> Open interactive demo{" "}
              <ArrowUpRight size={15} />
            </button>
          )}
          <p className="auth-help">
            <CircleHelp size={14} /> Need access? Contact your Ophanim account lead.
          </p>
        </div>
        <footer className="auth-legal">
          © 2026 Ophanim Technologies <span>·</span> Secure client access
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
    <main className="auth-page">
      <div className="auth-art auth-art-compact">
        <div className="auth-art-top">
          <Mark />
          <span>
            OPHANIM <b>STUDIO</b>
          </span>
        </div>
        <div className="auth-art-copy">
          <span className="art-label">
            <ShieldCheck size={14} /> One quick security step
          </span>
          <h1>
            Make this
            <br />
            workspace <em>yours.</em>
          </h1>
          <p>Choose a personal password before continuing to your project.</p>
        </div>
      </div>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-heading">
            <p className="eyebrow">ACCOUNT SETUP</p>
            <h2>Create your password</h2>
            <p>Choose at least 8 characters that you haven’t used elsewhere.</p>
          </div>
          <form onSubmit={update} className="auth-form">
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
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-primary button-wide"
              disabled={busy}
            >
              {busy ? "Saving…" : "Save password"} <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
