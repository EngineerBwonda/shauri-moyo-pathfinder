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
  BookOpen,
  FileText,
  Paperclip,
  Search,
  X,
  ExternalLink,
  Download,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

function prettyBytes(n) {
  if (!n || n <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0,
    size = n;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[i]}`;
}

function hasContent(html) {
  return Boolean(html && html.trim() && html !== "<p></p>");
}

export default function StudentCoursesPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [courses, setCourses] = useState([]);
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

        const { data: list, error: cErr } = await supabase
          .from("view_registration_courses")
          .select("*")
          .eq("registration_id", reg.id)
          .order("created_at", { ascending: false });
        if (cErr) setError(cErr.message);
        if (cancelled) return;
        setCourses(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load courses.");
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
    if (!q) return courses;
    return courses.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        (c.instructor_name || "").toLowerCase().includes(q),
    );
  }, [courses, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <div className={styles.container}>
          <div className={styles.skeletonHeader}>
            <span />
            <span />
          </div>
          <div className={styles.grid}>
            {[0, 1, 2].map((item) => (
              <div
                className={styles.skeletonCard}
                key={item}
                aria-hidden="true"
              >
                <div className={styles.skeletonThumb} />
                <div className={styles.skeletonBody}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your courses</h2>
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
      {/* <header className={styles.topbar}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logoMark}>P</div>
          <div>
            <strong>PATHFINDER</strong>
            <span>CLUB MANAGEMENT</span>
          </div>
        </Link>
        <div className={styles.topActions}>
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
      </header> */}

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <div className={styles.classPill}>
              <School size={13} /> {registration?.ay_class || "—"}
            </div>
            <h1>My courses</h1>
            <p>Lessons your instructors have published for your class.</p>
          </div>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search courses…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className={styles.searchClear}
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {courses.length === 0 ? (
          <div className={styles.emptyState}>
            <BookOpen size={32} />
            <h2>No courses yet</h2>
            <p>
              When your instructor publishes a course, it will show up here.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <Search size={32} />
            <h2>No matching courses</h2>
            <p>No courses match &quot;{query.trim()}&quot;.</p>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => setQuery("")}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((c) => (
              <button
                key={c.id}
                className={styles.card}
                onClick={() => setViewing(c)}
              >
                <div className={styles.cardThumb}>
                  {c.cover_url ? (
                    <img src={c.cover_url} alt="" />
                  ) : (
                    <div className={styles.cardThumbFallback}>
                      <BookOpen size={28} />
                    </div>
                  )}
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardTop}>
                    <span className={styles.classTag}>
                      <School size={12} /> {c.class_name}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>{c.title}</h3>
                  {c.description && (
                    <p className={styles.cardDesc}>{c.description}</p>
                  )}
                  <div className={styles.cardMeta}>
                    {hasContent(c.content_html) && (
                      <span className={styles.noteIndicator}>
                        <FileText size={12} /> Lesson
                      </span>
                    )}
                    {c.attachment_count > 0 && (
                      <span className={styles.noteIndicator}>
                        <Paperclip size={12} /> {c.attachment_count} PDF
                        {c.attachment_count > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <div className={styles.cardFooter}>
                    <span className={styles.instructor}>
                      <User size={13} /> {c.instructor_name}
                    </span>
                    <span className={styles.openLink}>Open →</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {viewing && (
          <ViewCourseModal c={viewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}

function ViewCourseModal({ c, onClose }) {
  const urls = Array.isArray(c.content_urls) ? c.content_urls : [];

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-modal-title"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div className={styles.viewHeaderInfo}>
            <span className={styles.classTag}>
              <School size={12} /> {c.class_name}
            </span>
            <h2 id="course-modal-title">{c.title}</h2>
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
          {c.cover_url && (
            <div className={styles.modalThumb}>
              <img src={c.cover_url} alt="" />
            </div>
          )}

          <span className={styles.metaMuted}>
            By {c.instructor_name} ·{" "}
            {new Date(c.created_at).toLocaleDateString()}
          </span>

          <section className={styles.viewSection}>
            <h3>Description</h3>
            <p className={styles.viewPre}>{c.description}</p>
          </section>

          {hasContent(c.content_html) && (
            <section className={styles.viewSection}>
              <h3>Lesson content</h3>
              <div
                className={styles.noteContent}
                dangerouslySetInnerHTML={{ __html: c.content_html }}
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
                      <a
                        href={url}
                        download
                        className={styles.viewFileLink}
                        aria-label={`Download ${name}`}
                      >
                        Download <Download size={12} />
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

// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   LogOut,
//   ArrowLeft,
//   AlertCircle,
//   FileText,
//   Paperclip,
//   School,
//   User,
//   BookOpen,
//   X,
//   ExternalLink,
//   Search,
// } from "lucide-react";

// import { createClient } from "../../../supabase/client";
// import styles from "./styles.module.css";

// export default function StudentCoursesPage() {
//   const router = useRouter();
//   const supabase = createClient();

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [registration, setRegistration] = useState(null);
//   const [courses, setCourses] = useState([]);
//   const [query, setQuery] = useState("");

//   const [viewing, setViewing] = useState(null);

//   /* ---------- Load registration + courses ---------- */
//   useEffect(() => {
//     let cancelled = false;

//     (async () => {
//       try {
//         const { data: auth } = await supabase.auth.getUser();
//         if (!auth?.user) {
//           router.replace("/pages/loginc");
//           return;
//         }

//         // Find this user's registration row
//         const { data: reg, error: regErr } = await supabase
//           .from("registrations")
//           .select("id, full_name, email, ay_class, user_id")
//           .eq("user_id", auth.user.id)
//           .maybeSingle();

//         if (regErr) {
//           setError(regErr.message);
//           return;
//         }
//         if (!reg) {
//           setError(
//             "Your registration record could not be found. Please contact your club leader.",
//           );
//           return;
//         }
//         if (cancelled) return;
//         setRegistration(reg);

//         // Pull the courses visible to this registration
//         const { data: list, error: cErr } = await supabase
//           .from("view_registration_courses")
//           .select("*")
//           .eq("registration_id", reg.id)
//           .order("created_at", { ascending: false });

//         if (cErr) setError(cErr.message);
//         if (cancelled) return;
//         setCourses(list || []);
//       } catch (err) {
//         console.error(err);
//         setError("Unable to load your courses.");
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [router, supabase]);

//   const handleSignOut = async () => {
//     await supabase.auth.signOut();
//     router.replace("/pages/loginc");
//   };

//   const filtered = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     if (!q) return courses;
//     return courses.filter(
//       (c) =>
//         c.title.toLowerCase().includes(q) ||
//         c.description.toLowerCase().includes(q) ||
//         (c.instructor_name || "").toLowerCase().includes(q),
//     );
//   }, [courses, query]);

//   /* ---------- Render ---------- */
//   if (loading) {
//     return (
//       <main className={styles.loadingPage}>
//         <span className={styles.spinner} />
//         <p>Loading your courses…</p>
//       </main>
//     );
//   }

//   if (error) {
//     return (
//       <main className={styles.page}>
//         <div className={styles.centeredAlert}>
//           <AlertCircle size={22} />
//           <h2>We couldn&apos;t load your courses</h2>
//           <p>{error}</p>
//           <button
//             type="button"
//             className={styles.ghostBtn}
//             onClick={handleSignOut}
//           >
//             Sign out
//           </button>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className={styles.page}>
//       {/* TOP BAR */}
//       <header className={styles.topbar}>
//         <Link href="/" className={styles.brand}>
//           <div className={styles.logoMark}>P</div>
//           <div>
//             <strong>PATHFINDER</strong>
//             <span>CLUB MANAGEMENT</span>
//           </div>
//         </Link>

//         <div className={styles.topActions}>
//           <Link href="/home/profile" className={styles.ghostBtn}>
//             <User size={16} /> Profile
//           </Link>
//           <Link href="/home" className={styles.ghostBtn}>
//             <ArrowLeft size={16} /> Home
//           </Link>
//           <button
//             type="button"
//             className={styles.ghostBtn}
//             onClick={handleSignOut}
//           >
//             <LogOut size={16} /> Sign out
//           </button>
//         </div>
//       </header>

//       <div className={styles.container}>
//         {/* PAGE HEADER */}
//         <div className={styles.pageHeader}>
//           <div>
//             <div className={styles.classPill}>
//               <School size={13} /> {registration?.ay_class || "—"}
//             </div>
//             <h1>My courses</h1>
//             <p>
//               Hi {registration?.full_name?.split(" ")[0] || "there"} — these are
//               the courses your instructor has published for your class.
//             </p>
//           </div>

//           <div className={styles.searchBox}>
//             <Search size={16} />
//             <input
//               type="text"
//               placeholder="Search courses…"
//               value={query}
//               onChange={(e) => setQuery(e.target.value)}
//             />
//           </div>
//         </div>

//         {/* GRID */}
//         {filtered.length === 0 ? (
//           <div className={styles.emptyState}>
//             <BookOpen size={32} />
//             <h2>No courses yet</h2>
//             <p>
//               {courses.length === 0
//                 ? "When your instructor publishes a course for your class, it will show up here."
//                 : "No courses match your search."}
//             </p>
//           </div>
//         ) : (
//           <div className={styles.grid}>
//             {filtered.map((course) => (
//               <CourseCard
//                 key={course.id}
//                 course={course}
//                 onOpen={() => setViewing(course)}
//               />
//             ))}
//           </div>
//         )}
//       </div>

//       {/* VIEW MODAL */}
//       <AnimatePresence>
//         {viewing && (
//           <ViewCourseModal course={viewing} onClose={() => setViewing(null)} />
//         )}
//       </AnimatePresence>
//     </main>
//   );
// }

// /* ============================================================
//    COURSE CARD
// ============================================================ */
// function CourseCard({ course, onOpen }) {
//   return (
//     <button type="button" className={styles.card} onClick={onOpen}>
//       <div className={styles.cardTop}>
//         <span className={styles.classTag}>
//           <School size={12} /> {course.class_name}
//         </span>
//       </div>

//       <h3 className={styles.cardTitle}>{course.title}</h3>
//       <p className={styles.cardDesc}>{course.description}</p>

//       <div className={styles.cardMeta}>
//         {course.content_text ? (
//           <span>
//             <FileText size={14} /> Written
//           </span>
//         ) : null}
//         {course.attachment_count > 0 ? (
//           <span>
//             <Paperclip size={14} /> {course.attachment_count} PDF
//             {course.attachment_count > 1 ? "s" : ""}
//           </span>
//         ) : null}
//       </div>

//       <div className={styles.cardFooter}>
//         <span className={styles.instructor}>
//           <User size={13} /> {course.instructor_name}
//         </span>
//         <span className={styles.openLink}>Open →</span>
//       </div>
//     </button>
//   );
// }

// /* ============================================================
//    VIEW MODAL
// ============================================================ */
// function ViewCourseModal({ course, onClose }) {
//   const urls = Array.isArray(course.content_urls) ? course.content_urls : [];

//   return (
//     <motion.div
//       className={styles.modalBackdrop}
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       onClick={onClose}
//     >
//       <motion.div
//         className={styles.modal}
//         initial={{ opacity: 0, y: 20, scale: 0.98 }}
//         animate={{ opacity: 1, y: 0, scale: 1 }}
//         exit={{ opacity: 0, y: 20, scale: 0.98 }}
//         transition={{ duration: 0.22 }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         <div className={styles.modalHeader}>
//           <div className={styles.viewHeaderInfo}>
//             <span className={styles.classTag}>
//               <School size={12} /> {course.class_name}
//             </span>
//             <h2>{course.title}</h2>
//           </div>
//           <button
//             type="button"
//             className={styles.closeBtn}
//             onClick={onClose}
//             aria-label="Close"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         <div className={styles.viewBody}>
//           <span className={styles.metaMuted}>
//             By {course.instructor_name} ·{" "}
//             {course.created_at
//               ? new Date(course.created_at).toLocaleDateString()
//               : "—"}
//           </span>

//           <section className={styles.viewSection}>
//             <h3>Description</h3>
//             <p>{course.description}</p>
//           </section>

//           {course.content_text && (
//             <section className={styles.viewSection}>
//               <h3>Course content</h3>
//               <p className={styles.viewPre}>{course.content_text}</p>
//             </section>
//           )}

//           {urls.length > 0 && (
//             <section className={styles.viewSection}>
//               <h3>Attachments</h3>
//               <ul className={styles.viewFiles}>
//                 {urls.map((url, i) => {
//                   const name = decodeURIComponent(
//                     url.split("/").pop() || `file-${i + 1}.pdf`,
//                   );
//                   return (
//                     <li key={url}>
//                       <FileText size={14} />
//                       <span className={styles.fileName}>{name}</span>
//                       <a
//                         href={url}
//                         target="_blank"
//                         rel="noreferrer"
//                         className={styles.viewFileLink}
//                       >
//                         Open <ExternalLink size={12} />
//                       </a>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </section>
//           )}
//         </div>

//         <div className={styles.modalActions}>
//           <button type="button" className={styles.ghostBtn} onClick={onClose}>
//             Close
//           </button>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// }
