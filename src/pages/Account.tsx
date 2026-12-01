import { LockKeyhole, LogOut, RefreshCw } from "lucide-react";
import { useState } from "react";
import type React from "react";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { supabase } from "../lib/supabase";
import { Status, PageHeading } from "../components/PortalUi";
import { PasswordInput } from "../components/AuthScreens";
import { usePortalTheme, type PortalTheme } from "../lib/theme";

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
        title="Account settings"
        description="Your access and client workspace details."
      />
      <div className="account-layout">
        <section className="account-section account-appearance">
          <div><h2>Appearance</h2><p>Choose how your workspace looks on this device.</p></div>
          <label><span className="sr-only">Workspace appearance</span><select aria-label="Workspace appearance" value={theme} onChange={(event) => setTheme(event.target.value as PortalTheme)}><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
        </section>
        <section className="account-card">
          <div className="account-avatar avatar">
            {workspace.contact_name
              .split(" ")
              .map((word) => word[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div>
            <small>CLIENT CONTACT</small>
            <h2>{workspace.contact_name}</h2>
            <p>{workspace.contact_email}</p>
          </div>
          <Status tone="green">Active access</Status>
        </section>
        <section className="account-section">
          <h2>Company access</h2>
          <p>
            You can see project information for companies linked to your
            account.
          </p>
          {workspace.clients.map((client) => (
            <div className="account-company" key={client.id}>
              <span className="company-avatar">{client.name[0]}</span>
              <b>{client.name}</b>
              <Status tone="blue">Authorized</Status>
            </div>
          ))}
        </section>
        <section className="account-section account-security">
          <span className="side-icon side-icon-green">
            <LockKeyhole size={17} />
          </span>
          <div>
            <h2>Password and security</h2>
            <p>
              {mode === "demo"
                ? "Demo preview does not use a real account password."
                : "Choose a new password for your client workspace."}
            </p>
          </div>
          {mode === "live" && (
            <button className="button button-outline" onClick={onRefresh}>
              Refresh access <RefreshCw size={14} />
            </button>
          )}
        </section>
        {mode === "live" && (
          <form
            className="account-section auth-form account-password-form"
            onSubmit={(event) => void changePassword(event)}
          >
            <PasswordInput
              label="New password"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              required
            />
            <PasswordInput
              label="Confirm new password"
              autoComplete="new-password"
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
        <button
          className="button button-outline account-signout"
          onClick={onSignOut}
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </>
  );
}
