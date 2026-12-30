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
  CalendarDays,
  MapPin,
  Clock,
  Loader2,
  ImagePlus,
  ArrowLeft,
  ArrowRight,
  Check,
  Users,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function InstructorEventsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [events, setEvents] = useState([]);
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
          .from("view_events")
          .select("*")
          .eq("created_by", auth.user.id)
          .order("starts_at", { ascending: true });
        if (cancelled) return;
        setEvents(list || []);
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

  const refresh = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return;
    const { data } = await supabase
      .from("view_events")
      .select("*")
      .eq("created_by", auth.user.id)
      .order("starts_at", { ascending: true });
    setEvents(data || []);
  };

  const togglePublish = async (ev) => {
    const { error: e } = await supabase
      .from("events")
      .update({ is_published: !ev.is_published })
      .eq("id", ev.id);
    if (e) return setError(e.message);
    await refresh();
  };

  const remove = async (ev) => {
    if (!confirm(`Delete event "${ev.title}"?`)) return;
    const { error: e } = await supabase.from("events").delete().eq("id", ev.id);
    if (e) return setError(e.message);
    setFlash("Event deleted.");
    setTimeout(() => setFlash(""), 2500);
    await refresh();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (filterClass !== "all" && ev.class_id !== filterClass) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        (ev.description || "").toLowerCase().includes(q) ||
        (ev.location || "").toLowerCase().includes(q)
      );
    });
  }, [events, filterClass, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading events…</p>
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
          <Link href="/instructor/lessons" className={styles.ghostBtn}>
            <CalendarDays size={16} /> Lessons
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
            <h1>Upcoming events</h1>
            <p>
              Post activities and events for your class. Students see published
              events.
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
              <Plus size={16} /> New event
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
            <CalendarDays size={32} />
            <h2>No events yet</h2>
            <p>Create your first event to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((ev) => (
              <article key={ev.id} className={styles.card}>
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
                    <span className={styles.classTag}>
                      <School size={12} /> {ev.class_name || "All classes"}
                    </span>
                    <span
                      className={
                        ev.is_published ? styles.badgeLive : styles.badgeDraft
                      }
                    >
                      {ev.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <h3 className={styles.cardTitle}>{ev.title}</h3>
                  {ev.description && (
                    <p className={styles.cardDesc}>{ev.description}</p>
                  )}
                  <div className={styles.cardMeta}>
                    <span className={styles.metaItem}>
                      <CalendarDays size={12} />
                      {new Date(ev.starts_at).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className={styles.metaItem}>
                      <Clock size={12} />
                      {new Date(ev.starts_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {ev.location && (
                      <span className={styles.metaItem}>
                        <MapPin size={12} /> {ev.location}
                      </span>
                    )}
                    {Array.isArray(ev.requirements) &&
                      ev.requirements.length > 0 && (
                        <span className={styles.metaItem}>
                          <CheckCircle2 size={12} /> {ev.requirements.length}{" "}
                          requirement
                          {ev.requirements.length > 1 ? "s" : ""}
                        </span>
                      )}
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => {
                        setEditing(ev);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => togglePublish(ev)}
                    >
                      {ev.is_published ? (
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
                      onClick={() => remove(ev)}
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
          <EventFormModal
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
              setFlash(mode === "edit" ? "Event updated." : "Event created.");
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
function EventFormModal({ classes, existing, supabase, onClose, onSaved }) {
  const isEdit = Boolean(existing);
  const [step, setStep] = useState("form");

  const [form, setForm] = useState({
    class_id: existing?.class_id || "",
    title: existing?.title || "",
    description: existing?.description || "",
    location: existing?.location || "",
    starts_at: existing?.starts_at ? toLocalInput(existing.starts_at) : "",
    ends_at: existing?.ends_at ? toLocalInput(existing.ends_at) : "",
    is_published: existing ? existing.is_published : true,
  });

  const [requirements, setRequirements] = useState(
    Array.isArray(existing?.requirements) ? existing.requirements : [],
  );
  const [reqInput, setReqInput] = useState("");

  const [existingThumb, setExistingThumb] = useState(existing?.cover_url || "");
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

  const addRequirement = () => {
    const v = reqInput.trim();
    if (!v) return;
    if (requirements.includes(v)) {
      setReqInput("");
      return;
    }
    setRequirements((prev) => [...prev, v].slice(0, 12));
    setReqInput("");
  };

  const removeRequirement = (i) =>
    setRequirements((prev) => prev.filter((_, idx) => idx !== i));

  const onReqKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRequirement();
    }
  };

  const validate = () => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.starts_at) return "Start date & time is required.";
    if (form.ends_at && new Date(form.ends_at) < new Date(form.starts_at))
      return "End time cannot be before start time.";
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

      let payload = {
        class_id: form.class_id || null,
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim() || null,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        is_published: form.is_published,
        cover_url: existingThumb || null,
        requirements,
      };

      if (thumbFile) {
        const safe = thumbFile.name.replace(/\s+/g, "-");
        const path = `events/thumb-${Date.now()}-${safe}`;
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

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("events")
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
          .from("events")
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

  const previewThumb = thumbPreviewUrl || existingThumb;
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
            {isEdit ? "Edit event" : "New event"}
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
                placeholder="e.g. Pathfinder Day Camp"
                value={form.title}
                maxLength={140}
                onChange={(e) => update("title", e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label>
                Description <span className={styles.required}>*</span>
              </label>
              <textarea
                rows={3}
                placeholder="What is this event about?"
                value={form.description}
                maxLength={600}
                onChange={(e) => update("description", e.target.value)}
                required
              />
            </div>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label>
                  Starts <span className={styles.required}>*</span>
                </label>
                <input
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={(e) => update("starts_at", e.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label>
                  Ends <span className={styles.optional}>(optional)</span>
                </label>
                <input
                  type="datetime-local"
                  value={form.ends_at}
                  onChange={(e) => update("ends_at", e.target.value)}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label>
                Location <span className={styles.optional}>(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Nairobi Central Church"
                value={form.location}
                maxLength={160}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>

            <div className={styles.field}>
              <label>
                Requirements <span className={styles.optional}>(optional)</span>
              </label>
              <div className={styles.reqEditor}>
                {requirements.map((r, i) => (
                  <span key={`${r}-${i}`} className={styles.reqChip}>
                    {r}
                    <button
                      type="button"
                      className={styles.reqChipRemove}
                      onClick={() => removeRequirement(i)}
                      aria-label={`Remove ${r}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  className={styles.reqInput}
                  placeholder={
                    requirements.length
                      ? "Add another…"
                      : "e.g. Bring a water bottle"
                  }
                  value={reqInput}
                  maxLength={80}
                  onChange={(e) => setReqInput(e.target.value)}
                  onKeyDown={onReqKeyDown}
                  onBlur={addRequirement}
                />
              </div>
              <p className={styles.fieldHint}>
                Press Enter or comma to add. Up to 12 items.
              </p>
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
              Here&apos;s how the event will look:
            </p>

            <article className={styles.previewCard}>
              <div className={styles.cardThumb}>
                {previewThumb ? (
                  <img src={previewThumb} alt="" />
                ) : (
                  <div className={styles.cardThumbFallback}>
                    <CalendarDays size={28} />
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
                  {form.title || "Untitled event"}
                </h3>
                {form.description && (
                  <p className={styles.cardDesc}>{form.description}</p>
                )}
                <div className={styles.cardMeta}>
                  {form.starts_at && (
                    <>
                      <span className={styles.metaItem}>
                        <CalendarDays size={12} />
                        {new Date(form.starts_at).toLocaleDateString(
                          undefined,
                          {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </span>
                      <span className={styles.metaItem}>
                        <Clock size={12} />
                        {new Date(form.starts_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </>
                  )}
                  {form.location && (
                    <span className={styles.metaItem}>
                      <MapPin size={12} /> {form.location}
                    </span>
                  )}
                  {requirements.length > 0 && (
                    <span className={styles.metaItem}>
                      <CheckCircle2 size={12} /> {requirements.length}{" "}
                      requirement
                      {requirements.length > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
            </article>

            {requirements.length > 0 && (
              <div className={styles.previewContentBox}>
                <h4>Requirements</h4>
                <ul className={styles.previewReqList}>
                  {requirements.map((r, i) => (
                    <li key={`${r}-${i}`} className={styles.previewReqItem}>
                      <CheckCircle2 size={13} /> {r}
                    </li>
                  ))}
                </ul>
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
                    {isEdit ? "Save changes" : "Create event"}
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

/* Convert ISO → "YYYY-MM-DDTHH:mm" for datetime-local */
function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
