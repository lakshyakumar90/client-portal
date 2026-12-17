import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { resetDemoState } from "./data/demo";
import { supabase } from "./lib/supabase";
import type { PortalMode } from "./lib/workspace";
import { Mark } from "./components/BrandLogo";
import { AuthScreen, PasswordSetup, clientCredentialError } from "./components/AuthScreens";
import { ClientWorkspace } from "./features/ClientWorkspace";

export default function App() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const signingOut = useRef(false);
  const demoEnabled = import.meta.env.DEV || import.meta.env.VITE_ENABLE_PORTAL_DEMO === "true";
  const previewDemo =
    demoEnabled &&
    new URLSearchParams(window.location.search).get("demo") === "1";
  const [mode, setMode] = useState<PortalMode | null>(() =>
    previewDemo || (demoEnabled && localStorage.getItem("ophanim-client-portal-mode") === "demo")
      ? "demo"
      : null,
  );
  const [session, setSession] = useState<Session | null>(null);
  const [recoverySession, setRecoverySession] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authChecked, setAuthChecked] = useState(
    () => !supabase || previewDemo,
  );

  useEffect(() => {
    if (!supabase || previewDemo) return;
    const authClient = supabase;
    let active = true;
    let timeoutId = 0;
    const sessionRequest = authClient.auth.getSession();
    const sessionTimeout = new Promise<never>((_, reject) => {
      timeoutId = window.setTimeout(
        () =>
          reject(
            new Error(
              "Your saved sign-in could not be verified. Please sign in again.",
            ),
          ),
        12_000,
      );
    });
    void Promise.race([sessionRequest, sessionTimeout])
      .then(({ data, error }) => {
        if (!active) return;
        const next =
          error || data.session?.user.app_metadata?.portal_role !== "client"
            ? null
            : data.session;
        setSession(next);
        setMode((current) =>
          current === "demo" ? "demo" : next ? "live" : null,
        );
        if (error || (data.session && !next)) {
          if (data.session) setAuthError(clientCredentialError);
          void authClient.auth.signOut({ scope: "local" });
        }
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setMode((current) => (current === "demo" ? "demo" : null));
        void authClient.auth.signOut({ scope: "local" });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (active) setAuthChecked(true);
      });
    const { data: listener } = authClient.auth.onAuthStateChange(
      (event, next) => {
        if (next && next.user.app_metadata?.portal_role !== "client") {
          setSession(null);
          setMode((current) => (current === "demo" ? "demo" : null));
          setAuthError(clientCredentialError);
          window.setTimeout(() => {
            void authClient.auth.signOut({ scope: "local" });
          }, 0);
          return;
        }
        setSession(next);
        if (event === "PASSWORD_RECOVERY") setRecoverySession(true);
        setMode((current) =>
          current === "demo" ? "demo" : next ? "live" : null,
        );
      },
    );
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [previewDemo]);

  // Keep unauthenticated URL synced to /sign-in without ever blocking AuthScreen mount
  useEffect(() => {
    if (authChecked && !session && mode !== "demo" && location.pathname !== "/sign-in") {
      navigate("/sign-in", { replace: true });
    }
  }, [authChecked, session, mode, location.pathname, navigate]);

  // `message` is typed unknown on purpose: a click handler that forwards its
  // MouseEvent must never end up stored as the auth error string, which
  // crashed AuthScreen's render and left a blank page after sign-out.
  const exit = async (message: unknown = "") => {
    if (signingOut.current) return;
    signingOut.current = true;
    const hadLiveSession = Boolean(supabase && session);
    try {
      localStorage.removeItem("ophanim-client-portal-mode");
      if (mode === "demo") resetDemoState();
      document.body.style.overflow = "";
      setAuthError(typeof message === "string" ? message : "");
      setMode(null);
      setSession(null);
      setRecoverySession(false);
      queryClient.clear();
      navigate("/sign-in", { replace: true });
      if (supabase && hadLiveSession) {
        await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      }
    } finally {
      signingOut.current = false;
    }
  };
  if (!authChecked)
    return (
      <div className="loading-page">
        <Mark variant="adaptive" />
        <span>Checking your sign-in…</span>
        <div className="loading-bar">
          <i />
        </div>
      </div>
    );
  if (recoverySession && mode === "live")
    return (
      <PasswordSetup recovery onComplete={() => setRecoverySession(false)} />
    );
  if (mode === "demo") {
    if (location.pathname === "/sign-in") return <Navigate to="/" replace />;
    return (
      <ClientWorkspace
        key="demo"
        mode="demo"
        session={null}
        onExit={() => void exit()}
      />
    );
  }
  if (session) {
    if (location.pathname === "/sign-in") return <Navigate to="/" replace />;
    return (
      <ClientWorkspace
        key={session.user.id}
        mode="live"
        session={session}
        onExit={() => void exit()}
      />
    );
  }

  return (
    <AuthScreen
      key="auth-screen"
      initialError={authError}
      onLive={(next) => {
        setAuthError("");
        setSession(next);
        setMode("live");
        navigate("/", { replace: true });
      }}
    />
  );
}
