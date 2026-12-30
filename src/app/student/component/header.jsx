"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../supabase/client";
import styles from "./styles/header.module.css";

export default function Header() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [student, setStudent] = useState({
    name: "Student",
    ayClass: "AY class not set",
  });

  useEffect(() => {
    let active = true;

    async function loadStudent() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error) {
        console.error("Unable to load student account:", error);
        return;
      }

      const user = data.user;
      if (!user) {
        router.replace("/new-member-login");
        return;
      }

      const metadata = user.user_metadata || {};
      setStudent({
        name:
          metadata.full_name ||
          user.email?.split("@")[0] ||
          "Student",
        ayClass: metadata.ay_class || "AY class not set",
      });
    }

    loadStudent().catch((error) => {
      console.error("Unable to load student account:", error);
    });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const nameParts = student.name.trim().split(/\s+/).filter(Boolean);
  const initials = (
    nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
      : nameParts[0]?.slice(0, 2) || "ST"
  ).toUpperCase();

  return (
    <header className={styles.header}>
      <div className={styles.searchBar}>
        <Search size={18} color="#777" />
        <input
          type="text"
          placeholder="Search lessons, courses, or topics..."
        />
      </div>

      <div className={styles.headerRight}>
        <Link
          href="/student/announcement"
          className={styles.notificationBtn}
          aria-label="View announcements"
        >
          <Bell size={20} />
          <span className={styles.notificationBadge} aria-hidden="true" />
        </Link>
        <div className={styles.userProfile}>
          <div className={styles.userAvatar} aria-hidden="true">
            {initials}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{student.name}</p>
            <p className={styles.userRole}>{student.ayClass}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
