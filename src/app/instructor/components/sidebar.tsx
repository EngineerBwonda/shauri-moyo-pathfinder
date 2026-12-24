"use client";

import {
  Menu,
  X,
  Home,
  BookOpen,
  FileText,
  CheckSquare,
  Users,
  Settings,
  Folder,
  Megaphone,
  BrainCircuit,
  CalendarDays,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./styles/sidebar.module.css";

const primaryLinks = [
  { label: "Dashboard", href: "/instructor", icon: Home },
  {
    label: "My Courses",
    href: "/instructor/my-courses",
    icon: BookOpen,
  },
  { label: "Lessons", href: "/instructor/lessons", icon: FileText },
  {
    label: "Assignments",
    href: "/instructor/assignment",
    icon: CheckSquare,
  },
  {
    label: "Bible Experience",
    href: "/instructor/pbe",
    icon: BrainCircuit,
  },
  { label: "Resources", href: "/instructor/resources", icon: Folder },

  {
    label: "Announcements",
    href: "/instructor/announcement",
    icon: Megaphone,
  },
  { label: "Events", href: "/instructor/events", icon: CalendarDays },
  { label: "Students", href: "/instructor/students", icon: Users },
  { label: "Profile", href: "/instructor/profile", icon: Settings },
];

const unavailableLinks = [
  // { label: "Students", icon: Users },
  // { label: "Calendar", icon: Calendar },
  // { label: "Settings", icon: Settings },
  // { label: "Help & Support", icon: HelpCircle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.menuToggle}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isOpen}
        aria-controls="instructor-sidebar"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {isOpen && (
        <button
          type="button"
          className={styles.sidebarOverlay}
          aria-label="Close navigation menu"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="instructor-sidebar"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}
      >
        <ul className={styles.navMenu}>
          {primaryLinks.map(({ label, href, icon: Icon }) => {
            const isActive =
              href === "/instructor"
                ? pathname === href
                : pathname.startsWith(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`${styles.navLink} ${isActive ? styles.active : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={label}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon size={18} />
                  <span className={styles.navLabel}>{label}</span>
                </Link>
              </li>
            );
          })}
          {unavailableLinks.slice(0, 2).map(({ label, icon: Icon }) => (
            <li key={label}>
              <span
                className={`${styles.navLink} ${styles.disabledLink}`}
                aria-disabled="true"
              >
                <Icon size={18} />
                <span className={styles.navLabel}>{label}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className={styles.bottomNav}>
          <ul className={styles.navMenu} style={{ flexGrow: 0 }}>
            {unavailableLinks.slice(2).map(({ label, icon: Icon }) => (
              <li key={label}>
                <span
                  className={`${styles.navLink} ${styles.disabledLink}`}
                  aria-disabled="true"
                >
                  <Icon size={18} />
                  <span className={styles.navLabel}>{label}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.mottoArea}>
          <div className={styles.mountainBg}></div>
          <p className={styles.mottoText}>Learn. Serve. Lead. Grow.</p>
        </div>
      </aside>
    </>
  );
}
