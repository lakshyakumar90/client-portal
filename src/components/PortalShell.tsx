import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bell, CalendarDays, ChevronDown, FileCheck2, FileText, FolderKanban, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageCircle, Moon, RefreshCw, Settings2, ShieldCheck, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { usePortalTheme } from "../lib/theme";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard, color: "text-indigo-500 dark:text-indigo-400" },
  { label: "Projects", path: "/projects", icon: FolderKanban, color: "text-violet-500 dark:text-violet-400" },
  { label: "Deliverables", path: "/deliverables", icon: FileCheck2, color: "text-emerald-500 dark:text-emerald-400" },
  { label: "Timeline", path: "/timeline", icon: CalendarDays, color: "text-amber-500 dark:text-amber-400" },
  { label: "Reports", path: "/reports", icon: FileText, color: "text-teal-500 dark:text-teal-400" },
  { label: "Messages", path: "/messages", icon: MessageCircle, color: "text-sky-500 dark:text-sky-400" },
  { label: "Support", path: "/support", icon: LifeBuoy, color: "text-rose-500 dark:text-rose-400" },
];

export function AppShell({ mode, workspace, onSignOut, onRefresh, busy, children, notifications = [] }: {
  mode: PortalMode; workspace: PortalWorkspace; onSignOut: () => void;
  onRefresh: () => void; busy: boolean; children: React.ReactNode;
  notifications?: { id: string; title: string; link: string }[];
}) {
  const location = useLocation();
  const { resolvedTheme, setTheme } = usePortalTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const previousMobileOpen = useRef(false);
  const notificationButtonRef = useRef<HTMLButtonElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const company = workspace.clients.find((client) => client.id === workspace.selected_client_id);
  const current = navigation.find((item) => item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path));
  const CurrentIcon = current?.icon ?? Settings2;
  const pending = workspace.deliverables.filter((item) => item.status === "published");
  const initials = workspace.contact_name.split(" ").map((word) => word[0]).slice(0, 2).join("");

  useEffect(() => {
    if (!mobileOpen && previousMobileOpen.current) menuRef.current?.focus();
    previousMobileOpen.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!notificationsOpen && !menuOpen) return;
    const region = notificationsOpen ? notificationRef.current : profileRef.current;
    region?.querySelector<HTMLElement>(".notification-popover button, .profile-menu button")?.focus();
    function outside(event: PointerEvent) {
      if (!notificationRef.current?.contains(event.target as Node)) setNotificationsOpen(false);
      if (!profileRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNotificationsOpen(false); setMenuOpen(false);
        (notificationsOpen ? notificationButtonRef : profileButtonRef).current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [notificationsOpen, menuOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const controls = sidebarRef.current?.querySelectorAll<HTMLElement>('a[href], button');
    controls?.[0]?.focus();
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
      if (event.key !== "Tab" || !controls?.length) return;
      const first = controls[0]; const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", keyboard);
    return () => { document.removeEventListener("keydown", keyboard); document.body.style.overflow = previousOverflow; };
  }, [mobileOpen]);

  return (
    <div className={`app-shell workspace-shell${mode === "demo" ? " is-demo" : ""}`}>
      <a href="#portal-content" className="workspace-skip">Skip to content</a>
      <aside id="portal-navigation" ref={sidebarRef} role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined} aria-label="Workspace navigation" className={`sidebar workspace-sidebar${mobileOpen ? " sidebar-open" : ""}`}>
        <div className="workspace-brand">
          <Link to="/" aria-label="Ophanim home" onClick={() => setMobileOpen(false)}><img src="/loggggooooo-nobg.svg" alt="Ophanim" /></Link>
          <button className="icon-button workspace-close-nav" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-company"><span>{company?.name.slice(0, 1) ?? "O"}</span><div><b>{company?.name ?? "Your company"}</b><small>Client workspace</small></div><ShieldCheck size={14} /></div>
        <div className="sidebar-label">Workspace</div>
        <nav aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon, color }) => {
            const active = path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
            return (
              <Link
                key={path}
                to={path}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={`nav-item${active ? " nav-active" : ""}`}
              >
                {active && (
                  <motion.span
                    layoutId="portalNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="workspace-nav-pill"
                    aria-hidden="true"
                  />
                )}
                <Icon size={17} className={active ? "text-[var(--blue)]" : color} />
                <span>{label}</span>
                {label === "Deliverables" && pending.length > 0 && (
                  <span className="workspace-nav-count">{pending.length}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="workspace-sidebar-bottom">
          <Link
            className={`nav-item${location.pathname === "/account" ? " nav-active" : ""}`}
            to="/account"
            onClick={() => setMobileOpen(false)}
          >
            {location.pathname === "/account" && (
              <motion.span
                layoutId="portalNavPill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="workspace-nav-pill"
                aria-hidden="true"
              />
            )}
            <Settings2 size={17} />
            <span>Settings &amp; account</span>
          </Link>
          <Link className="workspace-team-link" to="/messages" onClick={() => setMobileOpen(false)}><MessageCircle size={17} /><span>Talk to your team</span><ArrowUpRight size={14} /></Link>
          <div className="workspace-sidebar-person"><span className="avatar">{initials}</span><div><b>{workspace.contact_name}</b><small>{workspace.contact_email}</small></div><button className="icon-button" title="Sign out" aria-label="Sign out" onClick={onSignOut}><LogOut size={16} /></button></div>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" tabIndex={-1} onClick={() => setMobileOpen(false)} />}
      <header className="topbar workspace-topbar" inert={mobileOpen}>
        <button ref={menuRef} className="mobile-menu icon-button" aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls="portal-navigation" onClick={() => setMobileOpen((value) => !value)}><Menu size={19} /></button>
        <div className="workspace-breadcrumb"><CurrentIcon size={16} /><span>{current?.label ?? "Account"}</span><span aria-hidden="true">/</span>{workspace.clients.length > 1 ? <select aria-label="Select company" value={workspace.selected_client_id} onChange={(event) => navigate(`/switch/${event.target.value}`)}>{workspace.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select> : <span className="workspace-company-name">{company?.name}</span>}</div>
        <div className="topbar-spacer" />
        <button className={`icon-button refresh-button${busy ? " is-spinning" : ""}`} aria-label="Refresh workspace" disabled={busy} onClick={onRefresh} title="Refresh workspace"><RefreshCw size={16} /></button>
        <button className="icon-button" aria-label={resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>{resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />}</button>
        <div className="notification-wrap" ref={notificationRef}>
          <button ref={notificationButtonRef} className="icon-button notification-button" aria-label={`Notifications${pending.length ? `, ${pending.length} need review` : ""}`} aria-controls="portal-notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((value) => !value); setMenuOpen(false); }}><Bell size={17} />{(pending.length > 0 || notifications.length > 0) && <i />}</button>
          {notificationsOpen && (
            <motion.div
              id="portal-notifications"
              className="notification-popover"
              role="region"
              aria-label="Notifications"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <b>{pending.length ? "Waiting for your review" : notifications.length ? "Workspace updates" : "You’re all caught up"}</b>
              {pending.length ? pending.slice(0, 5).map((item) => <button key={item.id} onClick={() => { setNotificationsOpen(false); navigate(`/deliverables/${item.id}`); }}><FileCheck2 size={16} /><span><strong>{item.title}</strong><small>{item.project_name}</small></span></button>) : notifications.length === 0 && <p>New shared work will appear here.</p>}
              {notifications.map(update => <button key={update.id} onClick={() => { setNotificationsOpen(false); navigate(update.link); }}><Bell size={16} /><strong>{update.title}</strong></button>)}
            </motion.div>
          )}
        </div>
        <div className="profile-wrap" ref={profileRef}>
          <button ref={profileButtonRef} className="profile-button workspace-profile" aria-label="Open account menu" aria-controls="portal-account-menu" aria-expanded={menuOpen} onClick={() => { setMenuOpen((value) => !value); setNotificationsOpen(false); }}><span className="avatar">{initials}</span><ChevronDown size={13} /></button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="portal-account-menu"
                className="profile-menu"
                role="region"
                aria-label="Account menu"
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="menu-person"><b>{workspace.contact_name}</b><span>{workspace.contact_email}</span></div>
                <button onClick={() => { navigate("/account"); setMenuOpen(false); }}><Settings2 size={15} />Account settings</button>
                <button onClick={onSignOut}><LogOut size={15} />Sign out</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
      {mode === "demo" && <div className="demo-banner workspace-demo" inert={mobileOpen}><span className="workspace-demo-dot" /><span>Sample workspace. Changes stay in this browser.</span><button onClick={onSignOut}>Exit demo <ArrowUpRight size={12} /></button></div>}
      <main id="portal-content" tabIndex={-1} inert={mobileOpen} className="main-content workspace-content">
        <div className="content-wrap">
          <AnimatePresence mode="wait">
            <motion.div
              className="workspace-page"
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation" inert={mobileOpen}>{navigation.filter((item) => ["/", "/projects", "/deliverables", "/messages"].includes(item.path)).map(({label,path,icon:Icon}) => <Link key={path} to={path} aria-current={(path === "/" ? location.pathname === "/" : location.pathname.startsWith(path)) ? "page" : undefined} className={(path === "/" ? location.pathname === "/" : location.pathname.startsWith(path)) ? "mobile-nav-active" : ""}><Icon size={19} /><span>{label === "Overview" ? "Home" : label === "Deliverables" ? "Review" : label}</span></Link>)}<button aria-label="Open all navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /><span>More</span></button></nav>
    </div>
  );
}
