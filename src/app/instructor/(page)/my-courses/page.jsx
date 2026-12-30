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
  BookOpen,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
//import RichEditor from "../resources/RichEditor";
import styles from "./styles.module.css";
import RichEditor from "../resources/RichEditor";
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

export default function InstructorCoursesPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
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
          .from("view_instructor_courses")
          .select("*")
          .eq("instructor_id", inst.id)
          .order("created_at", { ascending: false });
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

  const refresh = async () => {
    if (!instructor) return;
    const { data } = await supabase
      .from("view_instructor_courses")
      .select("*")
      .eq("instructor_id", instructor.id)
      .order("created_at", { ascending: false });
    setCourses(data || []);
  };

  const togglePublish = async (c) => {
    const { error: e } = await supabase
      .from("courses")
      .update({ is_published: !c.is_published })
      .eq("id", c.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (c) => {
    if (!confirm(`Delete course "${c.title}"?`)) return;
    const { error: e } = await supabase.from("courses").delete().eq("id", c.id);
    if (e) return setError(e.message);
    setFlash("Course deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (filterClass !== "all" && c.class_id !== filterClass) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
      );
    });
  }, [courses, filterClass, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading courses…</p>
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
            <h1>Courses</h1>
            <p>
              Create lessons with a cover, description, content, and optional
              PDFs.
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
              <Plus size={16} /> New course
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
            <BookOpen size={32} />
            <h2>No courses yet</h2>
            <p>Create your first course to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((c) => (
              <article key={c.id} className={styles.card}>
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
                    <span
                      className={
                        c.is_published ? styles.badgeLive : styles.badgeDraft
                      }
                    >
                      {c.is_published ? "Published" : "Draft"}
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

                  <div className={styles.cardActions}>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => {
                        setEditing(c);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => togglePublish(c)}
                    >
                      {c.is_published ? (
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
                      onClick={() => remove(c)}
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
          <CourseFormModal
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
              setFlash(mode === "edit" ? "Course updated." : "Course created.");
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
   FORM MODAL — thumbnail + title + description + content + PDFs
   ============================================================ */
function CourseFormModal({
  instructor,
  classes,
  existing,
  supabase,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(existing);
  const [step, setStep] = useState("form"); // "form" | "preview"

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
  const [removedUrls, setRemovedUrls] = useState([]);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!thumbFile) return setThumbPreviewUrl("");
    const url = URL.createObjectURL(thumbFile);
    setThumbPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbFile]);

  const addFiles = (list) => {
    const incoming = Array.from(list || []).filter(
      (f) =>
        f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
    );
    setNewFiles((prev) => [...prev, ...incoming].slice(0, 8));
  };

  const removeNewFile = (i) =>
    setNewFiles((prev) => prev.filter((_, idx) => idx !== i));

  const removeExistingUrl = (url) => {
    setExistingUrls((prev) => prev.filter((u) => u !== url));
    setRemovedUrls((prev) => [...prev, url]);
  };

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

      // thumbnail
      if (thumbFile) {
        const safe = thumbFile.name.replace(/\s+/g, "-");
        const path = `courses/thumb-${Date.now()}-${safe}`;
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

      // upload new PDFs
      const uploadedUrls = [];
      if (newFiles.length > 0) {
        const tempId = existing?.id || `tmp-${Date.now()}`;
        for (const file of newFiles) {
          const safe = file.name.replace(/\s+/g, "-");
          const path = `courses/${tempId}/${Date.now()}-${safe}`;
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

      const mergedUrls = [...existingUrls, ...uploadedUrls];
      payload.content_urls = mergedUrls;

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("courses")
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
          .from("courses")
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
            {isEdit ? "Edit course" : "New course"}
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
                  : "Pick the class this course is for."}
              </p>
            </div>

            {/* TITLE */}
            <div className={styles.field}>
              <label>
                Title <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Pathfinder Basics"
                value={form.title}
                maxLength={120}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div className={styles.field}>
              <label>
                Short description <span className={styles.required}>*</span>
                <span className={styles.optional}> (shown on the card)</span>
              </label>
              <textarea
                rows={2}
                placeholder="One or two lines summarising the course."
                value={form.description}
                maxLength={220}
                onChange={(e) => update("description", e.target.value)}
                required
              />
            </div>

            {/* THUMBNAIL */}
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
                      setThumbFile(null);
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
                  onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {/* CONTENT */}
            <div className={styles.field}>
              <label>
                Lesson content
                <span className={styles.optional}> (write notes here)</span>
              </label>
              <RichEditor
                value={contentHtml}
                onChange={setContentHtml}
                placeholder="Type the lesson content, notes, or instructions…"
              />
            </div>

            {/* EXISTING PDFs */}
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

            {/* NEW PDFs */}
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
              Here&apos;s how the card will look to students:
            </p>

            <article className={styles.previewCard}>
              <div className={styles.cardThumb}>
                {previewThumb ? (
                  <img src={previewThumb} alt="" />
                ) : (
                  <div className={styles.cardThumbFallback}>
                    <BookOpen size={28} />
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
                  {form.title || "Untitled course"}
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
                    {isEdit ? "Save changes" : "Create course"}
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

// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Plus,
//   X,
//   FileText,
//   Paperclip,
//   Trash2,
//   Eye,
//   EyeOff,
//   ArrowLeft,
//   LogOut,
//   AlertCircle,
//   CheckCircle2,
//   User,
//   BookOpen,
//   UploadCloud,
//   Loader2,
//   School,
//   Pencil,
//   ExternalLink,
// } from "lucide-react";

// import { createClient } from "../../../supabase/client";
// import styles from "./styles.module.css";

// export default function InstructorCoursesPage() {
//   const router = useRouter();
//   const supabase = createClient();

//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [flash, setFlash] = useState("");

//   const [user, setUser] = useState(null);
//   const [instructor, setInstructor] = useState(null);
//   const [allClasses, setAllClasses] = useState([]);
//   const [courses, setCourses] = useState([]);

//   // Modals
//   const [showForm, setShowForm] = useState(false);
//   const [editingCourse, setEditingCourse] = useState(null); // null = create
//   const [viewingCourse, setViewingCourse] = useState(null);

//   /* ---------- Auth + initial load ---------- */
//   useEffect(() => {
//     let cancelled = false;

//     (async () => {
//       try {
//         const { data: auth } = await supabase.auth.getUser();
//         if (!auth?.user) {
//           router.replace("/pages/instructor-login");
//           return;
//         }
//         if (cancelled) return;
//         setUser(auth.user);

//         const { data: inst, error: instErr } = await supabase
//           .from("instructors")
//           .select("id, full_name")
//           .eq("user_id", auth.user.id)
//           .maybeSingle();

//         if (instErr || !inst) {
//           setError("No instructor profile found for this account.");
//           return;
//         }
//         if (cancelled) return;
//         setInstructor(inst);

//         const { data: classesList, error: clsErr } = await supabase
//           .from("classes")
//           .select("id, name, slug")
//           .order("name", { ascending: true });

//         if (clsErr) setError(clsErr.message);
//         if (cancelled) return;
//         setAllClasses(classesList || []);

//         const { data: list, error: cErr } = await supabase
//           .from("view_instructor_courses")
//           .select("*")
//           .eq("instructor_id", inst.id)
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

//   const refreshCourses = async () => {
//     if (!instructor) return;
//     const { data, error } = await supabase
//       .from("view_instructor_courses")
//       .select("*")
//       .eq("instructor_id", instructor.id)
//       .order("created_at", { ascending: false });
//     if (error) {
//       setError(error.message);
//       return;
//     }
//     setCourses(data || []);
//   };

//   const togglePublish = async (course) => {
//     setError("");
//     const { error: upErr } = await supabase
//       .from("courses")
//       .update({ is_published: !course.is_published })
//       .eq("id", course.id);

//     if (upErr) {
//       setError(upErr.message);
//       return;
//     }
//     setCourses((prev) =>
//       prev.map((c) =>
//         c.id === course.id ? { ...c, is_published: !c.is_published } : c,
//       ),
//     );
//     setFlash(
//       course.is_published
//         ? "Course unpublished."
//         : "Course published — students can see it now.",
//     );
//     setTimeout(() => setFlash(""), 2500);
//   };

//   const deleteCourse = async (course) => {
//     if (!confirm(`Delete "${course.title}"? This cannot be undone.`)) return;
//     setError("");
//     const { error: delErr } = await supabase
//       .from("courses")
//       .delete()
//       .eq("id", course.id);

//     if (delErr) {
//       setError(delErr.message);
//       return;
//     }
//     setCourses((prev) => prev.filter((c) => c.id !== course.id));
//     setFlash("Course deleted.");
//     setTimeout(() => setFlash(""), 2500);
//   };

//   const handleSignOut = async () => {
//     await supabase.auth.signOut();
//     router.replace("/pages/instructor-login");
//   };

//   const openCreate = () => {
//     setEditingCourse(null);
//     setShowForm(true);
//   };

//   const openEdit = (course) => {
//     setEditingCourse(course);
//     setShowForm(true);
//   };

//   if (loading) {
//     return (
//       <main className={styles.loadingPage}>
//         <span className={styles.spinner} />
//         <p>Loading your courses…</p>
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
//           <Link href="/home/instructor-profile" className={styles.ghostBtn}>
//             <User size={16} /> Profile
//           </Link>
//           <Link href="/instructor" className={styles.ghostBtn}>
//             <ArrowLeft size={16} /> Dashboard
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
//         {/* HEADER */}
//         <div className={styles.pageHeader}>
//           <div>
//             <h1>My courses</h1>
//             <p>
//               Create, review, and edit the courses you teach. Students see
//               published courses for their class.
//             </p>
//           </div>

//           <button
//             type="button"
//             className={styles.primaryBtn}
//             onClick={openCreate}
//             disabled={allClasses.length === 0}
//           >
//             <Plus size={16} /> New course
//           </button>
//         </div>

//         {/* ALERTS */}
//         {error && (
//           <div className={styles.errorAlert} role="alert">
//             <AlertCircle size={15} /> {error}
//           </div>
//         )}
//         {flash && (
//           <div className={styles.successAlert} role="alert">
//             <CheckCircle2 size={15} /> {flash}
//           </div>
//         )}

//         {/* GRID */}
//         {courses.length === 0 ? (
//           <div className={styles.emptyState}>
//             <BookOpen size={32} />
//             <h2>No courses yet</h2>
//             <p>Create your first course to get started.</p>
//             {allClasses.length > 0 && (
//               <button
//                 type="button"
//                 className={styles.primaryBtn}
//                 onClick={openCreate}
//               >
//                 <Plus size={16} /> Create course
//               </button>
//             )}
//           </div>
//         ) : (
//           <div className={styles.grid}>
//             {courses.map((course) => (
//               <CourseCard
//                 key={course.id}
//                 course={course}
//                 onView={() => setViewingCourse(course)}
//                 onEdit={() => openEdit(course)}
//                 onTogglePublish={() => togglePublish(course)}
//                 onDelete={() => deleteCourse(course)}
//               />
//             ))}
//           </div>
//         )}
//       </div>

//       {/* VIEW MODAL */}
//       <AnimatePresence>
//         {viewingCourse && (
//           <ViewCourseModal
//             course={viewingCourse}
//             onClose={() => setViewingCourse(null)}
//             onEdit={() => {
//               const c = viewingCourse;
//               setViewingCourse(null);
//               openEdit(c);
//             }}
//           />
//         )}
//       </AnimatePresence>

//       {/* CREATE / EDIT MODAL */}
//       <AnimatePresence>
//         {showForm && (
//           <CourseFormModal
//             key={editingCourse?.id || "new"}
//             instructor={instructor}
//             allClasses={allClasses}
//             supabase={supabase}
//             existing={editingCourse}
//             onClose={() => {
//               setShowForm(false);
//               setEditingCourse(null);
//             }}
//             onSaved={async (mode) => {
//               setShowForm(false);
//               setEditingCourse(null);
//               setFlash(mode === "edit" ? "Course updated." : "Course created.");
//               setTimeout(() => setFlash(""), 2500);
//               await refreshCourses();
//             }}
//           />
//         )}
//       </AnimatePresence>
//     </main>
//   );
// }

// /* ============================================================
//    COURSE CARD
// ============================================================ */
// function CourseCard({ course, onView, onEdit, onTogglePublish, onDelete }) {
//   return (
//     <article className={styles.card}>
//       <div className={styles.cardTop}>
//         <span className={styles.classTag}>
//           <School size={12} /> {course.class_name}
//         </span>
//         <span
//           className={course.is_published ? styles.badgeLive : styles.badgeDraft}
//         >
//           {course.is_published ? "Published" : "Draft"}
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

//       <div className={styles.cardActions}>
//         <button type="button" className={styles.ghostBtnSm} onClick={onView}>
//           <Eye size={14} /> View
//         </button>
//         <button type="button" className={styles.ghostBtnSm} onClick={onEdit}>
//           <Pencil size={14} /> Edit
//         </button>
//         <button
//           type="button"
//           className={styles.ghostBtnSm}
//           onClick={onTogglePublish}
//         >
//           {course.is_published ? (
//             <>
//               <EyeOff size={14} /> Unpublish
//             </>
//           ) : (
//             <>
//               <Eye size={14} /> Publish
//             </>
//           )}
//         </button>
//         <button type="button" className={styles.dangerBtnSm} onClick={onDelete}>
//           <Trash2 size={14} />
//         </button>
//       </div>
//     </article>
//   );
// }

// /* ============================================================
//    VIEW MODAL (read-only)
// ============================================================ */
// function ViewCourseModal({ course, onClose, onEdit }) {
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
//           <div className={styles.viewBadges}>
//             <span
//               className={
//                 course.is_published ? styles.badgeLive : styles.badgeDraft
//               }
//             >
//               {course.is_published ? "Published" : "Draft"}
//             </span>
//             <span className={styles.metaMuted}>
//               Created{" "}
//               {course.created_at
//                 ? new Date(course.created_at).toLocaleDateString()
//                 : "—"}
//             </span>
//           </div>

//           <section className={styles.viewSection}>
//             <h3>Description</h3>
//             <p>{course.description}</p>
//           </section>

//           {course.content_text && (
//             <section className={styles.viewSection}>
//               <h3>Written content</h3>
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
//           <button type="button" className={styles.primaryBtn} onClick={onEdit}>
//             <Pencil size={16} /> Edit course
//           </button>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// }

// /* ============================================================
//    CREATE / EDIT MODAL
// ============================================================ */
// function CourseFormModal({
//   instructor,
//   allClasses,
//   supabase,
//   existing, // null = create mode
//   onClose,
//   onSaved,
// }) {
//   const isEdit = Boolean(existing);

//   const [form, setForm] = useState({
//     title: existing?.title || "",
//     description: existing?.description || "",
//     content_text: existing?.content_text || "",
//     class_id: existing?.class_id || "",
//     is_published: existing?.is_published || false,
//   });

//   // existing URLs already saved on the course
//   const [existingUrls, setExistingUrls] = useState(
//     Array.isArray(existing?.content_urls) ? existing.content_urls : [],
//   );

//   // newly added files (not yet uploaded)
//   const [newFiles, setNewFiles] = useState([]);
//   const [saving, setSaving] = useState(false);
//   const [err, setErr] = useState("");

//   const newFilesSize = useMemo(
//     () => newFiles.reduce((s, f) => s + f.size, 0),
//     [newFiles],
//   );

//   const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

//   const addFiles = (list) => {
//     const incoming = Array.from(list || []).filter(
//       (f) =>
//         f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
//     );
//     setNewFiles((prev) => [...prev, ...incoming]);
//   };

//   const removeNewFile = (idx) =>
//     setNewFiles((prev) => prev.filter((_, i) => i !== idx));

//   const removeExistingUrl = (url) =>
//     setExistingUrls((prev) => prev.filter((u) => u !== url));

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setErr("");

//     if (!form.class_id) {
//       setErr("Please choose the class you are submitting this course to.");
//       return;
//     }
//     if (!form.title.trim()) return setErr("Title is required.");
//     if (!form.description.trim())
//       return setErr("A short description is required.");
//     if (
//       !form.content_text.trim() &&
//       existingUrls.length === 0 &&
//       newFiles.length === 0
//     )
//       return setErr("Add written content or at least one PDF.");

//     setSaving(true);

//     try {
//       /* ---------- CREATE ---------- */
//       if (!isEdit) {
//         const { data: created, error: createErr } = await supabase
//           .from("courses")
//           .insert({
//             instructor_id: instructor.id,
//             class_id: form.class_id,
//             title: form.title.trim(),
//             description: form.description.trim(),
//             content_text: form.content_text.trim() || null,
//             content_urls: [],
//             is_published: form.is_published,
//           })
//           .select()
//           .single();

//         if (createErr) {
//           setErr(createErr.message);
//           return;
//         }

//         const uploaded = await uploadFiles(created.id, newFiles);
//         if (uploaded.error) {
//           setErr(uploaded.error);
//           return;
//         }

//         if (uploaded.urls.length > 0) {
//           const { error: upRowErr } = await supabase
//             .from("courses")
//             .update({ content_urls: uploaded.urls })
//             .eq("id", created.id);
//           if (upRowErr) {
//             setErr(
//               `Course created, but links were not saved: ${upRowErr.message}`,
//             );
//             return;
//           }
//         }

//         await onSaved("create");
//         return;
//       }

//       /* ---------- EDIT ---------- */
//       const uploaded = await uploadFiles(existing.id, newFiles);
//       if (uploaded.error) {
//         setErr(uploaded.error);
//         return;
//       }

//       const mergedUrls = [...existingUrls, ...uploaded.urls];

//       const { error: upErr } = await supabase
//         .from("courses")
//         .update({
//           class_id: form.class_id,
//           title: form.title.trim(),
//           description: form.description.trim(),
//           content_text: form.content_text.trim() || null,
//           content_urls: mergedUrls,
//           is_published: form.is_published,
//         })
//         .eq("id", existing.id);

//       if (upErr) {
//         setErr(upErr.message);
//         return;
//       }

//       await onSaved("edit");
//     } catch (error) {
//       console.error(error);
//       setErr("Something went wrong. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const uploadFiles = async (courseId, fileList) => {
//     const urls = [];
//     for (const file of fileList) {
//       const path = `${courseId}/${Date.now()}-${file.name.replace(
//         /\s+/g,
//         "-",
//       )}`;
//       const { error: upErr } = await supabase.storage
//         .from("course-files")
//         .upload(path, file, {
//           contentType: file.type || "application/pdf",
//           upsert: false,
//         });

//       if (upErr) {
//         return { error: `Upload failed: ${upErr.message}`, urls: [] };
//       }

//       const { data: pub } = supabase.storage
//         .from("course-files")
//         .getPublicUrl(path);
//       urls.push(pub.publicUrl);
//     }
//     return { urls };
//   };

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
//           <h2>{isEdit ? "Edit course" : "Create course"}</h2>
//           <button
//             type="button"
//             className={styles.closeBtn}
//             onClick={onClose}
//             aria-label="Close"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         {err && (
//           <div className={styles.errorAlert} role="alert">
//             <AlertCircle size={15} /> {err}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className={styles.form}>
//           {/* CLASS */}
//           <div className={styles.field}>
//             <label>
//               Class <span className={styles.required}>*</span>
//             </label>
//             <div className={styles.classPicker}>
//               {allClasses.map((c) => {
//                 const active = form.class_id === c.id;
//                 return (
//                   <button
//                     key={c.id}
//                     type="button"
//                     className={`${styles.classChip} ${
//                       active ? styles.classChipActive : ""
//                     }`}
//                     onClick={() => update("class_id", c.id)}
//                     aria-pressed={active}
//                   >
//                     <School size={13} /> {c.name}
//                   </button>
//                 );
//               })}
//             </div>
//             <p className={styles.fieldHint}>
//               {form.class_id
//                 ? `Submitting to: ${
//                     allClasses.find((c) => c.id === form.class_id)?.name
//                   }`
//                 : "Pick the class you are submitting this course to."}
//             </p>
//           </div>

//           {/* TITLE */}
//           <div className={styles.field}>
//             <label>
//               Course title <span className={styles.required}>*</span>
//             </label>
//             <input
//               type="text"
//               placeholder="e.g. Pathfinder Basics"
//               value={form.title}
//               onChange={(e) => update("title", e.target.value)}
//               maxLength={80}
//               required
//             />
//           </div>

//           {/* DESCRIPTION */}
//           <div className={styles.field}>
//             <label>
//               Short description <span className={styles.required}>*</span>
//               <span className={styles.optional}> (shown on the card)</span>
//             </label>
//             <textarea
//               rows={2}
//               placeholder="A one- or two-line summary of what the course covers."
//               value={form.description}
//               onChange={(e) => update("description", e.target.value)}
//               maxLength={220}
//               required
//             />
//           </div>

//           {/* WRITTEN CONTENT */}
//           <div className={styles.field}>
//             <label>
//               Written content{" "}
//               <span className={styles.optional}>(optional)</span>
//             </label>
//             <textarea
//               rows={6}
//               placeholder="Type the course content, notes, or instructions here."
//               value={form.content_text}
//               onChange={(e) => update("content_text", e.target.value)}
//             />
//           </div>

//           {/* EXISTING PDFs (edit mode only) */}
//           {isEdit && existingUrls.length > 0 && (
//             <div className={styles.field}>
//               <label>Current PDFs</label>
//               <ul className={styles.fileList}>
//                 {existingUrls.map((url, i) => {
//                   const name = decodeURIComponent(
//                     url.split("/").pop() || `file-${i + 1}.pdf`,
//                   );
//                   return (
//                     <li key={url} className={styles.fileItem}>
//                       <FileText size={14} />
//                       <span className={styles.fileName}>{name}</span>
//                       <a
//                         href={url}
//                         target="_blank"
//                         rel="noreferrer"
//                         className={styles.viewFileLink}
//                       >
//                         Open
//                       </a>
//                       <button
//                         type="button"
//                         className={styles.removeFile}
//                         onClick={() => removeExistingUrl(url)}
//                         aria-label={`Remove ${name}`}
//                       >
//                         <X size={14} />
//                       </button>
//                     </li>
//                   );
//                 })}
//               </ul>
//               <p className={styles.fileHint}>
//                 Removing a PDF here removes it from the course.
//               </p>
//             </div>
//           )}

//           {/* NEW PDF UPLOAD */}
//           <div className={styles.field}>
//             <label>
//               {isEdit ? "Add more PDFs" : "PDF attachments"}{" "}
//               <span className={styles.optional}>(optional)</span>
//             </label>
//             <label className={styles.dropzone}>
//               <UploadCloud size={22} />
//               <span>Click to add PDFs</span>
//               <input
//                 type="file"
//                 accept="application/pdf"
//                 multiple
//                 onChange={(e) => addFiles(e.target.files)}
//                 hidden
//               />
//             </label>

//             {newFiles.length > 0 && (
//               <ul className={styles.fileList}>
//                 {newFiles.map((f, i) => (
//                   <li key={`${f.name}-${i}`} className={styles.fileItem}>
//                     <FileText size={14} />
//                     <span className={styles.fileName}>{f.name}</span>
//                     <span className={styles.fileSize}>
//                       {(f.size / 1024 / 1024).toFixed(2)} MB
//                     </span>
//                     <button
//                       type="button"
//                       className={styles.removeFile}
//                       onClick={() => removeNewFile(i)}
//                       aria-label={`Remove ${f.name}`}
//                     >
//                       <X size={14} />
//                     </button>
//                   </li>
//                 ))}
//               </ul>
//             )}

//             {newFiles.length > 0 && (
//               <p className={styles.fileHint}>
//                 Total: {(newFilesSize / 1024 / 1024).toFixed(2)} MB
//               </p>
//             )}
//           </div>

//           {/* PUBLISH */}
//           <label className={styles.checkboxRow}>
//             <input
//               type="checkbox"
//               checked={form.is_published}
//               onChange={(e) => update("is_published", e.target.checked)}
//             />
//             <span>
//               {isEdit
//                 ? "Published (students can see it)"
//                 : "Publish immediately (students can see it)"}
//             </span>
//           </label>

//           {/* ACTIONS */}
//           <div className={styles.modalActions}>
//             <button
//               type="button"
//               className={styles.ghostBtn}
//               onClick={onClose}
//               disabled={saving}
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               className={styles.primaryBtn}
//               disabled={saving || !form.class_id}
//             >
//               {saving ? (
//                 <>
//                   <Loader2 size={16} className={styles.spin} /> Saving…
//                 </>
//               ) : isEdit ? (
//                 <>Save changes</>
//               ) : (
//                 <>Create course</>
//               )}
//             </button>
//           </div>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// }
