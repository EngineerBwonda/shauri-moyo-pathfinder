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
  Music,
  Image as ImageIcon,
  Video,
  FileArchive,
  Loader2,
  UploadCloud,
  ExternalLink,
  Search,
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import RichEditor from "./RichEditor";
import styles from "./styles.module.css";

function iconForType(type = "") {
  const fileType = typeof type === "string" ? type : "";
  if (fileType.startsWith("audio/")) return <Music size={28} />;
  if (fileType.startsWith("video/")) return <Video size={28} />;
  if (fileType.startsWith("image/")) return <ImageIcon size={28} />;
  if (fileType.includes("pdf")) return <FileText size={28} />;
  if (
    fileType.includes("zip") ||
    fileType.includes("compressed") ||
    fileType.includes("tar")
  )
    return <FileArchive size={28} />;
  return <FileText size={28} />;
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

function htmlToExcerpt(html, len = 140) {
  if (typeof window === "undefined") return "";
  const tmp = document.createElement("div");
  tmp.innerHTML = html || "";
  const txt = tmp.textContent || "";
  return txt.length > len ? txt.slice(0, len) + "…" : txt;
}

function hasContent(html) {
  return Boolean(html && html.trim() && html !== "<p></p>");
}

export default function InstructorResourcesPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [resources, setResources] = useState([]);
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
          .from("view_instructor_resources")
          .select("*")
          .eq("instructor_id", inst.id)
          .order("created_at", { ascending: false });
        if (cancelled) return;
        setResources(list || []);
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

  const refresh = async () => {
    if (!instructor) return;
    const { data } = await supabase
      .from("view_instructor_resources")
      .select("*")
      .eq("instructor_id", instructor.id)
      .order("created_at", { ascending: false });
    setResources(data || []);
  };

  const togglePublish = async (r) => {
    const { error: e } = await supabase
      .from("resources")
      .update({ is_published: !r.is_published })
      .eq("id", r.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (r) => {
    if (!confirm(`Delete resource "${r.title}"?`)) return;
    const { error: e } = await supabase
      .from("resources")
      .delete()
      .eq("id", r.id);
    if (e) return setError(e.message);
    setFlash("Resource deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (filterClass !== "all" && r.class_id !== filterClass) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q) ||
        (r.file_name || "").toLowerCase().includes(q)
      );
    });
  }, [resources, filterClass, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading resources…</p>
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
          <button className={styles.ghostBtn} onClick={handleSignOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Resources</h1>
            <p>Post files, notes, or both — all in one card.</p>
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
              <Plus size={16} /> New resource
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
            <UploadCloud size={32} />
            <h2>No resources yet</h2>
            <p>Upload your first resource to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((r) => {
              const icon = iconForType(r.file_type);
              return (
                <article key={r.id} className={styles.card}>
                  <div className={styles.cardThumb}>
                    {r.thumbnail_url ? (
                      <img src={r.thumbnail_url} alt="" />
                    ) : (
                      <div className={styles.cardThumbFallback}>
                        {icon}
                      </div>
                    )}
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.cardTop}>
                      <span className={styles.classTag}>
                        <School size={12} /> {r.class_name}
                      </span>
                      <span
                        className={
                          r.is_published ? styles.badgeLive : styles.badgeDraft
                        }
                      >
                        {r.is_published ? "Published" : "Draft"}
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

                    <div className={styles.cardActions}>
                      {r.file_url && (
                        <a
                          href={r.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.ghostBtnSm}
                        >
                          <ExternalLink size={14} /> Open
                        </a>
                      )}
                      <button
                        className={styles.ghostBtnSm}
                        onClick={() => {
                          setEditing(r);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        className={styles.ghostBtnSm}
                        onClick={() => togglePublish(r)}
                      >
                        {r.is_published ? (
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
                        onClick={() => remove(r)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <ResourceFormModal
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
                mode === "edit" ? "Resource updated." : "Resource posted.",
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
   FORM MODAL — file OR note OR both, then preview, then post
============================================================ */
function ResourceFormModal({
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

  const [existingFile, setExistingFile] = useState(
    existing?.file_url
      ? {
          url: existing.file_url,
          name: existing.file_name,
          type: existing.file_type,
          size: existing.file_size,
        }
      : null,
  );
  const [existingThumb, setExistingThumb] = useState(
    existing?.thumbnail_url || "",
  );
  const [contentHtml, setContentHtml] = useState(existing?.content_html || "");

  const [file, setFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [thumbPreviewUrl, setThumbPreviewUrl] = useState("");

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

  const validate = () => {
    if (!form.class_id) return "Please choose a class.";
    if (!form.title.trim()) return "Title is required.";
    const hasFile = file || existingFile;
    if (!hasFile && !hasContent(contentHtml))
      return "Add a file OR write content.";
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
        description: form.description.trim() || null,
        is_published: form.is_published,
        thumbnail_url: existingThumb || null,
        content_html: hasContent(contentHtml) ? contentHtml : null,
      };

      // upload thumbnail
      if (thumbFile) {
        const safe = thumbFile.name.replace(/\s+/g, "-");
        const path = `resources/thumb-${Date.now()}-${safe}`;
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
        payload.thumbnail_url = pub.publicUrl;
      }

      // upload file
      if (file) {
        const safe = file.name.replace(/\s+/g, "-");
        const path = `resources/${Date.now()}-${safe}`;
        const { error: fErr } = await supabase.storage
          .from("class-resources")
          .upload(path, file, {
            contentType: file.type || "application/octet-stream",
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
        payload = {
          ...payload,
          file_url: pub.publicUrl,
          file_name: file.name,
          file_type: file.type || "application/octet-stream",
          file_size: file.size,
        };
      } else if (!existingFile && hasContent(contentHtml)) {
        // note-only — file_url column is not null in schema, so set a placeholder
        // If your schema allows NULL, remove this block and set file_url: null.
        payload.file_url = existing?.file_url || "note-only";
      }

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("resources")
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
          .from("resources")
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
  const previewFileName = file?.name || existingFile?.name || "";
  const previewFileType = file?.type || existingFile?.type || "";
  const previewFileSize = file?.size || existingFile?.size || 0;
  const previewClass = classes.find((c) => c.id === form.class_id)?.name || "—";
  const previewIcon = iconForType(previewFileType);
  const notePreviewText = (() => {
    if (typeof window === "undefined") return "";
    const tmp = document.createElement("div");
    tmp.innerHTML = contentHtml || "";
    return tmp.textContent || "";
  })();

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
            {isEdit ? "Edit resource" : "New resource"}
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
            </div>

            {/* TITLE */}
            <div className={styles.field}>
              <label>
                Title <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Pathfinder Law explained"
                value={form.title}
                maxLength={140}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div className={styles.field}>
              <label>
                Short description{" "}
                <span className={styles.optional}>(optional)</span>
              </label>
              <textarea
                rows={2}
                placeholder="A one-line summary shown on the card."
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>

            {/* THUMBNAIL */}
            <div className={styles.field}>
              <label>
                Thumbnail <span className={styles.optional}>(optional)</span>
              </label>
              {(thumbPreviewUrl || existingThumb) && (
                <div className={styles.thumbPreview}>
                  <img src={thumbPreviewUrl || existingThumb} alt="Thumbnail" />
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
                <span>
                  {thumbFile ? thumbFile.name : "Add a thumbnail image"}
                </span>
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

            {/* FILE */}
            <div className={styles.field}>
              <label>
                File{" "}
                <span className={styles.optional}>
                  (optional — mp3, pdf, video, …)
                </span>
              </label>
              {existingFile && (
                <div className={styles.existingFile}>
                  <FileText size={14} />
                  <a
                    href={existingFile.url}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.existingFileName}
                  >
                    {existingFile.name || "Current file"}
                  </a>
                  {existingFile.size ? (
                    <span className={styles.fileSize}>
                      {prettyBytes(existingFile.size)}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className={styles.removeFile}
                    onClick={() => setExistingFile(null)}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              <label className={styles.dropzone}>
                <UploadCloud size={22} />
                <span>
                  {file
                    ? `${file.name} · ${prettyBytes(file.size)}`
                    : "Choose a file"}
                </span>
                <input
                  type="file"
                  hidden
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {/* CONTENT (rich text) */}
            <div className={styles.field}>
              <label>
                Content{" "}
                <span className={styles.optional}>
                  (optional — write notes here)
                </span>
              </label>
              <RichEditor
                value={contentHtml}
                onChange={setContentHtml}
                placeholder="Write lesson notes, explanations, or instructions…"
              />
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
                    {previewIcon}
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
                <h3 className={styles.cardTitle}>{form.title || "Untitled"}</h3>
                {form.description && (
                  <p className={styles.cardDesc}>{form.description}</p>
                )}
                <div className={styles.cardMeta}>
                  {previewFileName && (
                    <span className={styles.fileName}>{previewFileName}</span>
                  )}
                  {previewFileSize ? (
                    <span className={styles.fileSize}>
                      {prettyBytes(previewFileSize)}
                    </span>
                  ) : null}
                  {hasContent(contentHtml) && (
                    <span className={styles.noteIndicator}>
                      <FileText size={12} /> Note
                    </span>
                  )}
                </div>
              </div>
            </article>

            {hasContent(contentHtml) && (
              <div className={styles.previewContentBox}>
                <h4>Content preview</h4>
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
                    {isEdit ? "Save changes" : "Post resource"}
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
