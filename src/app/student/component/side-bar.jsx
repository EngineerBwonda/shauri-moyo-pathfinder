"use client";

import {
  Menu,
  X,
  Home,
  BookOpen,
  FileText,
  CheckSquare,
  Folder,
  TrendingUp,
  Calendar,
  CalendarDays,
  MoreHorizontal,
  Megaphone,
  BrainCircuit,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./styles/side-bar.module.css";

const links = [
  { href: "/student", label: "Dashboard", icon: Home },
  // { href: "/student/pages/my-courses", label: "My Courses", icon: BookOpen },
  { href: "/student/lessons", label: "Lessons", icon: FileText },
  {
    href: "/student/pbe",
    label: "Bible Experience",
    icon: BrainCircuit,
  },
  // {
  //   href: "/student/pages/assignments",
  //   label: "Assignments",
  //   icon: CheckSquare,
  // },
  { href: "/student/resourcesp", label: "Library", icon: Folder },
  { href: "/student/announcement", label: "Announcements", icon: Megaphone },
  { href: "/student/events", label: "Events", icon: CalendarDays },
  //{ href: "/student/lessons", label: "Lessons", icon: TrendingUp },
  { href: "/student/my-courses", label: "My Courses", icon: BookOpen },
  //{ href: "/student/progress", label: "Progress", icon: TrendingUp },
  { href: "/student/assignment", label: "Assignment22", icon: Calendar },
  //{ href: "/student/pages/more", label: "More", icon: MoreHorizontal },
  { href: "/student/profile", label: "Profile", icon: MoreHorizontal },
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
        aria-controls="student-sidebar"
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
        id="student-sidebar"
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}
      >
        <ul className={styles.navMenu}>
          {links.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/student"
                ? pathname === href
                : pathname.startsWith(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`${styles.navLink} ${isActive ? styles.active : ""}`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className={styles.mottoArea}>
          <div className={styles.mountainBg}></div>
          <p className={styles.mottoText}>Learn. Serve. Lead. Grow.</p>
        </div>
      </aside>
    </>
  );
}
