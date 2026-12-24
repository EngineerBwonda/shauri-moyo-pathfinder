"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  User,
  School,
  BrainCircuit,
  CheckCircle2,
  XCircle,
  Trophy,
  Clock,
  Play,
  RotateCcw,
  Loader2,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Award,
  Zap,
  ListChecks,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

const OPTION_KEYS = ["a", "b", "c", "d"];

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function StudentPbePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState(null);
  const [sets, setSets] = useState([]);
  const [selectedSet, setSelectedSet] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [bestScore, setBestScore] = useState(null);

  const [stage, setStage] = useState("sets"); // sets | intro | playing | results
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const startedAt = useRef(null);
  const timerRef = useRef(null);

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
          .from("view_pbe_sets")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false });

        if (classId) {
          q = q.or(`class_id.eq.${classId},class_id.is.null`);
        } else {
          q = q.is("class_id", null);
        }

        const { data: list, error: sErr } = await q;
        if (sErr) setError(sErr.message);
        if (cancelled) return;
        setSets(list || []);
      } catch (err) {
        console.error(err);
        setError("Unable to load the quiz.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  /* Whole-set countdown. Runs while playing, independent of which question is open. */
  useEffect(() => {
    if (stage !== "playing") return;
    if (!selectedSet || selectedSet.time_limit_secs == null) return;

    if (timeLeft <= 0) {
      // Time is up — finish the game, mark remaining questions as time out
      if (answers.length < questions.length) {
        const remaining = questions.slice(answers.length).map((q) => ({
          question_id: q.id,
          selected: null,
          correct: q.correct_option,
          is_correct: false,
        }));
        setAnswers((prev) => [...prev, ...remaining]);
      }
      setStage("results");
      return;
    }

    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [stage, timeLeft, selectedSet, answers.length, questions]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/loginc");
  };

  const openSet = async (s) => {
    setSelectedSet(s);
    setLoading(true);
    const { data, error: qErr } = await supabase
      .from("view_pbe_questions")
      .select("*")
      .eq("set_id", s.id)
      .order("position", { ascending: true })
      .order("created_at", { ascending: true });
    setLoading(false);
    if (qErr) return setError(qErr.message);
    setQuestions(data || []);
    setStage("intro");

    const { data: auth } = await supabase.auth.getUser();
    if (auth?.user) {
      const { data: attempts } = await supabase
        .from("pbe_attempts")
        .select("score, total")
        .eq("student_id", auth.user.id)
        .eq("set_id", s.id)
        .order("score", { ascending: false })
        .limit(1);
      setBestScore(attempts?.length ? attempts[0] : null);
    }
  };

  const start = () => {
    setStage("playing");
    setIndex(0);
    setSelected(null);
    setAnswers([]);
    setTimeLeft(selectedSet?.time_limit_secs ?? 0);
    setSaved(false);
    startedAt.current = Date.now();
  };

  const current = questions[index];
  const total = questions.length;

  const handleAnswer = (key) => {
    if (selected) return;
    if (!current) return;
    const correct = current.correct_option;
    const isCorrect = key === correct;
    setSelected(key);
    setAnswers((prev) => [
      ...prev,
      {
        question_id: current.id,
        selected: key,
        correct,
        is_correct: isCorrect,
      },
    ]);
  };

  const next = () => {
    if (index + 1 >= total) setStage("results");
    else {
      setIndex((i) => i + 1);
      setSelected(null);
      // Do NOT reset timeLeft — the set timer keeps running
    }
  };

  const correctCount = useMemo(
    () => answers.filter((a) => a.is_correct).length,
    [answers],
  );

  /* Save attempt once results are shown */
  useEffect(() => {
    if (stage !== "results" || saved || saving) return;
    (async () => {
      setSaving(true);
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) return;
        const slug = (registration?.ay_class || "").split(" ")[0].toLowerCase();
        const { data: cls } = await supabase
          .from("classes")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();
        const duration = startedAt.current
          ? Math.round((Date.now() - startedAt.current) / 1000)
          : null;

        const { error: insErr } = await supabase.from("pbe_attempts").insert({
          student_id: auth.user.id,
          set_id: selectedSet?.id || null,
          class_id: cls?.id || null,
          score: correctCount,
          total,
          answers,
          duration_secs: duration,
        });
        if (insErr) console.error("Save attempt error:", insErr);
        setSaved(true);
      } catch (e) {
        console.error(e);
      } finally {
        setSaving(false);
      }
    })();
  }, [
    stage,
    saved,
    saving,
    answers,
    correctCount,
    total,
    registration,
    selectedSet,
    supabase,
  ]);

  if (loading && stage === "sets") {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading Pathfinder Bible Experience…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load the quiz</h2>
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
          <Link href="/student/events" className={styles.ghostBtn}>
            <CalendarDays size={16} /> Events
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
        <AnimatePresence mode="wait">
          {stage === "sets" && (
            <SetsScreen
              key="sets"
              sets={sets}
              ayClass={registration?.ay_class}
              onOpen={openSet}
            />
          )}

          {stage === "intro" && selectedSet && (
            <IntroScreen
              key="intro"
              set={selectedSet}
              total={total}
              bestScore={bestScore}
              ayClass={registration?.ay_class}
              onStart={start}
              onBack={() => {
                setStage("sets");
                setSelectedSet(null);
                setQuestions([]);
              }}
            />
          )}

          {stage === "playing" && current && (
            <GameScreen
              key={`q-${index}`}
              question={current}
              index={index}
              total={total}
              selected={selected}
              timeLeft={timeLeft}
              timeLimit={selectedSet?.time_limit_secs ?? null}
              answers={answers}
              onAnswer={handleAnswer}
              onNext={next}
            />
          )}

          {stage === "results" && (
            <ResultsScreen
              key="results"
              correct={correctCount}
              total={total}
              answers={answers}
              questions={questions}
              saving={saving}
              saved={saved}
              onRestart={start}
              onBack={() => {
                setStage("sets");
                setSelectedSet(null);
                setQuestions([]);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

/* ============================================================
   SETS LIST
   ============================================================ */
function SetsScreen({ sets, ayClass, onOpen }) {
  return (
    <motion.section
      key="sets"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={styles.setsScreen}
    >
      <div className={styles.setsHeader}>
        <div>
          <div className={styles.classPill}>
            <School size={12} /> {ayClass || "—"}
          </div>
          <h1>
            <BrainCircuit size={24} /> Pathfinder Bible Experience
          </h1>
          <p>Pick a question set to play.</p>
        </div>
      </div>

      {sets.length === 0 ? (
        <div className={styles.emptyState}>
          <ListChecks size={32} />
          <h2>No sets yet</h2>
          <p>When an instructor publishes a set, it will show up here.</p>
        </div>
      ) : (
        <div className={styles.setsGrid}>
          {sets.map((s, i) => (
            <motion.button
              key={s.id}
              className={styles.setCard}
              onClick={() => onOpen(s)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
            >
              <div className={styles.setCardIcon}>
                <BrainCircuit size={22} />
              </div>
              <div className={styles.setCardBody}>
                <h3 className={styles.setCardTitle}>
                  {s.title || <em className={styles.untitled}>Untitled set</em>}
                </h3>
                {s.description && (
                  <p className={styles.setCardDesc}>{s.description}</p>
                )}
                <div className={styles.setCardMeta}>
                  <span className={styles.metaItem}>
                    <ListChecks size={12} /> {s.question_count} question
                    {s.question_count === 1 ? "" : "s"}
                  </span>
                  <span className={styles.metaItem}>
                    <School size={12} /> {s.class_name || "All classes"}
                  </span>
                  {s.time_limit_secs != null && (
                    <span className={styles.metaItem}>
                      <Clock size={12} /> {Math.round(s.time_limit_secs / 60)}{" "}
                      min
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.setCardPlay}>
                <Play size={18} />
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </motion.section>
  );
}

/* ============================================================
   INTRO
   ============================================================ */
function IntroScreen({ set, total, bestScore, ayClass, onStart, onBack }) {
  return (
    <motion.section
      className={styles.introCard}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <div className={styles.introGlow} />
      <button className={styles.backLink} onClick={onBack}>
        <ArrowLeft size={14} /> Back to sets
      </button>

      <div className={styles.introIcon}>
        <BrainCircuit size={42} />
      </div>
      <h1 className={styles.introTitle}>
        {set.title || <em>Untitled set</em>}
      </h1>
      {set.description && (
        <p className={styles.introSubtitle}>{set.description}</p>
      )}
      <p className={styles.introSubtitle}>
        One question at a time. The clock runs across the whole set.
      </p>

      <div className={styles.introStats}>
        <div className={styles.introStat}>
          <Zap size={18} />
          <strong>{total}</strong>
          <span>question{total === 1 ? "" : "s"}</span>
        </div>
        <div className={styles.introStat}>
          <School size={18} />
          <strong>{ayClass || "—"}</strong>
          <span>your class</span>
        </div>
        {set.time_limit_secs != null && (
          <div className={styles.introStat}>
            <Clock size={18} />
            <strong>{Math.round(set.time_limit_secs / 60)} min</strong>
            <span>total time</span>
          </div>
        )}
        {bestScore && (
          <div className={styles.introStat}>
            <Trophy size={18} />
            <strong>
              {bestScore.score}/{bestScore.total}
            </strong>
            <span>your best</span>
          </div>
        )}
      </div>

      <button className={styles.playBtn} onClick={onStart}>
        <Play size={20} /> Start Game
      </button>
    </motion.section>
  );
}

/* ============================================================
   GAME
   ============================================================ */
function GameScreen({
  question,
  index,
  total,
  selected,
  timeLeft,
  timeLimit,
  answers,
  onAnswer,
  onNext,
}) {
  const progress = (index / total) * 100;
  const correct = question.correct_option;
  const isCorrect = selected && selected === correct;
  const timed = timeLimit != null;
  const danger = timed && timeLeft <= 30;

  return (
    <motion.section
      className={styles.gameWrap}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.25 }}
    >
      <div className={styles.hud}>
        <span className={styles.hudChip}>
          <BrainCircuit size={14} /> Question {index + 1} / {total}
        </span>
        <div className={styles.hudRight}>
          {timed && (
            <span
              className={`${styles.hudChip} ${danger ? styles.hudChipDanger : ""}`}
            >
              <Clock size={14} /> {formatTime(timeLeft)} left
            </span>
          )}
          <span className={styles.hudChip}>
            <CheckCircle2 size={14} />{" "}
            {answers.filter((a) => a.is_correct).length} correct
          </span>
        </div>
      </div>

      <div className={styles.progressTrack}>
        <motion.div
          className={styles.progressFill}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <div className={styles.questionCard}>
        <h2 className={styles.questionText}>{question.question}</h2>

        <div className={styles.optionsGrid}>
          {OPTION_KEYS.map((k) => {
            const text = question[`option_${k}`];
            if (!text) return null;
            const isSelected = selected === k;
            const isRight = correct === k;
            const showGreen = selected && isRight;
            const showRed = selected && isSelected && !isRight;

            return (
              <button
                key={k}
                type="button"
                className={`${styles.optionBtn} ${
                  showGreen ? styles.optionGreen : ""
                } ${showRed ? styles.optionRed : ""} ${
                  selected && !isSelected && !isRight ? styles.optionDim : ""
                }`}
                onClick={() => onAnswer(k)}
                disabled={Boolean(selected)}
              >
                <span className={styles.optionKey}>{k.toUpperCase()}</span>
                <span className={styles.optionText}>{text}</span>
                {showGreen && (
                  <CheckCircle2 size={20} className={styles.optionIcon} />
                )}
                {showRed && <XCircle size={20} className={styles.optionIcon} />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {selected && (
            <motion.div
              className={`${styles.feedback} ${
                isCorrect ? styles.feedbackCorrect : styles.feedbackWrong
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className={styles.feedbackHeader}>
                {isCorrect ? (
                  <>
                    <CheckCircle2 size={20} />
                    <strong>Correct!</strong>
                  </>
                ) : (
                  <>
                    <XCircle size={20} />
                    <strong>
                      {selected ? "Not quite." : "Time's up!"} The answer was{" "}
                      {correct.toUpperCase()}.
                    </strong>
                  </>
                )}
              </div>
              {question.explanation && (
                <p className={styles.feedbackText}>{question.explanation}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className={styles.gameActions}>
          {selected && (
            <motion.button
              className={styles.nextBtn}
              onClick={onNext}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {index + 1 >= total ? "See results" : "Next question"}
              <ArrowLeft size={16} style={{ transform: "rotate(180deg)" }} />
            </motion.button>
          )}
        </div>
      </div>
    </motion.section>
  );
}

/* ============================================================
   RESULTS
   ============================================================ */
function ResultsScreen({
  correct,
  total,
  answers,
  questions,
  saving,
  saved,
  onRestart,
  onBack,
}) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  let grade = "Keep practicing";
  let gradeIcon = BrainCircuit;
  if (pct >= 90) {
    grade = "Outstanding!";
    gradeIcon = Trophy;
  } else if (pct >= 70) {
    grade = "Excellent!";
    gradeIcon = Award;
  } else if (pct >= 50) {
    grade = "Good job!";
    gradeIcon = CheckCircle2;
  }
  const GradeIcon = gradeIcon;

  return (
    <motion.section
      className={styles.resultsCard}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className={styles.resultsIcon}
        initial={{ rotate: -20, scale: 0 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        <GradeIcon size={42} />
      </motion.div>

      <h1 className={styles.resultsTitle}>{grade}</h1>
      <p className={styles.resultsScore}>
        You got <strong>{correct}</strong> out of <strong>{total}</strong>{" "}
        correct
      </p>

      <div className={styles.scoreCircle}>
        <svg viewBox="0 0 120 120" className={styles.scoreRing}>
          <circle cx="60" cy="60" r="52" className={styles.scoreRingBg} />
          <motion.circle
            cx="60"
            cy="60"
            r="52"
            className={styles.scoreRingFg}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: pct / 100 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <span className={styles.scorePct}>{pct}%</span>
      </div>

      <p className={styles.saveNote}>
        {saving && (
          <>
            <Loader2 size={14} className={styles.spin} /> Saving your score…
          </>
        )}
        {saved && (
          <>
            <CheckCircle2 size={14} /> Score saved!
          </>
        )}
      </p>

      <div className={styles.reviewList}>
        {answers.map((a, i) => {
          const q = questions.find((x) => x.id === a.question_id);
          if (!q) return null;
          return (
            <div
              key={`${a.question_id}-${i}`}
              className={`${styles.reviewRow} ${
                a.is_correct ? styles.reviewCorrect : styles.reviewWrong
              }`}
            >
              <span className={styles.reviewNum}>{i + 1}</span>
              <div className={styles.reviewBody}>
                <span className={styles.reviewQ}>{q.question}</span>
                <span className={styles.reviewA}>
                  {a.is_correct ? (
                    <>Your answer: {a.correct.toUpperCase()} — correct</>
                  ) : (
                    <>
                      You chose{" "}
                      {a.selected ? a.selected.toUpperCase() : "— (time out)"} ·
                      Correct: {a.correct.toUpperCase()}
                    </>
                  )}
                </span>
              </div>
              {a.is_correct ? (
                <CheckCircle2 size={18} className={styles.reviewIconGreen} />
              ) : (
                <XCircle size={18} className={styles.reviewIconRed} />
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.resultsActions}>
        <button className={styles.ghostBtn} onClick={onBack}>
          <ListChecks size={16} /> Back to sets
        </button>
        <button className={styles.playBtn} onClick={onRestart}>
          <RotateCcw size={18} /> Play again
        </button>
      </div>
    </motion.section>
  );
}
