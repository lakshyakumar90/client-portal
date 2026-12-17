import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bell, CalendarDays, ChevronDown, FileCheck2, FileText, FolderKanban, LayoutDashboard, LifeBuoy, LogOut, Menu, MessageCircle, Moon, Receipt, RefreshCw, Settings2, ShieldCheck, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { PortalMode } from "../lib/workspace";
import type { PortalWorkspace } from "../types";
import { usePortalTheme } from "../lib/theme";
import { Mark } from "./BrandLogo";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Projects", path: "/projects", icon: FolderKanban },
  { label: "Deliverables", path: "/deliverables", icon: FileCheck2 },
  { label: "Timeline", path: "/timeline", icon: CalendarDays },
  { label: "Reports", path: "/reports", icon: FileText },
  { label: "Invoices", path: "/invoices", icon: Receipt },
  { label: "Messages", path: "/messages", icon: MessageCircle },
  { label: "Support", path: "/support", icon: LifeBuoy },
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
  const [seenIds, setSeenIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("ophanim-portal-seen-notifs") ?? "[]") as string[]; } catch { return []; }
  });
  const markSeen = (ids: string[]) => {
    setSeenIds((prev) => {
      const next = [...new Set([...prev, ...ids])];
      try { localStorage.setItem("ophanim-portal-seen-notifs", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };
  const pending = workspace.deliverables.filter((item) => item.status === "published");
  const recentReports = workspace.reports.slice(0, 3);
  const activeSupport = workspace.support_tickets.filter((t) => t.status === "waiting_on_client" || t.status === "open").slice(0, 2);
  const allNotifIds = [
    ...pending.slice(0, 4).map((i) => `del-${i.id}`),
    ...recentReports.map((r) => `rep-${r.id}`),
    ...activeSupport.map((t) => `sup-${t.id}`),
    ...notifications.map((n) => n.id),
  ];
  const unreadNotifCount = allNotifIds.filter((id) => !seenIds.includes(id)).length;
  const totalNotifCount = allNotifIds.length;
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
          <Link to="/" aria-label="Ophanim home" onClick={() => setMobileOpen(false)}><Mark variant="adaptive" /></Link>
          <button className="icon-button workspace-close-nav" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-company"><span>{company?.name.slice(0, 1) ?? "O"}</span><div><b>{company?.name ?? "Your company"}</b><small>Client workspace</small></div><ShieldCheck size={14} /></div>
        <div className="sidebar-label">Workspace</div>
        <nav aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => {
            const active = path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
            return (
              <Link key={path} to={path} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)} className={`nav-item${active ? " nav-active" : ""}`}>
                {active && <motion.span layoutId="portalNavPill" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="workspace-nav-pill" aria-hidden="true" />}
                <Icon size={17} /><span>{label}</span>{label === "Deliverables" && pending.length > 0 && <span className="workspace-nav-count">{pending.length}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="workspace-sidebar-bottom">
          <Link className={`nav-item${location.pathname === "/account" ? " nav-active" : ""}`} to="/account" onClick={() => setMobileOpen(false)}>
            {location.pathname === "/account" && <motion.span layoutId="portalNavPill" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="workspace-nav-pill" aria-hidden="true" />}
            <Settings2 size={17} /><span>Settings &amp; account</span>
          </Link>
          <Link className="workspace-team-link" to="/messages" onClick={() => setMobileOpen(false)}><MessageCircle size={17} /><span>Talk to your team</span><ArrowUpRight size={14} /></Link>
          <div className="workspace-sidebar-person"><span className="avatar">{initials}</span><div><b>{workspace.contact_name}</b><small>{workspace.contact_email}</small></div><button className="icon-button" title="Sign out" aria-label="Sign out" onClick={() => onSignOut()}><LogOut size={16} /></button></div>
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
          <button ref={notificationButtonRef} className="icon-button notification-button" aria-label={`Notifications${totalNotifCount ? `, ${totalNotifCount} updates` : ""}`} aria-controls="portal-notifications" aria-expanded={notificationsOpen} onClick={() => { setNotificationsOpen((value) => !value); setMenuOpen(false); }}>
            <Bell size={17} />
            {unreadNotifCount > 0 && <span className="notification-badge" aria-hidden="true">{unreadNotifCount > 9 ? "9+" : unreadNotifCount}</span>}
          </button>
          {notificationsOpen && (
            <motion.div id="portal-notifications" className="notification-popover" role="region" aria-label="Notifications" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 5px 10px" }}><b style={{ padding: 0 }}>{totalNotifCount ? `Notifications (${unreadNotifCount} unread)` : "You’re all caught up"}</b>{unreadNotifCount > 0 && <button type="button" style={{ width: "auto", border: 0, padding: "2px 6px", fontSize: "11px", fontWeight: 600, color: "var(--accent)" }} onClick={() => markSeen(allNotifIds)}>Mark all read</button>}</div>
              {pending.slice(0, 4).map((item) => (
                <button key={`del-${item.id}`} onClick={() => { markSeen([`del-${item.id}`]); setNotificationsOpen(false); navigate(`/deliverables/${item.id}`); }}>
                  <FileCheck2 size={16} />
                  <span><strong>{item.title}</strong><small>Deliverable ready for review · {item.project_name}</small></span>
                </button>
              ))}
              {recentReports.map((rep) => (
                <button key={`rep-${rep.id}`} onClick={() => { markSeen([`rep-${rep.id}`]); setNotificationsOpen(false); navigate("/reports"); }}>
                  <FileText size={16} />
                  <span><strong>{rep.title}</strong><small>Published report{rep.attachments.length ? ` · ${rep.attachments.length} file` : ""}</small></span>
                </button>
              ))}
              {activeSupport.map((ticket) => (
                <button key={`sup-${ticket.id}`} onClick={() => { markSeen([`sup-${ticket.id}`]); setNotificationsOpen(false); navigate("/support"); }}>
                  <LifeBuoy size={16} />
                  <span><strong>{ticket.subject}</strong><small>Support · {ticket.status.replaceAll("_", " ")}</small></span>
                </button>
              ))}
              {notifications.map((update) => (
                <button key={update.id} onClick={() => { setNotificationsOpen(false); navigate(update.link); }}>
                  <Bell size={16} />
                  <span><strong>{update.title}</strong><small>Workspace update</small></span>
                </button>
              ))}
              {totalNotifCount === 0 && <p>New deliverables, reports, and team updates will appear here.</p>}
            </motion.div>
          )}
        </div>
        <div className="profile-wrap" ref={profileRef}>
          <button ref={profileButtonRef} className="profile-button workspace-profile" aria-label="Open account menu" aria-controls="portal-account-menu" aria-expanded={menuOpen} onClick={() => { setMenuOpen((value) => !value); setNotificationsOpen(false); }}><span className="avatar">{initials}</span><ChevronDown size={13} /></button>
          <AnimatePresence>
            {menuOpen && <motion.div id="portal-account-menu" className="profile-menu" role="region" aria-label="Account menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}><div className="menu-person"><b>{workspace.contact_name}</b><span>{workspace.contact_email}</span></div><button onClick={() => { navigate("/account"); setMenuOpen(false); }}><Settings2 size={15} />Account settings</button><button onClick={() => onSignOut()}><LogOut size={15} />Sign out</button></motion.div>}
          </AnimatePresence>
        </div>
      </header>
      {mode === "demo" && <div className="demo-banner workspace-demo" inert={mobileOpen}><span className="workspace-demo-dot" /><span>Sample workspace. Changes stay in this browser.</span><button onClick={() => onSignOut()}>Exit demo <ArrowUpRight size={12} /></button></div>}
      <main id="portal-content" tabIndex={-1} inert={mobileOpen} className="main-content workspace-content"><div className="content-wrap"><AnimatePresence mode="wait"><motion.div className="workspace-page" key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div></AnimatePresence></div></main>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation" inert={mobileOpen}>{navigation.filter((item) => ["/", "/projects", "/deliverables", "/messages"].includes(item.path)).map(({label,path,icon:Icon}) => <Link key={path} to={path} aria-current={(path === "/" ? location.pathname === "/" : location.pathname.startsWith(path)) ? "page" : undefined} className={(path === "/" ? location.pathname === "/" : location.pathname.startsWith(path)) ? "mobile-nav-active" : ""}><Icon size={19} /><span>{label === "Overview" ? "Home" : label === "Deliverables" ? "Review" : label}</span></Link>)}<button aria-label="Open all navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /><span>More</span></button></nav>
    </div>
  );
}
