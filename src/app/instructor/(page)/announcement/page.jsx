"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  X,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  LogOut,
  User,
  School,
  Search,
  Megaphone,
  Loader2,
  CalendarDays,
  ArrowLeft,
  ArrowRight,
  Check,
  Users,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function InstructorAnnouncementsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [classes, setClasses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [filterClass, setFilterClass] = useState("all");
  const [query, setQuery] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) return router.replace("/pages/instructor-login");

        const { data: inst } = await supabase
          .from("instructors")
          .select("id, full_name")
          .eq("user_id", auth.user.id)
          .maybeSingle();
        if (!inst) return setError("No instructor profile found.");

        const { data: cls } = await supabase
          .from("classes")
          .select("id, name, slug")
          .order("name");
        if (cancelled) return;
        setClasses(cls || []);

        const { data: list } = await supabase
          .from("view_announcements")
          .select("*")
          .eq("created_by", auth.user.id)
          .order("created_at", { ascending: false });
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

  const refresh = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return;
    const { data } = await supabase
      .from("view_announcements")
      .select("*")
      .eq("created_by", auth.user.id)
      .order("created_at", { ascending: false });
    setAnnouncements(data || []);
  };

  const togglePublish = async (a) => {
    const { error: e } = await supabase
      .from("announcements")
      .update({ is_published: !a.is_published })
      .eq("id", a.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (a) => {
    if (!confirm(`Delete announcement "${a.title}"?`)) return;
    const { error: e } = await supabase
      .from("announcements")
      .delete()
      .eq("id", a.id);
    if (e) return setError(e.message);
    setFlash("Announcement deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements.filter((a) => {
      if (filterClass !== "all" && a.class_id !== filterClass) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        (a.body || "").toLowerCase().includes(q)
      );
    });
  }, [announcements, filterClass, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading announcements…</p>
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
          <Link href="/instructor/courses" className={styles.ghostBtn}>
            <School size={16} /> Courses
          </Link>
          <Link href="/instructor/events" className={styles.ghostBtn}>
            <CalendarDays size={16} /> Events
          </Link>
          <Link href="/instructor/members" className={styles.ghostBtn}>
            <Users size={16} /> Members
          </Link>
          <Link href="/home/instructor-profile" className={styles.ghostBtn}>
            <User size={16} /> Profile
          </Link>
          <button className={styles.ghostBtn} onClick={handleSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header> */}

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Announcements</h1>
            <p>
              Post news and notices for your class. Students see published
              announcements.
            </p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.searchBox}>
              <Search size={14} />
              <input
                placeholder="Search…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className={styles.filterBox}>
              <School size={14} />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
              >
                <option value="all">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              className={styles.primaryBtn}
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              <Plus size={16} /> New announcement
            </button>
          </div>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <AlertCircle size={15} /> {error}
          </div>
        )}
        {flash && (
          <div className={styles.successAlert}>
            <CheckCircle2 size={15} /> {flash}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <Megaphone size={32} />
            <h2>No announcements yet</h2>
            <p>Post your first announcement to get started.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((a) => (
              <article key={a.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.classTag}>
                    <School size={12} /> {a.class_name || "All classes"}
                  </span>
                  <span
                    className={
                      a.is_published ? styles.badgeLive : styles.badgeDraft
                    }
                  >
                    {a.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className={styles.cardTitle}>{a.title}</h3>
                <p className={styles.cardBody}>{a.body}</p>
                <div className={styles.cardMeta}>
                  <span className={styles.metaItem}>
                    <CalendarDays size={12} />
                    {new Date(a.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className={styles.cardActions}>
                  <button
                    className={styles.ghostBtnSm}
                    onClick={() => {
                      setEditing(a);
                      setShowForm(true);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    className={styles.ghostBtnSm}
                    onClick={() => togglePublish(a)}
                  >
                    {a.is_published ? (
                      <>
                        <EyeOff size={14} /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye size={14} /> Publish
                      </>
                    )}
                  </button>
                  <button
                    className={styles.dangerBtnSm}
                    onClick={() => remove(a)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <AnnouncementFormModal
            key={editing?.id || "new"}
            classes={classes}
            existing={editing}
            supabase={supabase}
            onClose={() => {
              setShowForm(false);
              setEditing(null);
            }}
            onSaved={async (mode) => {
              setShowForm(false);
              setEditing(null);
              setFlash(
                mode === "edit"
                  ? "Announcement updated."
                  : "Announcement created.",
              );
              setTimeout(() => setFlash(""), 2500);
              await refresh();
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/* ============================================================
   FORM MODAL
   ============================================================ */
function AnnouncementFormModal({
  classes,
  existing,
  supabase,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(existing);
  const [step, setStep] = useState("form");

  const [form, setForm] = useState({
    class_id: existing?.class_id || "",
    title: existing?.title || "",
    body: existing?.body || "",
    is_published: existing ? existing.is_published : true,
  });

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.body.trim()) return "Announcement text is required.";
    return "";
  };

  const goPreview = (e) => {
    e.preventDefault();
    setErr("");
    const v = validate();
    if (v) return setErr(v);
    setStep("preview");
  };

  const handleSubmit = async () => {
    setErr("");
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        setErr("Session expired.");
        setSaving(false);
        return;
      }

      const payload = {
        class_id: form.class_id || null,
        title: form.title.trim(),
        body: form.body.trim(),
        is_published: form.is_published,
      };

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("announcements")
          .update(payload)
          .eq("id", existing.id);
        if (upErr) {
          setErr(upErr.message);
          setSaving(false);
          return;
        }
        await onSaved("edit");
      } else {
        const { error: insErr } = await supabase
          .from("announcements")
          .insert({ ...payload, created_by: auth.user.id });
        if (insErr) {
          setErr(insErr.message);
          setSaving(false);
          return;
        }
        await onSaved("create");
      }
    } catch (e) {
      console.error(e);
      setErr("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const previewClass =
    classes.find((c) => c.id === form.class_id)?.name || "All classes";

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
          <h2>
            {isEdit ? "Edit announcement" : "New announcement"}
            <span className={styles.stepHint}>
              {" "}
              · {step === "form" ? "Step 1 of 2" : "Step 2 of 2 — Preview"}
            </span>
          </h2>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {err && (
          <div className={styles.errorAlert}>
            <AlertCircle size={15} /> {err}
          </div>
        )}

        {step === "form" && (
          <form onSubmit={goPreview} className={styles.form}>
            <div className={styles.field}>
              <label>
                Class{" "}
                <span className={styles.optional}>
                  (optional — leave blank for all classes)
                </span>
              </label>
              <div className={styles.classPicker}>
                <button
                  type="button"
                  className={`${styles.classChip} ${!form.class_id ? styles.classChipActive : ""}`}
                  onClick={() => update("class_id", "")}
                >
                  All classes
                </button>
                {classes.map((c) => {
                  const active = form.class_id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`${styles.classChip} ${active ? styles.classChipActive : ""}`}
                      onClick={() => update("class_id", c.id)}
                    >
                      <School size={13} /> {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.field}>
              <label>
                Title <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. No meeting this Sabbath"
                value={form.title}
                maxLength={140}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label>
                Announcement <span className={styles.required}>*</span>
              </label>
              <textarea
                rows={5}
                placeholder="Write the announcement…"
                value={form.body}
                maxLength={1200}
                onChange={(e) => update("body", e.target.value)}
                required
              />
            </div>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => update("is_published", e.target.checked)}
              />
              <span>Publish (students can see it)</span>
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className={styles.primaryBtn}>
                Preview <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {step === "preview" && (
          <div className={styles.form}>
            <p className={styles.previewLabel}>
              Here&apos;s how the announcement will look:
            </p>

            <article className={styles.previewCard}>
              <div className={styles.cardTop}>
                <span className={styles.classTag}>
                  <School size={12} /> {previewClass}
                </span>
                <span
                  className={
                    form.is_published ? styles.badgeLive : styles.badgeDraft
                  }
                >
                  {form.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className={styles.cardTitle}>
                {form.title || "Untitled announcement"}
              </h3>
              <p className={styles.cardBody}>{form.body || "No text yet."}</p>
            </article>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => setStep("form")}
                disabled={saving}
              >
                <ArrowLeft size={16} /> Back to edit
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className={styles.spin} /> Saving…
                  </>
                ) : (
                  <>
                    <Check size={16} />{" "}
                    {isEdit ? "Save changes" : "Create announcement"}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
