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
  FileText,
  Loader2,
  UploadCloud,
  Search,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Paperclip,
  GraduationCap,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import RichEditor from "../resources/RichEditor";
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

export default function InstructorLessonsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [lessons, setLessons] = useState([]);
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
        if (cancelled) return;
        setInstructor(inst);

        const { data: cls } = await supabase
          .from("classes")
          .select("id, name, slug")
          .order("name");
        if (cancelled) return;
        setClasses(cls || []);

        const { data: list } = await supabase
          .from("view_instructor_lessons")
          .select("*")
          .eq("instructor_id", inst.id)
          .order("created_at", { ascending: false });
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

  const refresh = async () => {
    if (!instructor) return;
    const { data } = await supabase
      .from("view_instructor_lessons")
      .select("*")
      .eq("instructor_id", instructor.id)
      .order("created_at", { ascending: false });
    setLessons(data || []);
  };

  const togglePublish = async (l) => {
    const { error: e } = await supabase
      .from("lessons")
      .update({ is_published: !l.is_published })
      .eq("id", l.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (l) => {
    if (!confirm(`Delete lesson "${l.title}"?`)) return;
    const { error: e } = await supabase.from("lessons").delete().eq("id", l.id);
    if (e) return setError(e.message);
    setFlash("Lesson deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons.filter((l) => {
      if (filterClass !== "all" && l.class_id !== filterClass) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        (l.description || "").toLowerCase().includes(q)
      );
    });
  }, [lessons, filterClass, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading lessons…</p>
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
            <h1>Lessons</h1>
            <p>
              Write in-depth lessons with a cover, content, and optional PDFs.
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
              disabled={classes.length === 0}
            >
              <Plus size={16} /> New lesson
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
            <GraduationCap size={32} />
            <h2>No lessons yet</h2>
            <p>Write your first lesson to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((l) => (
              <article key={l.id} className={styles.card}>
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
                    <span
                      className={
                        l.is_published ? styles.badgeLive : styles.badgeDraft
                      }
                    >
                      {l.is_published ? "Published" : "Draft"}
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

                  <div className={styles.cardActions}>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => {
                        setEditing(l);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => togglePublish(l)}
                    >
                      {l.is_published ? (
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
                      onClick={() => remove(l)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <LessonFormModal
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
              setFlash(mode === "edit" ? "Lesson updated." : "Lesson created.");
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
function LessonFormModal({
  instructor,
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
    description: existing?.description || "",
    is_published: existing ? existing.is_published : true,
  });

  const [existingThumb, setExistingThumb] = useState(existing?.cover_url || "");
  const [contentHtml, setContentHtml] = useState(existing?.content_html || "");
  const [existingUrls, setExistingUrls] = useState(
    Array.isArray(existing?.content_urls) ? existing.content_urls : [],
  );

  const [thumbFile, setThumbFile] = useState(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState("");
  const [newFiles, setNewFiles] = useState([]);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!thumbPreviewUrl) return;
    return () => URL.revokeObjectURL(thumbPreviewUrl);
  }, [thumbPreviewUrl]);

  const handleThumbnailChange = (nextFile) => {
    setThumbFile(nextFile);
    setThumbPreviewUrl(nextFile ? URL.createObjectURL(nextFile) : "");
  };

  const addFiles = (list) => {
    const incoming = Array.from(list || []).filter(
      (f) =>
        f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
    );
    setNewFiles((prev) => [...prev, ...incoming].slice(0, 8));
  };

  const removeNewFile = (i) =>
    setNewFiles((prev) => prev.filter((_, idx) => idx !== i));

  const removeExistingUrl = (url) =>
    setExistingUrls((prev) => prev.filter((u) => u !== url));

  const validate = () => {
    if (!form.class_id) return "Please choose a class.";
    if (!form.title.trim()) return "Title is required.";
    if (!form.description.trim()) return "Short description is required.";
    if (
      !hasContent(contentHtml) &&
      existingUrls.length === 0 &&
      newFiles.length === 0
    )
      return "Add lesson content or at least one PDF.";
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
      let payload = {
        class_id: form.class_id,
        title: form.title.trim(),
        description: form.description.trim(),
        content_html: hasContent(contentHtml) ? contentHtml : null,
        is_published: form.is_published,
        cover_url: existingThumb || null,
      };

      if (thumbFile) {
        const safe = thumbFile.name.replace(/\s+/g, "-");
        const path = `lessons/thumb-${Date.now()}-${safe}`;
        const { error: tErr } = await supabase.storage
          .from("class-resources")
          .upload(path, thumbFile, {
            contentType: thumbFile.type || "image/*",
            upsert: false,
          });
        if (tErr) {
          setErr(`Thumbnail upload failed: ${tErr.message}`);
          setSaving(false);
          return;
        }
        const { data: pub } = supabase.storage
          .from("class-resources")
          .getPublicUrl(path);
        payload.cover_url = pub.publicUrl;
      }

      const uploadedUrls = [];
      if (newFiles.length > 0) {
        const tempId = existing?.id || `tmp-${Date.now()}`;
        for (const file of newFiles) {
          const safe = file.name.replace(/\s+/g, "-");
          const path = `lessons/${tempId}/${Date.now()}-${safe}`;
          const { error: fErr } = await supabase.storage
            .from("class-resources")
            .upload(path, file, {
              contentType: file.type || "application/pdf",
              upsert: false,
            });
          if (fErr) {
            setErr(`Upload failed: ${fErr.message}`);
            setSaving(false);
            return;
          }
          const { data: pub } = supabase.storage
            .from("class-resources")
            .getPublicUrl(path);
          uploadedUrls.push(pub.publicUrl);
        }
      }

      payload.content_urls = [...existingUrls, ...uploadedUrls];

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("lessons")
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
          .from("lessons")
          .insert({ ...payload, instructor_id: instructor.id });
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

  const previewThumb = thumbPreviewUrl || existingThumb;
  const previewClass = classes.find((c) => c.id === form.class_id)?.name || "—";
  const totalAttachments = existingUrls.length + newFiles.length;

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
            {isEdit ? "Edit lesson" : "New lesson"}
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
                Class <span className={styles.required}>*</span>
              </label>
              <div className={styles.classPicker}>
                {classes.map((c) => {
                  const active = form.class_id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`${styles.classChip} ${active ? styles.classChipActive : ""}`}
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
                  ? `Posting to: ${previewClass}`
                  : "Pick the class this lesson is for."}
              </p>
            </div>

            <div className={styles.field}>
              <label>
                Title <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Understanding the Pathfinder Law"
                value={form.title}
                maxLength={140}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label>
                Short description <span className={styles.required}>*</span>
                <span className={styles.optional}> (shown on the card)</span>
              </label>
              <textarea
                rows={2}
                placeholder="One or two lines summarising the lesson."
                value={form.description}
                maxLength={220}
                onChange={(e) => update("description", e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label>
                Cover image <span className={styles.optional}>(optional)</span>
              </label>
              {(thumbPreviewUrl || existingThumb) && (
                <div className={styles.thumbPreview}>
                  <img src={thumbPreviewUrl || existingThumb} alt="Cover" />
                  <button
                    type="button"
                    className={styles.removeFile}
                    onClick={() => {
                      handleThumbnailChange(null);
                      setExistingThumb("");
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              <label className={styles.dropzoneThumb}>
                <ImagePlus size={20} />
                <span>{thumbFile ? thumbFile.name : "Add a cover image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) =>
                    handleThumbnailChange(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>

            <div className={styles.field}>
              <label>
                Lesson content
                <span className={styles.optional}> (write it here)</span>
              </label>
              <RichEditor
                value={contentHtml}
                onChange={setContentHtml}
                placeholder="Write the lesson, explanations, examples, and reflections…"
              />
            </div>

            {existingUrls.length > 0 && (
              <div className={styles.field}>
                <label>Current PDFs</label>
                <ul className={styles.fileList}>
                  {existingUrls.map((url, i) => {
                    const name = decodeURIComponent(
                      url.split("/").pop() || `file-${i + 1}.pdf`,
                    );
                    return (
                      <li key={url} className={styles.fileItem}>
                        <FileText size={14} />
                        <span className={styles.fileName}>{name}</span>
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.viewFileLink}
                        >
                          Open
                        </a>
                        <button
                          type="button"
                          className={styles.removeFile}
                          onClick={() => removeExistingUrl(url)}
                        >
                          <X size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className={styles.field}>
              <label>
                {existingUrls.length > 0 ? "Add more PDFs" : "PDF attachments"}
                <span className={styles.optional}> (optional)</span>
              </label>
              <label className={styles.dropzone}>
                <UploadCloud size={22} />
                <span>Click to add PDFs (max 8)</span>
                <input
                  type="file"
                  accept="application/pdf"
                  multiple
                  hidden
                  onChange={(e) => addFiles(e.target.files)}
                />
              </label>

              {newFiles.length > 0 && (
                <ul className={styles.fileList}>
                  {newFiles.map((f, i) => (
                    <li key={`${f.name}-${i}`} className={styles.fileItem}>
                      <FileText size={14} />
                      <span className={styles.fileName}>{f.name}</span>
                      <span className={styles.fileSize}>
                        {prettyBytes(f.size)}
                      </span>
                      <button
                        type="button"
                        className={styles.removeFile}
                        onClick={() => removeNewFile(i)}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
              <button
                type="submit"
                className={styles.primaryBtn}
                disabled={!form.class_id}
              >
                Preview <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {step === "preview" && (
          <div className={styles.form}>
            <p className={styles.previewLabel}>
              Here&apos;s how the lesson card will look to students:
            </p>

            <article className={styles.previewCard}>
              <div className={styles.cardThumb}>
                {previewThumb ? (
                  <img src={previewThumb} alt="" />
                ) : (
                  <div className={styles.cardThumbFallback}>
                    <GraduationCap size={28} />
                  </div>
                )}
              </div>
              <div className={styles.cardBody}>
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
                  {form.title || "Untitled lesson"}
                </h3>
                {form.description && (
                  <p className={styles.cardDesc}>{form.description}</p>
                )}
                <div className={styles.cardMeta}>
                  {hasContent(contentHtml) && (
                    <span className={styles.noteIndicator}>
                      <FileText size={12} /> Lesson
                    </span>
                  )}
                  {totalAttachments > 0 && (
                    <span className={styles.noteIndicator}>
                      <Paperclip size={12} /> {totalAttachments} PDF
                      {totalAttachments > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
            </article>

            {hasContent(contentHtml) && (
              <div className={styles.previewContentBox}>
                <h4>Lesson content preview</h4>
                <div
                  className={styles.previewContentHtml}
                  dangerouslySetInnerHTML={{ __html: contentHtml }}
                />
              </div>
            )}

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
                    {isEdit ? "Save changes" : "Create lesson"}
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
