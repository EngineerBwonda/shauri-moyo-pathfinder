"use client";

import { useState } from "react";
import {
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CheckSquare,
  FileText,
  Folder,
  Home,
  Megaphone,
  Plus,
  Settings,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./styles/bottom-nav.module.css";

const primaryLinks = [
  { href: "/instructor", label: "Home", icon: Home },
  { href: "/instructor/my-courses", label: "Courses", icon: BookOpen },
  { href: "/instructor/lessons", label: "Lessons", icon: FileText },
];

const extraLinks = [
  {
    href: "/instructor/assignment",
    label: "Assignments",
    icon: CheckSquare,
  },
  {
    href: "/instructor/pbe",
    label: "Bible Experience",
    icon: BrainCircuit,
  },
  { href: "/instructor/resourcesp", label: "Resources", icon: Folder },
  {
    href: "/instructor/announcement",
    label: "Announcements",
    icon: Megaphone,
  },
  { href: "/instructor/events", label: "Events", icon: CalendarDays },
  { href: "/instructor/students", label: "Students", icon: Users },
  { href: "/instructor/profile", label: "Profile", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [fabOpen, setFabOpen] = useState(false);

  return (
    <>
      <nav className={styles.bottomNav} aria-label="Instructor navigation">
        {primaryLinks.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/instructor"
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          className={styles.fab}
          onClick={() => setFabOpen((open) => !open)}
          aria-label={fabOpen ? "Close extra links" : "Open extra links"}
          aria-expanded={fabOpen}
          aria-controls="instructor-extra-links"
        >
          {fabOpen ? <X size={24} /> : <Plus size={24} />}
        </button>
      </nav>

      {fabOpen && (
        <div
          id="instructor-extra-links"
          className={styles.fabPanel}
          aria-label="More instructor links"
        >
          {extraLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={styles.fabPanelItem}
              onClick={() => setFabOpen(false)}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
