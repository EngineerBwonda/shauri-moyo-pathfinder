"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "../../../supabase/client";
import { useRouter } from "next/navigation";
import styles from "./styles.module.css";

export default function ProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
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
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (loading) {
    return <main className={styles.state}>Loading your profile…</main>;
  }

  if (error) {
    return (
      <main className={styles.state} role="alert">
        We couldn&apos;t load your profile: {error}
      </main>
    );
  }

  if (!user) return null;

  const m = user.user_metadata || {};

  const sections = [
    {
      title: "Applicant",
      fields: [
        ["Full name", m.full_name],
        ["Email", user.email],
        ["Date of birth", m.date_of_birth],
        ["School", m.school],
        ["Grade", m.grade],
        ["AY class", m.ay_class],
      ],
    },
    {
      title: "Contact details",
      fields: [
        ["Parent or guardian", m.parent_name],
        ["Address", m.address],
        ["County", m.county],
        ["Constituency", m.constituency],
        ["Cell phone", m.cell_phone],
        ["Home phone", m.home_phone],
        ["Emergency contact", m.emergency_name],
        ["Emergency phone", m.emergency_phone],
        ["Relationship", m.emergency_relationship],
      ],
    },
    {
      title: "Pathfinder background",
      fields: [
        ["Previously a Pathfinder", m.been_pathfinder],
        ["Previous club", m.previous_club],
        ["Father is a Master Guide", m.father_master_guide],
        ["Father is a Pathfinder", m.father_pathfinder],
        ["Mother is a Master Guide", m.mother_master_guide],
        ["Mother is a Pathfinder", m.mother_pathfinder],
      ],
    },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Member profile</p>
        <h1>Welcome, {m.full_name || user.email}</h1>
        <p>Your registration details are saved with your Supabase account.</p>
      </header>

      <div className={styles.sections}>
        {sections.map(({ title, fields }) => (
          <section className={styles.section} key={title}>
            <h2>{title}</h2>
            <dl className={styles.fields}>
              {fields.map(([label, value]) => (
                <div className={styles.field} key={label}>
                  <dt>{label}</dt>
                  <dd>{value || "Not provided"}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </main>
  );
}
