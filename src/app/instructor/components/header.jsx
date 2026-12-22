"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Bell, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";
import styles from "./styles/header.module.css";

export default function Header() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [instructor, setInstructor] = useState({
    name: "Instructor",
    initials: "IN",
  });

  useEffect(() => {
    let active = true;

    async function loadInstructor() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError) {
        console.error("Unable to load instructor account:", authError);
        return;
      }

      const user = authData.user;
      if (!user) {
        router.replace("/new-instructor-login");
        return;
      }

      const { data: instructorRecord, error: instructorError } =
        await supabase
          .from("instructors")
          .select("full_name")
          .eq("user_id", user.id)
          .maybeSingle();

      if (!active) return;

      if (instructorError) {
        console.error("Unable to load instructor details:", instructorError);
      }

      const name =
        instructorRecord?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Instructor";
      const nameParts = name.trim().split(/\s+/).filter(Boolean);
      const initials =
        nameParts.length > 1
          ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
          : name.slice(0, 2);

      setInstructor({ name, initials: initials.toUpperCase() });
    }

    loadInstructor().catch((error) => {
      console.error("Unable to load instructor account:", error);
    });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  return (
    <header className={styles.header}>
      <div className={styles.searchBar}>
        <Search size={18} color="#777" />
        <input
          type="text"
          placeholder="Search courses, lessons, or students..."
        />
      </div>

      <div className={styles.headerRight}>
        <button className={styles.notificationBtn}>
          <Bell size={20} />
          <span className={styles.notificationBadge}></span>
        </button>
        <div className={styles.userProfile}>
          <div className={styles.userAvatar} aria-hidden="true">
            {instructor.initials}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{instructor.name}</p>
            <p className={styles.userRole}>Instructor</p>
          </div>
          <ChevronDown size={16} color="#777" />
        </div>
      </div>
    </header>
  );
}
