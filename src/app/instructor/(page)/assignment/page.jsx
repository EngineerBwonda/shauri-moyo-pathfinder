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
  CalendarDays,
  FileText,
  Paperclip,
  UploadCloud,
  Loader2,
  School,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function InstructorAssignmentsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [filterClass, setFilterClass] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  /* ---------- Load ---------- */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) {
          router.replace("/pages/instructor-login");
          return;
        }

        let { data: inst } = await supabase
          .from("instructors")
          .select("id, full_name")
          .eq("user_id", auth.user.id)
          .maybeSingle();

        if (!inst && auth.user.user_metadata?.role === "instructor") {
          const metadata = auth.user.user_metadata || {};
          const { data: createdInstructor, error: createError } =
            await supabase
              .from("instructors")
              .upsert(
                {
                  user_id: auth.user.id,
                  full_name:
                    metadata.full_name ||
                    auth.user.email?.split("@")[0] ||
                    "Instructor",
                  gender: metadata.gender || null,
                  contact: metadata.contact || null,
                },
                { onConflict: "user_id" },
              )
              .select("id, full_name")
              .single();

          if (createError) {
            console.error(
              "Unable to create instructor profile:",
              createError,
            );
          } else {
            inst = createdInstructor;
          }
        }

        if (!inst) {
          setError("No instructor profile found for this account.");
          return;
        }
        if (cancelled) return;
        setInstructor(inst);

        const { data: cls } = await supabase
          .from("classes")
          .select("id, name, slug")
          .order("name", { ascending: true });

        if (cancelled) return;
        setClasses(cls || []);

        const { data: list } = await supabase
          .from("view_instructor_assignments")
          .select("*")
          .eq("instructor_id", inst.id)
          .order("created_at", { ascending: false });

        if (cancelled) return;
        setAssignments(list || []);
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

  const refresh = async () => {
    if (!instructor) return;
    const { data } = await supabase
      .from("view_instructor_assignments")
      .select("*")
      .eq("instructor_id", instructor.id)
      .order("created_at", { ascending: false });
    setAssignments(data || []);
  };

  const togglePublish = async (a) => {
    const { error: e } = await supabase
      .from("assignments")
      .update({ is_published: !a.is_published })
      .eq("id", a.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (a) => {
    if (!confirm(`Delete assignment "${a.title}"?`)) return;
    const { error: e } = await supabase
      .from("assignments")
      .delete()
      .eq("id", a.id);
    if (e) return setError(e.message);
    setFlash("Assignment deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    if (filterClass === "all") return assignments;
    return assignments.filter((a) => a.class_id === filterClass);
  }, [assignments, filterClass]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading assignments…</p>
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
          <Link href="/home/instructor-profile" className={styles.ghostBtn}>
            <User size={16} /> Profile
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
            <h1>Assignments</h1>
            <p>Post assignments to a class. Students in that class see them.</p>
          </div>

          <div className={styles.headerActions}>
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
              type="button"
              className={styles.primaryBtn}
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
              disabled={classes.length === 0}
            >
              <Plus size={16} /> New assignment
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
            <FileText size={32} />
            <h2>No assignments yet</h2>
            <p>Post your first assignment to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((a) => (
              <article key={a.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.classTag}>
                    <School size={12} /> {a.class_name}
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
                {a.instructions && (
                  <p className={styles.cardDesc}>{a.instructions}</p>
                )}

                <div className={styles.cardMeta}>
                  {a.due_at && (
                    <span>
                      <CalendarDays size={14} />{" "}
                      {new Date(a.due_at).toLocaleDateString()}
                    </span>
                  )}
                  {a.attachment_url && (
                    <span>
                      <Paperclip size={14} /> Attachment
                    </span>
                  )}
                </div>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.ghostBtnSm}
                    onClick={() => {
                      setEditing(a);
                      setShowForm(true);
                    }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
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
                    type="button"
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
          <AssignmentFormModal
            key={editing?.id || "new"}
            instructor={instructor}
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
                mode === "edit" ? "Assignment updated." : "Assignment posted.",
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
   CREATE / EDIT MODAL
============================================================ */
function AssignmentFormModal({
  instructor,
  classes,
  existing,
  supabase,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(existing);

  const [form, setForm] = useState({
    class_id: existing?.class_id || "",
    title: existing?.title || "",
    instructions: existing?.instructions || "",
    due_at: existing?.due_at ? existing.due_at.slice(0, 10) : "",
    is_published: existing ? existing.is_published : true,
  });

  const [existingUrl, setExistingUrl] = useState(
    existing?.attachment_url || "",
  );
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    if (!form.class_id) return setErr("Please choose a class.");
    if (!form.title.trim()) return setErr("Title is required.");

    setSaving(true);

    try {
      let uploadedUrl = existingUrl;

      if (file) {
        const path = `assignments/${Date.now()}-${file.name.replace(
          /\s+/g,
          "-",
        )}`;
        const { error: upErr } = await supabase.storage
          .from("course-files")
          .upload(path, file, {
            contentType: file.type || "application/pdf",
            upsert: false,
          });
        if (upErr) {
          setErr(`Upload failed: ${upErr.message}`);
          setSaving(false);
          return;
        }
        const { data: pub } = supabase.storage
          .from("course-files")
          .getPublicUrl(path);
        uploadedUrl = pub.publicUrl;
      }

      const payload = {
        class_id: form.class_id,
        title: form.title.trim(),
        instructions: form.instructions.trim() || null,
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
        attachment_url: uploadedUrl || null,
        is_published: form.is_published,
      };

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("assignments")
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
          .from("assignments")
          .insert({ ...payload, instructor_id: instructor.id });
        if (insErr) {
          setErr(insErr.message);
          setSaving(false);
          return;
        }
        await onSaved("create");
      }
    } catch (error) {
      console.error(error);
      setErr("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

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
          <h2>{isEdit ? "Edit assignment" : "New assignment"}</h2>
          <button
            type="button"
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

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* CLASS */}
          <div className={styles.field}>
            <label>
              Class <span className={styles.required}>*</span>
            </label>
            <div className={styles.classPicker}>
              {classes.map((c) => {
                const active = form.class_id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`${styles.classChip} ${
                      active ? styles.classChipActive : ""
                    }`}
                    onClick={() => update("class_id", c.id)}
                    aria-pressed={active}
                  >
                    <School size={13} /> {c.name}
                  </button>
                );
              })}
            </div>
            <p className={styles.fieldHint}>
              {form.class_id
                ? `Posting to: ${
                    classes.find((c) => c.id === form.class_id)?.name
                  }`
                : "Pick the class this assignment is for."}
            </p>
          </div>

          {/* TITLE */}
          <div className={styles.field}>
            <label>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Week 1 reflection"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              maxLength={120}
              required
            />
          </div>

          {/* INSTRUCTIONS */}
          <div className={styles.field}>
            <label>
              Instructions <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              rows={5}
              placeholder="Describe what the student needs to do."
              value={form.instructions}
              onChange={(e) => update("instructions", e.target.value)}
            />
          </div>

          {/* DUE DATE */}
          <div className={styles.field}>
            <label>
              Due date <span className={styles.optional}>(optional)</span>
            </label>
            <input
              type="date"
              value={form.due_at}
              onChange={(e) => update("due_at", e.target.value)}
            />
          </div>

          {/* ATTACHMENT */}
          <div className={styles.field}>
            <label>
              Attachment (PDF){" "}
              <span className={styles.optional}>(optional)</span>
            </label>

            {existingUrl && (
              <div className={styles.existingFile}>
                <FileText size={14} />
                <a href={existingUrl} target="_blank" rel="noreferrer">
                  Current attachment
                </a>
                <button
                  type="button"
                  className={styles.removeFile}
                  onClick={() => setExistingUrl("")}
                  aria-label="Remove attachment"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            <label className={styles.dropzone}>
              <UploadCloud size={20} />
              <span>{file ? file.name : "Click to add a PDF"}</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                hidden
              />
            </label>
          </div>

          {/* PUBLISH */}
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
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={saving || !form.class_id}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className={styles.spin} /> Saving…
                </>
              ) : isEdit ? (
                <>Save changes</>
              ) : (
                <>Post assignment</>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
