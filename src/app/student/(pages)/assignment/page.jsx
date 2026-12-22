"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  FileText,
  Paperclip,
  School,
  User,
  BookOpen,
  X,
  ExternalLink,
  CalendarDays,
  Search,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function StudentAssignmentsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) {
          router.replace("/pages/loginc");
          return;
        }

        const { data: reg, error: regErr } = await supabase
          .from("registrations")
          .select("id, full_name, ay_class, user_id")
          .eq("user_id", auth.user.id)
          .maybeSingle();

        if (regErr) return setError(regErr.message);
        if (!reg) {
          setError(
            "Your registration record could not be found. Please contact your club leader.",
          );
          return;
        }
        if (cancelled) return;
        setRegistration(reg);

        const { data: list, error: cErr } = await supabase
          .from("view_registration_assignments")
          .select("*")
          .eq("registration_id", reg.id)
          .order("created_at", { ascending: false });

        if (cErr) setError(cErr.message);
        if (cancelled) return;
        setItems(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load assignments.");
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
    if (!q) return items;
    return items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.course_title || "").toLowerCase().includes(q) ||
        (a.instructor_name || "").toLowerCase().includes(q),
    );
  }, [items, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading assignments…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your assignments</h2>
          <p>{error}</p>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={handleSignOut}
          >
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
          <Link href="/home/profile" className={styles.ghostBtn}>
            <User size={16} /> Profile
          </Link>
          <Link href="/home" className={styles.ghostBtn}>
            <ArrowLeft size={16} /> Home
          </Link>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={handleSignOut}
          >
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
            <h1>Assignments</h1>
            <p>
              Everything your instructors have posted for your class.
            </p>
          </div>

          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              type="text"
              placeholder="Search assignments…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText size={32} />
            <h2>No assignments yet</h2>
            <p>
              {items.length === 0
                ? "When your instructor posts an assignment for your class, it will show up here."
                : "No assignments match your search."}
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((a) => (
              <button
                key={a.id}
                type="button"
                className={styles.card}
                onClick={() => setViewing(a)}
              >
                <div className={styles.cardTop}>
                  <span className={styles.classTag}>
                    <School size={12} /> {a.class_name}
                  </span>
                </div>

                <h3 className={styles.cardTitle}>{a.title}</h3>
                <p className={styles.cardCourse}>{a.course_title}</p>

                <div className={styles.cardMeta}>
                  {a.due_at && (
                    <span>
                      <CalendarDays size={14} /> Due{" "}
                      {new Date(a.due_at).toLocaleDateString()}
                    </span>
                  )}
                  {a.attachment_url && (
                    <span>
                      <Paperclip size={14} /> Attachment
                    </span>
                  )}
                </div>

                <div className={styles.cardFooter}>
                  <span className={styles.instructor}>
                    <User size={13} /> {a.instructor_name}
                  </span>
                  <span className={styles.openLink}>Open →</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {viewing && (
          <ViewAssignmentModal
            a={viewing}
            onClose={() => setViewing(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function ViewAssignmentModal({ a, onClose }) {
  return (
    <motion.div
      className={styles.modalBackdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className={styles.modal}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div className={styles.viewHeaderInfo}>
            <span className={styles.classTag}>
              <School size={12} /> {a.class_name}
            </span>
            <h2>{a.title}</h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.viewBody}>
          <span className={styles.metaMuted}>
            {a.course_title} · By {a.instructor_name}
            {a.due_at
              ? ` · Due ${new Date(a.due_at).toLocaleDateString()}`
              : ""}
          </span>

          {a.instructions && (
            <section className={styles.viewSection}>
              <h3>Instructions</h3>
              <p className={styles.viewPre}>{a.instructions}</p>
            </section>
          )}

          {a.attachment_url && (
            <section className={styles.viewSection}>
              <h3>Attachment</h3>
              <a
                href={a.attachment_url}
                target="_blank"
                rel="noreferrer"
                className={styles.attachmentLink}
              >
                <FileText size={14} />
                Open PDF <ExternalLink size={12} />
              </a>
            </section>
          )}
        </div>

        <div className={styles.modalActions}>
          <button type="button" className={styles.ghostBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}