"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const iconProps = {
  viewBox: "0 0 24 24",
  className: "h-4 w-4",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const MAIN_NAV: NavItem[] = [
  {
    label: "Workspace",
    href: "/",
    icon: (
      <svg {...iconProps}>
        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
        <path d="M9 4v14M15 6v14" />
      </svg>
    ),
  },
  {
    label: "Leads",
    href: "/leads",
    icon: (
      <svg {...iconProps}>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </svg>
    ),
  },
  {
    label: "Follow-ups",
    href: "/follow-ups",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M8 2v4M16 2v4M3 10h18" />
      </svg>
    ),
  },
  {
    label: "Overview",
    href: "/overview",
    icon: (
      <svg {...iconProps}>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </svg>
    ),
  },
  {
    label: "Profile",
    href: "/profile",
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
      </svg>
    ),
  },
];

const SETTINGS_ITEM: NavItem = {
  label: "Settings",
  href: "/settings",
  icon: (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  ),
};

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
      className={`flex w-full items-center rounded-xl py-2.5 text-xs font-medium transition-colors duration-500 ${
        active
          ? "bg-[#D5E9E5] text-[#111]"
          : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
      }`}
    >
      {/* Fixed-width icon column: the icon never moves on hover */}
      <span className="flex w-10 shrink-0 items-center justify-center">{item.icon}</span>
      <span className="max-w-0 overflow-hidden whitespace-nowrap pr-3 opacity-0 transition-all duration-500 ease-in-out group-hover:max-w-[100px] group-hover:opacity-100">
        {item.label}
      </span>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
   
    <div className="relative z-[1100] h-screen w-14 shrink-0">
      <aside className="group absolute inset-y-0 left-0 flex w-14 flex-col overflow-hidden border-r border-neutral-200 bg-white px-2 py-4 transition-[width,box-shadow] duration-500 ease-in-out hover:w-[140px] hover:shadow-lg">
        {/* Brand */}
        <div className="flex items-center pb-6">
          <div className="flex w-10 shrink-0 items-center justify-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1F7A72]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round">
                <circle cx="11" cy="11" r="6" />
                <path d="M20 20l-4.5-4.5" />
              </svg>
            </div>
          </div>
          <span className="max-w-0 overflow-hidden whitespace-nowrap pr-3 text-xs font-semibold tracking-tight text-neutral-900 opacity-0 transition-all duration-500 ease-in-out group-hover:max-w-[100px] group-hover:opacity-100">
            Scoutly
          </span>
        </div>

        {/* Main navigation */}
        <nav className="flex w-full flex-1 flex-col gap-1">
          {MAIN_NAV.map((item) => (
            <div key={item.href} className="w-full">
              <NavLink item={item} active={isActive(pathname, item.href)} />
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="w-full">
          <NavLink item={SETTINGS_ITEM} active={isActive(pathname, SETTINGS_ITEM.href)} />
        </div>
      </aside>
    </div>
  );
}
