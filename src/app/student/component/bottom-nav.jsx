"use client";

import { useState } from "react";
import {
  Home,
  BookOpen,
  FileText,
  Plus,
  X,
  Folder,
  TrendingUp,
  Calendar,
  MoreHorizontal,
  BrainCircuit,
  CalendarDays,
  Megaphone,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./styles/bottom-nav.module.css";

const primaryLinks = [
  { href: "/student", label: "Home", icon: Home },
  { href: "/student/my-courses", label: "Courses", icon: BookOpen },
  { href: "/student/lessons", label: "Lessons", icon: FileText },
];

const extraLinks = [
  {
    href: "/student/assignment",
    label: "Assignments",
    icon: FileText,
  },
  {
    href: "/student/pbe",
    label: "Bible Experience",
    icon: BrainCircuit,
  },
  { href: "/student/resourcesp", label: "Library", icon: Folder },
  {
    href: "/student/announcement",
    label: "Announcements",
    icon: Megaphone,
  },
  { href: "/student/events", label: "Events", icon: CalendarDays },
  { href: "/student/progress", label: "Progress", icon: TrendingUp },
  { href: "/student/calendar", label: "Calendar", icon: Calendar },
  { href: "/student/pages/more", label: "More", icon: MoreHorizontal },
  { href: "/student/profile", label: "Profile", icon: UserRound },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [fabOpen, setFabOpen] = useState(false);
  const isDashboard = pathname === "/student";

  return (
    <>
      {/* Back button for subpages */}
      {!isDashboard && (
        <Link href="/student" className={styles.backLink}>
          ← Back to Dashboard
        </Link>
      )}

      <nav className={styles.bottomNav}>
        {/* Primary Links */}
        {primaryLinks.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/student"
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.navItem} ${isActive ? styles.active : ""}`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          );
        })}

        {/* FAB Trigger */}
        <button
          className={styles.fab}
          onClick={() => setFabOpen((prev) => !prev)}
          aria-label="Open extra links"
        >
          {fabOpen ? <X size={24} /> : <Plus size={24} />}
        </button>
      </nav>

      {/* Extra Links Panel (FAB Drawer) */}
      {fabOpen && (
        <div className={styles.fabPanel}>
          {extraLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={styles.fabPanelItem}
              onClick={() => setFabOpen(false)}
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
