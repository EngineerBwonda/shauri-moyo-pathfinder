"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Users,
  ShieldCheck,
  LogOut,
  Pencil,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  Mountain,
  ArrowLeft,
  CalendarDays,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export default function InstructorProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [user, setUser] = useState(null);
  const [instructor, setInstructor] = useState(null);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    full_name: "",
    gender: "",
    contact: "",
  });

  /* ---------- Load user + instructor record ---------- */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData?.user) {
          router.replace("/pages/loginc");
          return;
        }
        if (cancelled) return;
        setUser(authData.user);

        const { data: row, error: fetchErr } = await supabase
          .from("instructors")
          .select("*")
          .eq("user_id", authData.user.id)
          .maybeSingle();

        if (fetchErr) {
          setError(fetchErr.message);
        }

        if (cancelled) return;

        // Fall back to auth metadata if no row exists yet
        const fallback = authData.user.user_metadata || {};
        const record = row || {
          full_name: fallback.full_name || "",
          gender: fallback.gender || "",
          contact: fallback.contact || "",
          email: authData.user.email,
          created_at: fallback.created_at || null,
        };

        setInstructor(record);
        setDraft({
          full_name: record.full_name || "",
          gender: record.gender || "",
          contact: record.contact || "",
        });
      } catch (err) {
        console.error(err);
        setError("Unable to load your profile. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  /* ---------- Save edits ---------- */
  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (!draft.full_name.trim()) {
      setError("Full name cannot be empty.");
      return;
    }
    if (!draft.contact.trim()) {
      setError("Contact cannot be empty.");
      return;
    }

    setSaving(true);

    try {
      const { error: updateErr } = await supabase
        .from("instructors")
        .update({
          full_name: draft.full_name.trim(),
          gender: draft.gender,
          contact: draft.contact.trim(),
        })
        .eq("user_id", user.id);

      if (updateErr) {
        setError(updateErr.message);
        return;
      }

      setInstructor((prev) => ({
        ...prev,
        full_name: draft.full_name.trim(),
        gender: draft.gender,
        contact: draft.contact.trim(),
      }));
      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft({
      full_name: instructor?.full_name || "",
      gender: instructor?.gender || "",
      contact: instructor?.contact || "",
    });
    setEditing(false);
    setError("");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/loginc");
  };

  /* ---------- Render ---------- */
  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading your profile…</p>
      </main>
    );
  }

  const initials = (instructor?.full_name || "I")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const joined = instructor?.created_at
    ? new Date(instructor.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <main className={styles.page}>
      {/* HEADER */}
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logoMark}>P</div>
          <div>
            <strong>PATHFINDER</strong>
            <span>CLUB MANAGEMENT</span>
          </div>
        </Link>

        <div className={styles.topActions}>
          <Link href="/home" className={styles.ghostBtn}>
            <ArrowLeft size={16} />
            Home
          </Link>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={handleSignOut}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      <div className={styles.container}>
        {/* BANNER */}
        {error && (
          <div className={styles.errorAlert} role="alert">
            <AlertCircle size={15} /> {error}
          </div>
        )}
        {success && (
          <div className={styles.successAlert} role="alert">
            <CheckCircle2 size={15} /> {success}
          </div>
        )}

        {/* HERO CARD */}
        <motion.section
          className={styles.heroCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.avatar}>{initials || "IN"}</div>

          <div className={styles.heroInfo}>
            <div className={styles.heroEyebrow}>
              <Mountain size={13} />
              Instructor
            </div>
            <h1>{instructor?.full_name || "Instructor"}</h1>
            <p>{instructor?.email || user?.email}</p>
          </div>

          {!editing ? (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={() => setEditing(true)}
            >
              <Pencil size={16} />
              Edit profile
            </button>
          ) : (
            <div className={styles.heroBtns}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={handleCancel}
                disabled={saving}
              >
                <X size={16} />
                Cancel
              </button>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <span className={styles.spinnerSm} /> Saving…
                  </>
                ) : (
                  <>
                    <Save size={16} /> Save changes
                  </>
                )}
              </button>
            </div>
          )}
        </motion.section>

        {/* DETAILS GRID */}
        <div className={styles.grid}>
          {/* LEFT: personal details */}
          <motion.section
            className={styles.card}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <div className={styles.cardHeader}>
              <User size={17} />
              <h2>Personal details</h2>
            </div>

            <div className={styles.fieldGrid}>
              <Field
                icon={<User size={16} />}
                label="Full name"
                editing={editing}
                value={editing ? draft.full_name : instructor?.full_name || "—"}
                onChange={(v) => setDraft((d) => ({ ...d, full_name: v }))}
              />

              <Field
                icon={<Users size={16} />}
                label="Gender"
                editing={editing}
                type="select"
                options={GENDERS}
                value={editing ? draft.gender : instructor?.gender || "—"}
                onChange={(v) => setDraft((d) => ({ ...d, gender: v }))}
              />

              <Field
                icon={<Mail size={16} />}
                label="Email"
                editing={false}
                value={instructor?.email || user?.email || "—"}
              />

              <Field
                icon={<Phone size={16} />}
                label="Contact"
                editing={editing}
                value={editing ? draft.contact : instructor?.contact || "—"}
                onChange={(v) => setDraft((d) => ({ ...d, contact: v }))}
              />
            </div>
          </motion.section>

          {/* RIGHT: account status */}
          <motion.section
            className={styles.card}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
          >
            <div className={styles.cardHeader}>
              <ShieldCheck size={17} />
              <h2>Account</h2>
            </div>

            <div className={styles.list}>
              <Row
                icon={<ShieldCheck size={15} />}
                label="Role"
                value="Instructor"
                tone="green"
              />
              <Row
                icon={<CheckCircle2 size={15} />}
                label="Status"
                value="Active"
                tone="green"
              />
              <Row
                icon={<CalendarDays size={15} />}
                label="Joined"
                value={joined}
              />
            </div>

            <div className={styles.note}>
              <strong>Need to change your email?</strong>
              <p>
                For security reasons, contact your club administrator to update
                your email address.
              </p>
            </div>
          </motion.section>
        </div>
      </div>
    </main>
  );
}

/* ---------- Small subcomponents ---------- */
function Field({
  icon,
  label,
  value,
  editing,
  onChange,
  type = "text",
  options,
}) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>
        {icon}
        {label}
      </span>

      {editing && type !== "select" && (
        <input
          className={styles.fieldInput}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {editing && type === "select" && (
        <select
          className={styles.fieldInput}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>
            Select…
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}

      {!editing && (
        <span className={styles.fieldValue}>{formatGender(value)}</span>
      )}
    </div>
  );
}

function Row({ icon, label, value, tone }) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>
        {icon}
        {label}
      </span>
      <span
        className={`${styles.rowValue} ${tone ? styles[`tone_${tone}`] : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function formatGender(v) {
  if (!v) return "—";
  const found = GENDERS.find((g) => g.value === v);
  return found ? found.label : v;
}
