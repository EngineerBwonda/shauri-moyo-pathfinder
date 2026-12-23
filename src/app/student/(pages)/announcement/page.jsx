"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  User,
  School,
  Megaphone,
  Search,
  CalendarDays,
  BookOpen,
  FileText,
  GraduationCap,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import announcementStyles from "../../component/styles/right-column.module.css";
import styles from "./styles.module.css";

export default function StudentAnnouncementsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) return router.replace("/pages/loginc");

        const { data: reg, error: regErr } = await supabase
          .from("registrations")
          .select("id, full_name, ay_class, user_id")
          .eq("user_id", auth.user.id)
          .maybeSingle();
        if (regErr) return setError(regErr.message);
        if (!reg)
          return setError("Registration not found. Contact your club leader.");
        if (cancelled) return;
        setRegistration(reg);

        const slug = (reg.ay_class || "").split(" ")[0].toLowerCase();
        const { data: cls } = await supabase
          .from("classes")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();
        const classId = cls?.id || null;

        let q = supabase
          .from("view_announcements")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false });

        if (classId) {
          q = q.or(`class_id.eq.${classId},class_id.is.null`);
        } else {
          q = q.is("class_id", null);
        }

        const { data: list, error: aErr } = await q;
        if (aErr) setError(aErr.message);
        if (cancelled) return;
        setAnnouncements(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load announcements.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/loginc");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return announcements;
    return announcements.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.body || "").toLowerCase().includes(q),
    );
  }, [announcements, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading announcements…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load announcements</h2>
          <p>{error}</p>
          <button className={styles.ghostBtn} onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logoMark}>P</div>
          <div>
            <strong>PATHFINDER</strong>
            <span>CLUB MANAGEMENT</span>
          </div>
        </Link>
        <div className={styles.topActions}>
          <Link href="/student/courses" className={styles.ghostBtn}>
            <BookOpen size={16} /> Courses
          </Link>
          <Link href="/student/events" className={styles.ghostBtn}>
            <CalendarDays size={16} /> Events
          </Link>
          <Link href="/student/lessons" className={styles.ghostBtn}>
            <GraduationCap size={16} /> Lessons
          </Link>
          <Link href="/home/profile" className={styles.ghostBtn}>
            <User size={16} /> Profile
          </Link>
          <Link href="/home" className={styles.ghostBtn}>
            <ArrowLeft size={16} /> Home
          </Link>
          <button className={styles.ghostBtn} onClick={handleSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <div className={styles.classPill}>
              <School size={13} /> {registration?.ay_class || "—"}
            </div>
            <h1>Announcements</h1>
            <p>News and notices from your instructors and directors.</p>
          </div>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search announcements…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <Megaphone size={32} />
            <h2>No announcements yet</h2>
            <p>
              When your instructor or director posts an announcement, it will
              show up here.
            </p>
          </div>
        ) : (
          <ul
            className={`${styles.list} ${announcementStyles.announcementList}`}
          >
            {filtered.map((a, i) => (
              <motion.li
                key={a.id}
                className={announcementStyles.announcementItem}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
              >
                <div className={announcementStyles.announcementIcon}>
                  <Megaphone size={14} />
                </div>
                <div className={announcementStyles.announcementContent}>
                  <div className={styles.cardTop}>
                    <span className={styles.classTag}>
                      <School size={12} /> {a.class_name || "All classes"}
                    </span>
                    <span className={announcementStyles.announcementDate}>
                      {new Date(a.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <h6>{a.title}</h6>
                  <p>{a.body}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
