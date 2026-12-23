"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  User,
  School,
  FileText,
  Music,
  Image as ImageIcon,
  Video,
  FileArchive,
  ExternalLink,
  Download,
  Search,
  X,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

function iconForType(type = "") {
  const fileType = typeof type === "string" ? type : "";
  if (fileType.startsWith("audio/")) return Music;
  if (fileType.startsWith("video/")) return Video;
  if (fileType.startsWith("image/")) return ImageIcon;
  if (fileType.includes("pdf")) return FileText;
  if (
    fileType.includes("zip") ||
    fileType.includes("compressed") ||
    fileType.includes("tar")
  )
    return FileArchive;
  return FileText;
}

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

export default function StudentResourcesPage() {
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
          .from("view_registration_resources")
          .select("*")
          .eq("registration_id", reg.id)
          .order("created_at", { ascending: false });
        if (cErr) setError(cErr.message);
        if (cancelled) return;
        setItems(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load resources.");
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
      (r) =>
        r.title.toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q) ||
        (r.file_name || "").toLowerCase().includes(q),
    );
  }, [items, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading resources…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your resources</h2>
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
            <FileText size={16} /> Courses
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
            <h1>Resources</h1>
            <p>Files and notes your instructors have shared with your class.</p>
          </div>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input
              placeholder="Search resources…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText size={32} />
            <h2>No resources yet</h2>
            <p>When your instructor posts a resource, it will show up here.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((r) => {
              const Icon = iconForType(r.file_type);
              return (
                <button
                  key={r.id}
                  className={styles.card}
                  onClick={() => setViewing(r)}
                >
                  <div className={styles.cardThumb}>
                    {r.thumbnail_url ? (
                      <img src={r.thumbnail_url} alt="" />
                    ) : (
                      <div className={styles.cardThumbFallback}>
                        <Icon size={28} />
                      </div>
                    )}
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTop}>
                      <span className={styles.classTag}>
                        <School size={12} /> {r.class_name}
                      </span>
                    </div>
                    <h3 className={styles.cardTitle}>{r.title}</h3>
                    {r.description && (
                      <p className={styles.cardDesc}>{r.description}</p>
                    )}
                    <div className={styles.cardMeta}>
                      {r.file_name && (
                        <span className={styles.fileName}>{r.file_name}</span>
                      )}
                      {r.file_size ? (
                        <span className={styles.fileSize}>
                          {prettyBytes(r.file_size)}
                        </span>
                      ) : null}
                      {hasContent(r.content_html) && (
                        <span className={styles.noteIndicator}>
                          <FileText size={12} /> Note
                        </span>
                      )}
                    </div>
                    <div className={styles.cardFooter}>
                      <span className={styles.instructor}>
                        <User size={13} /> {r.instructor_name}
                      </span>
                      <span className={styles.openLink}>Open →</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {viewing && (
          <ViewResourceModal r={viewing} onClose={() => setViewing(null)} />
        )}
      </AnimatePresence>
    </main>
  );
}

function ViewResourceModal({ r, onClose }) {
  const Icon = iconForType(r.file_type);
  const isAudio = (r.file_type || "").startsWith("audio/");
  const isVideo = (r.file_type || "").startsWith("video/");
  const isImage = (r.file_type || "").startsWith("image/");
  const isPdf = (r.file_type || "").includes("pdf");
  const hasFile = Boolean(r.file_url && r.file_url !== "note-only");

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
              <School size={12} /> {r.class_name}
            </span>
            <h2>{r.title}</h2>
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
          {r.thumbnail_url && (
            <div className={styles.modalThumb}>
              <img src={r.thumbnail_url} alt="" />
            </div>
          )}

          <span className={styles.metaMuted}>
            By {r.instructor_name} ·{" "}
            {new Date(r.created_at).toLocaleDateString()}
            {r.file_size ? ` · ${prettyBytes(r.file_size)}` : ""}
          </span>

          {r.description && (
            <section className={styles.viewSection}>
              <h3>Description</h3>
              <p className={styles.viewPre}>{r.description}</p>
            </section>
          )}

          {/* Content / Notes */}
          {hasContent(r.content_html) && (
            <section className={styles.viewSection}>
              <h3>Content</h3>
              <div
                className={styles.noteContent}
                dangerouslySetInnerHTML={{ __html: r.content_html }}
              />
            </section>
          )}

          {/* File preview */}
          {hasFile && (
            <section className={styles.viewSection}>
              <h3>File</h3>
              <div className={styles.previewBox}>
                <div className={styles.previewIcon}>
                  <Icon size={28} />
                </div>
                <div className={styles.previewName}>
                  {r.file_name || "file"}
                </div>

                {isAudio && (
                  <audio
                    controls
                    src={r.file_url}
                    className={styles.previewAudio}
                  >
                    Your browser doesn&apos;t support audio playback.
                  </audio>
                )}
                {isVideo && (
                  <video
                    controls
                    src={r.file_url}
                    className={styles.previewVideo}
                  >
                    Your browser doesn&apos;t support video playback.
                  </video>
                )}
                {isImage && (
                  <img
                    src={r.file_url}
                    alt={r.title}
                    className={styles.previewImage}
                  />
                )}
                {isPdf && !isImage && !isAudio && !isVideo && (
                  <iframe
                    src={r.file_url}
                    title={r.title}
                    className={styles.previewPdf}
                  />
                )}
              </div>
            </section>
          )}
        </div>

        <div className={styles.modalActions}>
          {hasFile && (
            <>
              <a
                href={r.file_url}
                target="_blank"
                rel="noreferrer"
                className={styles.ghostBtn}
              >
                <ExternalLink size={14} /> Open in new tab
              </a>
              <a href={r.file_url} download className={styles.primaryBtn}>
                <Download size={16} /> Download
              </a>
            </>
          )}
          {!hasFile && (
            <button className={styles.ghostBtn} onClick={onClose}>
              Close
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
