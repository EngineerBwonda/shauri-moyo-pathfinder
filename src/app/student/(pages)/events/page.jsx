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
  CalendarDays,
  MapPin,
  Clock,
  Search,
  X,
  BookOpen,
  FileText,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function StudentEventsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [events, setEvents] = useState([]);
  const [now, setNow] = useState(null);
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

        const slug = (reg.ay_class || "").split(" ")[0].toLowerCase();
        const { data: cls } = await supabase
          .from("classes")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();
        const classId = cls?.id || null;

        let q = supabase
          .from("view_events")
          .select("*")
          .eq("is_published", true)
          .order("starts_at", { ascending: true });

        if (classId) {
          q = q.or(`class_id.eq.${classId},class_id.is.null`);
        } else {
          q = q.is("class_id", null);
        }

        const { data: list, error: eErr } = await q;
        if (eErr) setError(eErr.message);
        if (cancelled) return;
        setEvents(list || []);
        setNow(Date.now());
      } catch (err) {
        console.error(err);
        setError("Unable to load events.");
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

  const upcoming = useMemo(
    () =>
      now === null
        ? []
        : events.filter((e) => Date.parse(e.starts_at) >= now),
    [events, now],
  );
  const past = useMemo(
    () =>
      now === null
        ? []
        : events.filter((e) => Date.parse(e.starts_at) < now),
    [events, now],
  );

  const filterList = (list) => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q) ||
        (e.location || "").toLowerCase().includes(q),
    );
  };

  const upcomingFiltered = filterList(upcoming);
  const pastFiltered = filterList(past);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading events…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your events</h2>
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
          <Link href="/student/resources" className={styles.ghostBtn}>
            <FileText size={16} /> Resources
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
            <h1>Events</h1>
            <p>Upcoming activities and events for your class.</p>
          </div>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search events…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {/* UPCOMING */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            <CalendarDays size={16} /> Upcoming
            <span className={styles.count}>{upcomingFiltered.length}</span>
          </h2>
          {upcomingFiltered.length === 0 ? (
            <div className={styles.emptyState}>
              <CalendarDays size={32} />
              <h2>No upcoming events</h2>
              <p>
                When an instructor or director posts an event, it will show up
                here.
              </p>
            </div>
          ) : (
            <div className={styles.grid}>
              {upcomingFiltered.map((ev) => (
                <EventCard
                  key={ev.id}
                  ev={ev}
                  onOpen={() => setViewing(ev)}
                  upcoming
                />
              ))}
            </div>
          )}
        </section>

        {/* PAST */}
        {pastFiltered.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <Clock size={16} /> Past events
              <span className={styles.count}>{pastFiltered.length}</span>
            </h2>
            <div className={styles.grid}>
              {pastFiltered.map((ev) => (
                <EventCard key={ev.id} ev={ev} onOpen={() => setViewing(ev)} />
              ))}
            </div>
          </section>
        )}
      </div>

      <AnimatePresence>
        {viewing && (
          <ViewEventModal ev={viewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}

/* ============================================================
   EVENT CARD
   ============================================================ */
function EventCard({ ev, onOpen, upcoming }) {
  const start = new Date(ev.starts_at);
  return (
    <button
      className={`${styles.card} ${upcoming ? "" : styles.cardPast}`}
      onClick={onOpen}
    >
      <div className={styles.cardThumb}>
        {ev.cover_url ? (
          <img src={ev.cover_url} alt="" />
        ) : (
          <div className={styles.cardThumbFallback}>
            <CalendarDays size={28} />
          </div>
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span className={styles.dateBadge}>
            <span className={styles.dateDay}>{start.getDate()}</span>
            <span className={styles.dateMonth}>
              {start.toLocaleDateString(undefined, { month: "short" })}
            </span>
          </span>
          <span className={styles.classTag}>
            <School size={12} /> {ev.class_name || "All classes"}
          </span>
        </div>
        <h3 className={styles.cardTitle}>{ev.title}</h3>
        {ev.description && <p className={styles.cardDesc}>{ev.description}</p>}
        <div className={styles.cardMeta}>
          <span className={styles.metaItem}>
            <Clock size={12} />
            {start.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {ev.location && (
            <span className={styles.metaItem}>
              <MapPin size={12} /> {ev.location}
            </span>
          )}
          {Array.isArray(ev.requirements) && ev.requirements.length > 0 && (
            <span className={styles.metaItem}>
              <CheckCircle2 size={12} /> {ev.requirements.length} requirement
              {ev.requirements.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className={styles.cardFooter}>
          <span className={styles.openLink}>View details →</span>
        </div>
      </div>
    </button>
  );
}

/* ============================================================
   DETAIL MODAL
   ============================================================ */
function ViewEventModal({ ev, onClose }) {
  const start = new Date(ev.starts_at);
  const end = ev.ends_at ? new Date(ev.ends_at) : null;
  const reqs = Array.isArray(ev.requirements) ? ev.requirements : [];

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
              <School size={12} /> {ev.class_name || "All classes"}
            </span>
            <h2>{ev.title}</h2>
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
          {ev.cover_url && (
            <div className={styles.modalThumb}>
              <img src={ev.cover_url} alt="" />
            </div>
          )}

          <div className={styles.whenWhere}>
            <div className={styles.whenWhereItem}>
              <CalendarDays size={16} />
              <div>
                <strong>When</strong>
                <span>
                  {start.toLocaleDateString(undefined, {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                  {" · "}
                  {start.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {end &&
                    ` – ${end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                </span>
              </div>
            </div>
            {ev.location && (
              <div className={styles.whenWhereItem}>
                <MapPin size={16} />
                <div>
                  <strong>Where</strong>
                  <span>{ev.location}</span>
                </div>
              </div>
            )}
          </div>

          {reqs.length > 0 && (
            <section className={styles.viewSection}>
              <h3>What to bring / know</h3>
              <ul className={styles.reqList}>
                {reqs.map((r, i) => (
                  <li key={`${r}-${i}`} className={styles.reqItem}>
                    <CheckCircle2 size={14} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className={styles.viewSection}>
            <h3>Details</h3>
            <p className={styles.viewPre}>{ev.description}</p>
          </section>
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
