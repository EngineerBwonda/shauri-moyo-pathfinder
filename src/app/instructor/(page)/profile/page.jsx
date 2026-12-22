"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

const GENDER_LABELS = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

function formatDate(value) {
  if (!value) return "Not provided";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
}

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (!active) return;

        if (authError) {
          setError(authError.message);
          setLoading(false);
          return;
        }

        const user = authData.user;
        if (!user) {
          router.replace("/new-instructor-login");
          return;
        }

        const { data: instructor, error: instructorError } = await supabase
          .from("instructors")
          .select("full_name, gender, contact, created_at")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!active) return;

        const metadata = user.user_metadata || {};
        setProfile({
          fullName: instructor?.full_name || metadata.full_name || "",
          email: user.email || "",
          gender: instructor?.gender || metadata.gender || "",
          contact: instructor?.contact || metadata.contact || "",
          createdAt: instructor?.created_at || metadata.created_at || "",
        });

        if (instructorError) setError(instructorError.message);
      } catch (loadError) {
        console.error(loadError);
        if (active) setError("Unable to load your profile. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (loading) {
    return (
      <section className={styles.state} aria-live="polite">
        Loading instructor profile…
      </section>
    );
  }

  if (!profile) {
    return (
      <section className={styles.state} role="alert">
        {error || "Unable to load your profile."}
      </section>
    );
  }

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Instructor account</p>
        <h1>My profile</h1>
        <p>Your instructor registration details.</p>
      </header>

      {error && (
        <p className={styles.error} role="alert">
          Some profile details could not be loaded: {error}
        </p>
      )}

      <div className={styles.profileCard}>
        <div className={styles.avatar} aria-hidden="true">
          {initials || "IN"}
        </div>
        <div>
          <h2>{profile.fullName || "Instructor"}</h2>
          <p>{profile.email || "Email not provided"}</p>
        </div>
      </div>

      <section className={styles.details} aria-labelledby="details-heading">
        <h2 id="details-heading">Personal details</h2>
        <dl className={styles.grid}>
          <div className={styles.field}>
            <dt>Full name</dt>
            <dd>{profile.fullName || "Not provided"}</dd>
          </div>
          <div className={styles.field}>
            <dt>Email address</dt>
            <dd>{profile.email || "Not provided"}</dd>
          </div>
          <div className={styles.field}>
            <dt>Gender</dt>
            <dd>
              {GENDER_LABELS[profile.gender] || profile.gender || "Not provided"}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Contact number</dt>
            <dd>{profile.contact || "Not provided"}</dd>
          </div>
          <div className={styles.field}>
            <dt>Account type</dt>
            <dd>Instructor</dd>
          </div>
          <div className={styles.field}>
            <dt>Joined</dt>
            <dd>{formatDate(profile.createdAt)}</dd>
          </div>
        </dl>
      </section>
    </section>
  );
}
