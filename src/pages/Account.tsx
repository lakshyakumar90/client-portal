import { LockKeyhole, LogOut, Monitor, Moon, RefreshCw, ShieldCheck, Sun } from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { Status, PageHeading } from "../components/PortalUi";
import { PasswordInput } from "../components/AuthScreens";
import { usePortalTheme, type PortalTheme } from "../lib/theme";

const THEME_OPTIONS: { value: PortalTheme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function AccountPage({
  workspace,
  mode,
  onSignOut,
  onRefresh,
}: {
  workspace: PortalWorkspace;
  mode: PortalMode;
  onSignOut: () => void;
  onRefresh: () => void;
}) {
  const { theme, setTheme } = usePortalTheme();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSaved(false);
    if (password.length < 8 || password !== confirm) {
      setPasswordError(
        password.length < 8
          ? "Use at least 8 characters."
          : "The passwords do not match.",
      );
      return;
    }
    if (!supabase) {
      setPasswordError("Password changes are unavailable in this preview.");
      return;
    }
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSavingPassword(false);
    if (error) setPasswordError(error.message);
    else {
      setPassword("");
      setConfirm("");
      setPasswordSaved(true);
    }
  }

  return (
    <>
      <PageHeading
        title="Settings & account"
        description="Manage your appearance, company access, and workspace security."
      />
      <div className="settings-grid">
        <div className="settings-col">
          <section className="account-card settings-profile-card">
            <div className="account-avatar avatar">
              {workspace.contact_name
                .split(" ")
                .map((word) => word[0])
                .slice(0, 2)
                .join("")}
            </div>
            <div className="settings-profile-copy">
              <small>CLIENT CONTACT</small>
              <h2>{workspace.contact_name}</h2>
              <p>{workspace.contact_email}</p>
            </div>
            <Status tone="green">Active access</Status>
          </section>

          <section className="account-section settings-appearance-card">
            <div className="settings-card-head">
              <div>
                <h2>Appearance</h2>
                <p>Choose how your client workspace looks on this device.</p>
              </div>
              <label className="sr-only">
                Workspace appearance
                <select
                  aria-label="Workspace appearance"
                  value={theme}
                  onChange={(event) => setTheme(event.target.value as PortalTheme)}
                >
                  <option value="system">Use device setting</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </label>
            </div>
            <div className="settings-theme-picker" role="group" aria-label="Theme preference">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    className={`settings-theme-btn${active ? " is-active" : ""}`}
                    onClick={() => setTheme(value)}
                  >
                    <Icon size={15} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="account-section">
            <div className="settings-card-head">
              <div>
                <h2>Company access</h2>
                <p>Workspaces linked to your client account.</p>
              </div>
              <span className="hairline-icon">
                <ShieldCheck size={16} />
              </span>
            </div>
            <div className="settings-company-list">
              {workspace.clients.map((client) => (
                <div className="account-company" key={client.id}>
                  <span className="company-avatar">{client.name[0]}</span>
                  <b>{client.name}</b>
                  <Status tone="blue">Authorized</Status>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="settings-col">
          <section className="account-section settings-security-card">
            <div className="settings-card-head">
              <div className="settings-security-title">
                <span className="hairline-icon">
                  <LockKeyhole size={16} />
                </span>
                <div>
                  <h2>Password &amp; security</h2>
                  <p>
                    {mode === "demo"
                      ? "Demo preview does not use a real account password."
                      : "Update your password or refresh your session."}
                  </p>
                </div>
              </div>
              {mode === "live" && (
                <button className="button button-outline" type="button" onClick={onRefresh}>
                  <RefreshCw size={14} /> Refresh
                </button>
              )}
            </div>

            {mode === "live" && (
              <form
                className="auth-form settings-password-form"
                onSubmit={(event) => void changePassword(event)}
              >
                <PasswordInput
                  label="New password"
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={setPassword}
                  required
                />
                <PasswordInput
                  label="Confirm password"
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  value={confirm}
                  onChange={setConfirm}
                  required
                />
                {passwordError && (
                  <p className="form-error" role="alert">
                    {passwordError}
                  </p>
                )}
                {passwordSaved && (
                  <p className="inline-success" role="status">
                    Password updated successfully.
                  </p>
                )}
                <button className="button button-primary" disabled={savingPassword}>
                  {savingPassword ? "Saving…" : "Update password"}
                </button>
              </form>
            )}

            <div className="settings-signout-row">
              <div>
                <b>Sign out of this device</b>
                <p>Clears your active client session immediately.</p>
              </div>
              <button
                className="button button-outline"
                type="button"
                onClick={() => onSignOut()}
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
