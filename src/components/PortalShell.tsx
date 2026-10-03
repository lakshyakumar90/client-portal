import { ArrowUpRight, Bell, CalendarDays, Check, ChevronDown, FileCheck2, FileText, FolderKanban, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageCircle, RefreshCw, Settings2, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";

export function AppShell({
  mode,
  workspace,
  onSignOut,
  onRefresh,
  busy,
  children,
}: {
  mode: PortalMode;
  workspace: PortalWorkspace;
  onSignOut: () => void;
  onRefresh: () => void;
  busy: boolean;
  children: React.ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!notificationsOpen && !menuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!notificationRef.current?.contains(target))
        setNotificationsOpen(false);
      if (!profileRef.current?.contains(target)) setMenuOpen(false);
    };
    const closeEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEscape);
    };
  }, [notificationsOpen, menuOpen]);
  const pageName = location.pathname.split("/")[1] || "overview";
  const nav = [
    { label: "Overview", path: "/", icon: LayoutDashboard },
    { label: "Projects", path: "/projects", icon: FolderKanban },
    { label: "Deliverables", path: "/deliverables", icon: FileCheck2 },
    { label: "Timeline", path: "/timeline", icon: CalendarDays },
    { label: "Reports", path: "/reports", icon: FileText },
    { label: "Messages", path: "/messages", icon: MessageCircle },
    { label: "Support", path: "/support", icon: LifeBuoy },
  ];
  const pendingDeliverables = workspace.deliverables.filter(
    (item) => item.status === "published",
  );
  return (
    <div className="app-shell min-h-screen">
      <header className="topbar fixed inset-x-0 top-0 z-20 flex h-[74px] items-center gap-4 border-b border-[#e4eaeb] bg-[rgba(251,252,250,0.94)] px-[30px] backdrop-blur-[14px]">
        <button
          className="mobile-menu icon-button"
          aria-label="Open navigation"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <Menu size={19} />
        </button>
        <Link className="wordmark flex min-h-11 min-w-[226px] items-center gap-[11px] max-[1100px]:min-w-[180px] max-[700px]:min-w-0 max-[700px]:gap-[9px]" to="/" aria-label="Ophanim home">
          <img className="crm-logo" src="/loggggooooo-nobg.svg" alt="Ophanim" />
        </Link>
        <div className="topbar-spacer" />
        {mode === "demo" ? (
          <span className="demo-tag">
            <span /> Demo preview
          </span>
        ) : (
          <span className="secure-tag">
            <ShieldCheck size={14} /> Secure workspace
          </span>
        )}
        <button
          className={`icon-button refresh-button${busy ? " is-spinning" : ""}`}
          aria-label="Refresh workspace"
          onClick={onRefresh}
          title="Refresh workspace"
        >
          <RefreshCw size={17} />
        </button>
        <div className="notification-wrap" ref={notificationRef}>
          <button
            className="icon-button notification-button"
            aria-label={`Notifications${pendingDeliverables.length ? `, ${pendingDeliverables.length} need review` : ""}`}
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((value) => !value)}
          >
            <Bell size={17} />
            {pendingDeliverables.length > 0 && <i />}
          </button>
          {notificationsOpen && (
            <div
              className="notification-popover"
              role="region"
              aria-label="Notifications"
            >
              <b>
                {pendingDeliverables.length
                  ? "Waiting for your review"
                  : "You’re all caught up"}
              </b>
              {pendingDeliverables.length ? (
                pendingDeliverables.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setNotificationsOpen(false);
                      navigate(`/deliverables/${item.id}`);
                    }}
                  >
                    <FileCheck2 size={15} />
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.project_name}</small>
                    </span>
                  </button>
                ))
              ) : (
                <p>New shared work will appear here.</p>
              )}
            </div>
          )}
        </div>
        <div className="profile-wrap" ref={profileRef}>
          <button
            className="profile-button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Open account menu"
          >
            <span className="avatar">
              {workspace.contact_name
                .split(" ")
                .map((word) => word[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span className="profile-meta">
              <b>{workspace.contact_name}</b>
              <small>
                {
                  workspace.clients.find(
                    (c) => c.id === workspace.selected_client_id,
                  )?.name
                }
              </small>
            </span>
            <ChevronDown size={15} />
          </button>
          {menuOpen && (
            <div className="profile-menu">
              <div className="menu-person">
                <b>{workspace.contact_name}</b>
                <span>{workspace.contact_email}</span>
              </div>
              <button
                className="mobile-refresh-action"
                onClick={() => {
                  onRefresh();
                  setMenuOpen(false);
                }}
              >
                <RefreshCw size={15} /> Refresh workspace
              </button>
              <button
                onClick={() => {
                  navigate("/account");
                  setMenuOpen(false);
                }}
              >
                <Settings2 size={15} /> Account settings
              </button>
              <button onClick={onSignOut}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      {mode === "demo" && (
        <div className="demo-banner">
          <Sparkles size={14} />
          <span>
            You’re exploring a sample workspace. Changes stay in this browser.
          </span>
          <button
            onClick={() => {
              onSignOut();
            }}
          >
            Exit demo
          </button>
        </div>
      )}
      <aside className={`sidebar${mobileOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {nav.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={`nav-item${(path === "/" ? pageName === "overview" : location.pathname.startsWith(path)) ? " nav-active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "Deliverables" &&
                workspace.deliverables.some(
                  (d) => d.status === "published",
                ) && <i className="nav-indicator" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-separator" />
        <button
          className="nav-item nav-secondary"
          onClick={() => navigate("/account")}
        >
          <Settings2 size={18} />
          <span>Account</span>
        </button>
        <div className="sidebar-help">
          <div className="help-icon">
            <LifeBuoy size={17} />
          </div>
          <b>Need a hand?</b>
          <p>Your project team is here to help.</p>
          <Link to="/support">
            Contact your team <ArrowUpRight size={13} />
          </Link>
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <main className="main-content">
        <div className="content-wrap">
          {workspace.clients.length > 1 && (
            <div className="company-switch-wrap">
              <button
                className="company-switch"
                onClick={() => setSwitchOpen((v) => !v)}
              >
                <span className="company-avatar">
                  {workspace.clients
                    .find((c) => c.id === workspace.selected_client_id)
                    ?.name.slice(0, 1)}
                </span>
                <span>
                  <small>VIEWING COMPANY</small>
                  <b>
                    {
                      workspace.clients.find(
                        (c) => c.id === workspace.selected_client_id,
                      )?.name
                    }
                  </b>
                </span>
                <ChevronDown size={15} />
              </button>
              {switchOpen && (
                <div className="company-popover">
                  {workspace.clients.map((client) => (
                    <button
                      key={client.id}
                      onClick={() => {
                        setSwitchOpen(false);
                        navigate(`/switch/${client.id}`);
                      }}
                    >
                      {client.name}
                      {client.id === workspace.selected_client_id && (
                        <Check size={14} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {children}
        </div>
      </main>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {nav.map(({ label, path, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={
              (
                path === "/"
                  ? pageName === "overview"
                  : location.pathname.startsWith(path)
              )
                ? "mobile-nav-active"
                : ""
            }
          >
            <Icon size={19} />
            <span>
              {label === "Overview"
                ? "Home"
                : label === "Deliverables"
                  ? "Work"
                  : label === "Messages"
                    ? "Chat"
                    : label}
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}


