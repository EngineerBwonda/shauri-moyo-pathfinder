"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  User,
  School,
  GraduationCap,
  FileText,
  Paperclip,
  Search,
  X,
  ExternalLink,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

function hasContent(html) {
  return Boolean(html && html.trim() && html !== "<p></p>");
}

export default function StudentLessonsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState(null);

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

        const { data: list, error: lErr } = await supabase
          .from("view_registration_lessons")
          .select("*")
          .eq("registration_id", reg.id)
          .order("created_at", { ascending: false });
        if (lErr) setError(lErr.message);
        if (cancelled) return;
        setLessons(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load lessons.");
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
    if (!q) return lessons;
    return lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        (l.description || "").toLowerCase().includes(q),
    );
  }, [lessons, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading lessons…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your lessons</h2>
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
            {/* <BookOpen size={16} /> Courses */}
          </Link>
          <Link href="/student/resources" className={styles.ghostBtn}>
            <FileText size={16} /> Resources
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
            <h1>Lessons</h1>
            <p>
              In-depth lessons your instructors have published for your class.
            </p>
          </div>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search lessons…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <GraduationCap size={32} />
            <h2>No lessons yet</h2>
            <p>
              When your instructor publishes a lesson, it will show up here.
            </p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((l) => (
              <button
                key={l.id}
                className={styles.card}
                onClick={() => setViewing(l)}
              >
                <div className={styles.cardThumb}>
                  {l.cover_url ? (
                    <img src={l.cover_url} alt="" />
                  ) : (
                    <div className={styles.cardThumbFallback}>
                      <GraduationCap size={28} />
                    </div>
                  )}
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardTop}>
                    <span className={styles.classTag}>
                      <School size={12} /> {l.class_name}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>{l.title}</h3>
                  {l.description && (
                    <p className={styles.cardDesc}>{l.description}</p>
                  )}
                  <div className={styles.cardMeta}>
                    {hasContent(l.content_html) && (
                      <span className={styles.noteIndicator}>
                        <FileText size={12} /> Lesson
                      </span>
                    )}
                    {l.attachment_count > 0 && (
                      <span className={styles.noteIndicator}>
                        <Paperclip size={12} /> {l.attachment_count} PDF
                        {l.attachment_count > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div className={styles.cardFooter}>
                    <span className={styles.instructor}>
                      <User size={13} /> {l.instructor_name}
                    </span>
                    <span className={styles.openLink}>Read →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {viewing && (
          <ViewLessonModal l={viewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}

function ViewLessonModal({ l, onClose }) {
  const urls = Array.isArray(l.content_urls) ? l.content_urls : [];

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
              <School size={12} /> {l.class_name}
            </span>
            <h2>{l.title}</h2>
          </div>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.viewBody}>
          {l.cover_url && (
            <div className={styles.modalThumb}>
              <img src={l.cover_url} alt="" />
            </div>
          )}

          <span className={styles.metaMuted}>
            By {l.instructor_name} ·{" "}
            {new Date(l.created_at).toLocaleDateString()}
          </span>

          <section className={styles.viewSection}>
            <h3>Description</h3>
            <p className={styles.viewPre}>{l.description}</p>
          </section>

          {hasContent(l.content_html) && (
            <section className={styles.viewSection}>
              <h3>Lesson content</h3>
              <div
                className={styles.noteContent}
                dangerouslySetInnerHTML={{ __html: l.content_html }}
              />
            </section>
          )}

          {urls.length > 0 && (
            <section className={styles.viewSection}>
              <h3>Attachments</h3>
              <ul className={styles.viewFiles}>
                {urls.map((url, i) => {
                  const name = decodeURIComponent(
                    url.split("/").pop() || `file-${i + 1}.pdf`,
                  );
                  return (
                    <li key={url}>
                      <FileText size={14} />
                      <span className={styles.fileName}>{name}</span>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.viewFileLink}
                      >
                        Open <ExternalLink size={12} />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.modalActions}>
          <button className={styles.ghostBtn} onClick={onClose}>
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
