"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../supabase/client";
import styles from "../../component/styles/section-page.module.css";

export default function StudentProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data, error: authError } = await supabase.auth.getUser();

      if (!active) return;

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (!data.user) {
        router.replace("/new-member-login");
        return;
      }

      setUser(data.user);
      setLoading(false);
    }

    loadProfile().catch((loadError) => {
      console.error("Unable to load student profile:", loadError);
      if (active) {
        setError("Something went wrong while loading your profile.");
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (loading) {
    return <p className={styles.heading}>Loading your profile...</p>;
  }

  if (error) {
    return (
      <section className={styles.section} role="alert">
        We couldn&apos;t load your profile: {error}
      </section>
    );
  }

  if (!user) return null;

  const metadata = user.user_metadata || {};
  const fields = [
    ["Email", user.email],
    ["Date of birth", metadata.date_of_birth],
    ["School", metadata.school],
    ["Grade", metadata.grade],
    ["AY class", metadata.ay_class],
    ["Parent or guardian", metadata.parent_name],
    ["County", metadata.county],
    ["Phone", metadata.cell_phone || metadata.home_phone],
  ];

  return (
    <section className={styles.section}>
      <header className={styles.heading}>
        <h1>{metadata.full_name || "Student profile"}</h1>
        <p>Your Pathfinder member details.</p>
      </header>
      <div className={styles.entryList}>
        {fields.map(([label, value]) => (
          <article className={styles.entry} key={label}>
            <div className={styles.entryContent}>
              <h2>{label}</h2>
              <p>{value || "Not provided"}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}