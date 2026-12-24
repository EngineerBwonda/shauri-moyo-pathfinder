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
  BrainCircuit,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
  Users,
  ListChecks,
  ChevronLeft,
  Clock,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

const OPTION_KEYS = ["a", "b", "c", "d"];
const MIN_QUESTIONS = 5; // minimum questions required to publish a set

/* Total-time presets (seconds) for the whole set */
const TIME_PRESETS = [
  { label: "No limit", value: null },
  { label: "30 sec", value: 30 },
  { label: "60 sec", value: 60 },
  { label: "90 sec", value: 90 },
  { label: "120 sec", value: 120 },
  { label: "150 sec", value: 150 },
  { label: "200 sec", value: 200 },
];

export default function InstructorPbePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const [classes, setClasses] = useState([]);
  const [sets, setSets] = useState([]);
  const [query, setQuery] = useState("");

  const [activeSet, setActiveSet] = useState(null);
  const [showSetForm, setShowSetForm] = useState(false);
  const [editingSet, setEditingSet] = useState(null);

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

        await loadSets(auth.user.id);
      } catch (err) {
        console.error(err);
        setError("Unable to load question sets.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  const loadSets = async (userId) => {
    const { data } = await supabase
      .from("view_pbe_sets")
      .select("*")
      .eq("created_by", userId)
      .order("created_at", { ascending: false });
    setSets(data || []);
  };

  const refreshSets = async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (auth?.user) await loadSets(auth.user.id);
  };

  const togglePublish = async (s) => {
    const { error: e } = await supabase
      .from("pbe_sets")
      .update({ is_published: !s.is_published })
      .eq("id", s.id);
    if (e) return setError(e.message);
    await refreshSets();
    if (activeSet?.id === s.id) {
      setActiveSet({ ...activeSet, is_published: !s.is_published });
    }
  };

  const removeSet = async (s) => {
    if (
      !confirm(
        `Delete set "${s.title || "Untitled set"}" and all its questions?`,
      )
    )
      return;
    const { error: e } = await supabase
      .from("pbe_sets")
      .delete()
      .eq("id", s.id);
    if (e) return setError(e.message);
    setFlash("Set deleted.");
    setTimeout(() => setFlash(""), 2500);
    if (activeSet?.id === s.id) setActiveSet(null);
    await refreshSets();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sets;
    return sets.filter(
      (s) =>
        (s.title || "").toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q),
    );
  }, [sets, query]);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading sets…</p>
      </main>
    );
  }

  if (activeSet) {
    return (
      <QuestionManager
        set={activeSet}
        onBack={() => setActiveSet(null)}
        onSetUpdated={async () => {
          await refreshSets();
          const { data } = await supabase
            .from("view_pbe_sets")
            .select("*")
            .eq("id", activeSet.id)
            .maybeSingle();
          if (data) setActiveSet(data);
        }}
        supabase={supabase}
        error={error}
        setError={setError}
      />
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
          <Link href="/instructor/courses" className={styles.ghostBtn}>
            <School size={16} /> Courses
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
      </header>

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <h1>
              <BrainCircuit size={24} /> Pathfinder Bible Experience
            </h1>
            <p>
              Create question sets. Each set needs at least{" "}
              <strong>{MIN_QUESTIONS} questions</strong> before publishing.
            </p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.searchBox}>
              <Search size={14} />
              <input
                placeholder="Search sets…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              className={styles.primaryBtn}
              onClick={() => {
                setEditingSet(null);
                setShowSetForm(true);
              }}
            >
              <Plus size={16} /> New set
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
            <ListChecks size={32} />
            <h2>No sets yet</h2>
            <p>Create your first question set to get started.</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map((s) => {
              const ready = s.question_count >= MIN_QUESTIONS;
              return (
                <article key={s.id} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.classTag}>
                      <School size={12} /> {s.class_name || "All classes"}
                    </span>
                    <span
                      className={
                        s.is_published ? styles.badgeLive : styles.badgeDraft
                      }
                    >
                      {s.is_published ? "Published" : "Draft"}
                    </span>
                  </div>

                  <h3 className={styles.cardTitle}>
                    {s.title || (
                      <em className={styles.untitled}>Untitled set</em>
                    )}
                  </h3>
                  {s.description && (
                    <p className={styles.cardDesc}>{s.description}</p>
                  )}

                  <div className={styles.cardMeta}>
                    <span
                      className={`${styles.metaItem} ${ready ? styles.metaReady : styles.metaNotReady}`}
                    >
                      <ListChecks size={12} /> {s.question_count} question
                      {s.question_count === 1 ? "" : "s"}
                      {!ready &&
                        ` · need ${MIN_QUESTIONS - s.question_count} more`}
                    </span>
                    {s.time_limit_secs != null && (
                      <span className={styles.metaItem}>
                        <Clock size={12} /> {Math.min(s.time_limit_secs, 200)}{" "}
                        sec
                      </span>
                    )}
                  </div>

                  <div className={styles.cardActions}>
                    <button
                      className={styles.primaryBtnSm}
                      onClick={() => setActiveSet(s)}
                    >
                      <ListChecks size={14} /> Questions
                    </button>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => {
                        setEditingSet(s);
                        setShowSetForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => togglePublish(s)}
                      disabled={!ready && !s.is_published}
                      title={
                        !ready
                          ? `Add ${MIN_QUESTIONS - s.question_count} more questions to publish`
                          : ""
                      }
                    >
                      {s.is_published ? (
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
                      onClick={() => removeSet(s)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showSetForm && (
          <SetFormModal
            key={editingSet?.id || "new"}
            classes={classes}
            existing={editingSet}
            supabase={supabase}
            onClose={() => {
              setShowSetForm(false);
              setEditingSet(null);
            }}
            onSaved={async (mode) => {
              setShowSetForm(false);
              setEditingSet(null);
              setFlash(
                mode === "edit"
                  ? "Set updated."
                  : "Set created. Now add questions.",
              );
              setTimeout(() => setFlash(""), 2500);
              await refreshSets();
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/* ============================================================
   SET FORM MODAL
   ============================================================ */
function SetFormModal({ classes, existing, supabase, onClose, onSaved }) {
  const isEdit = Boolean(existing);
  const [form, setForm] = useState({
    class_id: existing?.class_id || "",
    title: existing?.title || "",
    description: existing?.description || "",
    time_limit_secs:
      existing?.time_limit_secs != null
        ? Math.min(existing.time_limit_secs, 200)
        : null,
    is_published: existing ? existing.is_published : false,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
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
        title: form.title.trim() || null,
        description: form.description.trim() || null,
        time_limit_secs:
          form.time_limit_secs == null
            ? null
            : Math.max(1, Math.min(form.time_limit_secs, 200)),
        is_published: isEdit ? form.is_published : false,
      };

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("pbe_sets")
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
          .from("pbe_sets")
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
      setErr("Something went wrong.");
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
          <h2>{isEdit ? "Edit set" : "New question set"}</h2>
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

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>
              Class{" "}
              <span className={styles.optional}>
                (leave blank for all classes)
              </span>
            </label>
            <div className={styles.classPicker}>
              <button
                type="button"
                className={`${styles.classChip} ${!form.class_id ? styles.classChipActive : ""}`}
                onClick={() => update("class_id", "")}
              >
                <Users size={13} /> All classes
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
            <p className={styles.fieldHint}>
              {form.class_id
                ? `Only students in ${classes.find((c) => c.id === form.class_id)?.name} will see this set.`
                : "Every Pathfinder in every class will see this set."}
            </p>
          </div>

          <div className={styles.field}>
            <label>
              Title <span className={styles.optional}>(optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Sabbath School Quiz — March"
              value={form.title}
              maxLength={140}
              onChange={(e) => update("title", e.target.value)}
            />
            <p className={styles.fieldHint}>
              Leave blank and the set will show as &ldquo;Untitled set&rdquo;.
            </p>
          </div>

          <div className={styles.field}>
            <label>
              Description <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="Short description shown on the set card"
              value={form.description}
              maxLength={300}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label>
              <Clock
                size={13}
                style={{ verticalAlign: "-2px", marginRight: 4 }}
              />
              Total time for the whole set
              <span className={styles.optional}> (optional)</span>
            </label>
            <div className={styles.timePicker}>
              {TIME_PRESETS.map((p) => {
                const active = form.time_limit_secs === p.value;
                return (
                  <button
                    key={String(p.value)}
                    type="button"
                    className={`${styles.timeChip} ${active ? styles.timeChipActive : ""}`}
                    onClick={() => update("time_limit_secs", p.value)}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <p className={styles.fieldHint}>
              Students get this much time to finish all questions in the set.
              The clock runs across every question — not per question.
            </p>
          </div>

          {isEdit && (
            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => update("is_published", e.target.checked)}
              />
              <span>Publish set (students can play it)</span>
            </label>
          )}
          {!isEdit && (
            <p className={styles.fieldHint}>
              New sets start as drafts. Add at least {MIN_QUESTIONS} questions,
              then publish from the card.
            </p>
          )}

          <div className={styles.modalActions}>
            <button type="button" className={styles.ghostBtn} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className={styles.spin} /> Saving…
                </>
              ) : (
                <>
                  <Check size={16} /> {isEdit ? "Save changes" : "Create set"}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/* ============================================================
   QUESTION MANAGER (per set)
   ============================================================ */
function QuestionManager({
  set,
  onBack,
  onSetUpdated,
  supabase,
  error,
  setError,
}) {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [set.id]);

  const loadQuestions = async () => {
    setLoading(true);
    const { data, error: e } = await supabase
      .from("view_pbe_questions")
      .select("*")
      .eq("set_id", set.id)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });
    if (e) setError(e.message);
    setQuestions(data || []);
    setLoading(false);
  };

  const remove = async (q) => {
    if (!confirm("Delete this question?")) return;
    const { error: e } = await supabase
      .from("pbe_questions")
      .delete()
      .eq("id", q.id);
    if (e) return setError(e.message);
    await loadQuestions();
    await onSetUpdated();
  };

  const toggleSetPublish = async () => {
    setPublishing(true);
    setError("");
    const { error: publishError } = await supabase
      .from("pbe_sets")
      .update({ is_published: !set.is_published })
      .eq("id", set.id);
    if (publishError) {
      setError(publishError.message);
      setPublishing(false);
      return;
    }
    await onSetUpdated();
    setPublishing(false);
  };

  const ready = questions.length >= MIN_QUESTIONS;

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
          <button className={styles.ghostBtn} onClick={onBack}>
            <ChevronLeft size={16} /> Back to sets
          </button>
        </div>
      </header>

      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <button className={styles.backLink} onClick={onBack}>
              <ChevronLeft size={14} /> All sets
            </button>
            <h1>
              {set.title || <em className={styles.untitled}>Untitled set</em>}
            </h1>
            <p>
              {set.class_name || "All classes"} ·{" "}
              <strong>{questions.length}</strong> question
              {questions.length === 1 ? "" : "s"}
              {set.time_limit_secs != null && (
                <>
                  {" "}
                  · <Clock size={12} style={{ verticalAlign: "-1px" }} />{" "}
                  {Math.min(set.time_limit_secs, 200)} sec
                </>
              )}
              {!ready && (
                <span className={styles.needMore}>
                  {" "}
                  — need {MIN_QUESTIONS - questions.length} more to publish
                </span>
              )}
            </p>
          </div>

          <div className={styles.headerActions}>
            {(ready || set.is_published) && (
              <button
                className={
                  set.is_published ? styles.ghostBtn : styles.primaryBtn
                }
                onClick={toggleSetPublish}
                disabled={publishing}
              >
                {set.is_published ? (
                  <>
                    <EyeOff size={16} />{" "}
                    {publishing ? "Unpublishing…" : "Unpublish"}
                  </>
                ) : (
                  <>
                    <Eye size={16} /> {publishing ? "Publishing…" : "Publish"}
                  </>
                )}
              </button>
            )}
            <button
              className={styles.primaryBtn}
              onClick={() => {
                setEditing(null);
                setShowForm(true);
              }}
            >
              <Plus size={16} /> Add question
            </button>
          </div>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {loading ? (
          <div className={styles.loadingPage}>
            <span className={styles.spinner} />
            <p>Loading questions…</p>
          </div>
        ) : questions.length === 0 ? (
          <div className={styles.emptyState}>
            <BrainCircuit size={32} />
            <h2>No questions in this set</h2>
            <p>Add at least {MIN_QUESTIONS} questions to publish this set.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {questions.map((q, i) => (
              <article key={q.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.qNum}>Q{i + 1}</span>
                  <div className={styles.cardTopActions}>
                    <button
                      className={styles.ghostBtnSm}
                      onClick={() => {
                        setEditing(q);
                        setShowForm(true);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      className={styles.dangerBtnSm}
                      onClick={() => remove(q)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <h3 className={styles.cardTitle}>{q.question}</h3>

                <div className={styles.optionsPreview}>
                  {OPTION_KEYS.map((k) =>
                    q[`option_${k}`] ? (
                      <span
                        key={k}
                        className={`${styles.optionPill} ${
                          q.correct_option === k ? styles.optionCorrect : ""
                        }`}
                      >
                        {k.toUpperCase()}. {q[`option_${k}`]}
                      </span>
                    ) : null,
                  )}
                </div>

                {q.explanation && (
                  <p className={styles.explanation}>
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <QuestionFormModal
            key={editing?.id || "new"}
            setId={set.id}
            existing={editing}
            nextPosition={questions.length}
            supabase={supabase}
            onClose={() => {
              setShowForm(false);
              setEditing(null);
            }}
            onSaved={async () => {
              setShowForm(false);
              setEditing(null);
              await loadQuestions();
              await onSetUpdated();
            }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

/* ============================================================
   QUESTION FORM MODAL
   ============================================================ */
function QuestionFormModal({
  setId,
  existing,
  nextPosition,
  supabase,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(existing);
  const [form, setForm] = useState({
    question: existing?.question || "",
    option_a: existing?.option_a || "",
    option_b: existing?.option_b || "",
    option_c: existing?.option_c || "",
    option_d: existing?.option_d || "",
    correct_option: existing?.correct_option || "a",
    explanation: existing?.explanation || "",
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    if (!form.question.trim()) return "Question text is required.";
    if (!form.option_a.trim() || !form.option_b.trim())
      return "Options A and B are required.";
    const chosen = form[`option_${form.correct_option}`];
    if (!chosen?.trim())
      return `Option ${form.correct_option.toUpperCase()} is marked correct but is empty.`;
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const v = validate();
    if (v) return setErr(v);
    setSaving(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth?.user) {
        setErr("Session expired.");
        setSaving(false);
        return;
      }

      const payload = {
        question: form.question.trim(),
        option_a: form.option_a.trim(),
        option_b: form.option_b.trim(),
        option_c: form.option_c.trim() || null,
        option_d: form.option_d.trim() || null,
        correct_option: form.correct_option,
        explanation: form.explanation.trim() || null,
      };

      if (isEdit) {
        const { error: upErr } = await supabase
          .from("pbe_questions")
          .update(payload)
          .eq("id", existing.id);
        if (upErr) {
          setErr(upErr.message);
          setSaving(false);
          return;
        }
      } else {
        const { error: insErr } = await supabase
          .from("pbe_questions")
          .insert({
            ...payload,
            set_id: setId,
            created_by: auth.user.id,
            position: nextPosition,
          });
        if (insErr) {
          setErr(insErr.message);
          setSaving(false);
          return;
        }
      }
      await onSaved();
    } catch (e) {
      console.error(e);
      setErr("Something went wrong.");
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
          <h2>{isEdit ? "Edit question" : "Add question"}</h2>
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

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>
              Question <span className={styles.required}>*</span>
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Who led the Israelites out of Egypt?"
              value={form.question}
              maxLength={400}
              onChange={(e) => update("question", e.target.value)}
              required
            />
          </div>

          {OPTION_KEYS.map((k) => (
            <div className={styles.field} key={k}>
              <label>
                Option {k.toUpperCase()}
                {k === "a" || k === "b" ? (
                  <span className={styles.required}> *</span>
                ) : (
                  <span className={styles.optional}> (optional)</span>
                )}
              </label>
              <div className={styles.optionInputRow}>
                <input
                  type="text"
                  placeholder={`Answer ${k.toUpperCase()}`}
                  value={form[`option_${k}`]}
                  maxLength={200}
                  onChange={(e) => update(`option_${k}`, e.target.value)}
                  required={k === "a" || k === "b"}
                />
                <button
                  type="button"
                  className={`${styles.correctToggle} ${
                    form.correct_option === k ? styles.correctToggleActive : ""
                  }`}
                  onClick={() => update("correct_option", k)}
                >
                  <Check size={14} />
                  {form.correct_option === k ? "Correct" : "Set"}
                </button>
              </div>
            </div>
          ))}

          <div className={styles.field}>
            <label>
              Explanation <span className={styles.optional}>(optional)</span>
            </label>
            <textarea
              rows={2}
              placeholder="Shown after answering"
              value={form.explanation}
              maxLength={400}
              onChange={(e) => update("explanation", e.target.value)}
            />
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.ghostBtn} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className={styles.primaryBtn}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className={styles.spin} /> Saving…
                </>
              ) : (
                <>
                  <Check size={16} /> {isEdit ? "Save changes" : "Add question"}
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
