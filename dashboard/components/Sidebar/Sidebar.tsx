"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseClientData } from "@/lib/supabase/client";
import { MAIN_NAV, SETTINGS_ITEM, SIGN_OUT_ICON, type NavItem } from "./navItems";
import "./custom.css";

function isActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      aria-label={item.label}
      className="sidebar-link"
    >
      <span className="sidebar-icon">{item.icon}</span>
      <span className="sidebar-label">{item.label}</span>
    </Link>
  );
}

function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await supabaseClientData().auth.signOut();
    router.push("/login");
  }

  return (
    <button type="button" onClick={handleSignOut} aria-label="Sign out" className="sidebar-button">
      <span className="sidebar-icon">{SIGN_OUT_ICON}</span>
      <span className="sidebar-label">Sign out</span>
    </button>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="sidebar-shell relative z-1100 h-screen shrink-0">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-icon">
            <div className="sidebar-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round">
                <circle cx="11" cy="11" r="6" />
                <path d="M20 20l-4.5-4.5" />
              </svg>
            </div>
          </div>
          <span className="sidebar-label sidebar-brand-name">Scoutly</span>
        </div>

        <nav className="sidebar-nav">
          {MAIN_NAV.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink item={SETTINGS_ITEM} active={isActive(pathname, SETTINGS_ITEM.href)} />
          <SignOutButton />
        </div>
      </aside>
    </div>
  );
}
