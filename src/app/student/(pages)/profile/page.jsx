"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LogOut,
  ArrowLeft,
  AlertCircle,
  User,
  School,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  CalendarDays,
  Users,
  Trophy,
  Award,
  Medal,
  BadgeCheck,
  Star,
  Loader2,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

/* Map achievement category → icon + color class */
const CATEGORY_META = {
  honor: { icon: Trophy, label: "Honor", cls: "catHonor" },
  award: { icon: Award, label: "Award", cls: "catAward" },
  badge: { icon: Medal, label: "Badge", cls: "catBadge" },
  completion: { icon: BadgeCheck, label: "Completion", cls: "catCompletion" },
  other: { icon: Star, label: "Achievement", cls: "catOther" },
};

function initials(name) {
  return (name || "?")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function StudentProfilePage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [achLoading, setAchLoading] = useState(true);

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

      // Load achievements
      const { data: ach, error: achErr } = await supabase
        .from("achievements")
        .select("*")
        .eq("student_id", data.user.id)
        .order("awarded_at", { ascending: false });

      if (!active) return;
      if (achErr) {
        console.error("Achievements load error:", achErr);
      } else {
        setAchievements(ach || []);
      }
      setAchLoading(false);
    }

    loadProfile().catch((loadError) => {
      console.error("Unable to load student profile:", loadError);
      if (active) {
        setError("Something went wrong while loading your profile.");
        setLoading(false);
        setAchLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/new-member-login");
  };

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading your profile…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.centeredAlert}>
          <AlertCircle size={22} />
          <h2>We couldn&apos;t load your profile</h2>
          <p>{error}</p>
          <button className={styles.ghostBtn} onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  if (!user) return null;

  const metadata = user.user_metadata || {};
  const fullName = metadata.full_name || "Student profile";

  const personalFields = [
    { label: "Email", value: user.email, icon: Mail },
    {
      label: "Date of birth",
      value: metadata.date_of_birth,
      icon: CalendarDays,
    },
    { label: "Parent or guardian", value: metadata.parent_name, icon: Users },
    {
      label: "Phone",
      value: metadata.cell_phone || metadata.home_phone,
      icon: Phone,
    },
    { label: "County", value: metadata.county, icon: MapPin },
  ];

  const pathfinderFields = [
    { label: "AY class", value: metadata.ay_class, icon: School },
    { label: "School", value: metadata.school, icon: GraduationCap },
    { label: "Grade", value: metadata.grade, icon: GraduationCap },
  ];

  return (
    <main className={styles.page}>
      {/* TOPBAR */}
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
            <School size={16} /> Courses
          </Link>
          <Link href="/student/events" className={styles.ghostBtn}>
            <CalendarDays size={16} /> Events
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
        {/* PROFILE HEADER */}
        <motion.section
          className={styles.hero}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className={styles.heroAvatar}>{initials(fullName)}</div>
          <div className={styles.heroInfo}>
            <h1>{fullName}</h1>
            <p>Your Pathfinder member details.</p>
            <div className={styles.heroBadges}>
              {metadata.ay_class && (
                <span className={styles.heroBadge}>
                  <School size={12} /> {metadata.ay_class}
                </span>
              )}
              {achievements.length > 0 && (
                <span className={styles.heroBadge}>
                  <Trophy size={12} /> {achievements.length} achievement
                  {achievements.length > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </motion.section>

        {/* DETAILS GRID */}
        <div className={styles.twoCol}>
          {/* PERSONAL */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>
              <User size={15} /> Personal details
            </h2>
            <div className={styles.fieldList}>
              {personalFields.map(({ label, value, icon: Icon }) => (
                <div key={label} className={styles.fieldRow}>
                  <span className={styles.fieldIcon}>
                    <Icon size={14} />
                  </span>
                  <div className={styles.fieldText}>
                    <span className={styles.fieldLabel}>{label}</span>
                    <span className={styles.fieldValue}>
                      {value || <em className={styles.muted}>Not provided</em>}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* PATHFINDER */}
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>
              <School size={15} /> Pathfinder details
            </h2>
            <div className={styles.fieldList}>
              {pathfinderFields.map(({ label, value, icon: Icon }) => (
                <div key={label} className={styles.fieldRow}>
                  <span className={styles.fieldIcon}>
                    <Icon size={14} />
                  </span>
                  <div className={styles.fieldText}>
                    <span className={styles.fieldLabel}>{label}</span>
                    <span className={styles.fieldValue}>
                      {value || <em className={styles.muted}>Not provided</em>}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* ACHIEVEMENTS */}
        <section className={styles.achievementsSection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              <Trophy size={16} /> Achievements &amp; Honors
            </h2>
            {!achLoading && (
              <span className={styles.countPill}>{achievements.length}</span>
            )}
          </div>

          {achLoading ? (
            <div className={styles.achLoading}>
              <Loader2 size={16} className={styles.spin} />
              <span>Loading achievements…</span>
            </div>
          ) : achievements.length === 0 ? (
            <div className={styles.achEmpty}>
              <Trophy size={32} />
              <h3>No achievements yet</h3>
              <p>
                When an instructor or director awards you an honor, badge, or
                completion, it will appear here.
              </p>
            </div>
          ) : (
            <div className={styles.achGrid}>
              {achievements.map((a, i) => {
                const meta = CATEGORY_META[a.category] || CATEGORY_META.other;
                const Icon = meta.icon;
                return (
                  <motion.article
                    key={a.id}
                    className={`${styles.achCard} ${styles[meta.cls]}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.04 }}
                  >
                    <div className={styles.achIconWrap}>
                      <Icon size={20} />
                    </div>
                    <div className={styles.achBody}>
                      <span className={styles.achCategory}>{meta.label}</span>
                      <h3 className={styles.achTitle}>{a.title}</h3>
                      {a.description && (
                        <p className={styles.achDesc}>{a.description}</p>
                      )}
                      <div className={styles.achMeta}>
                        {a.awarded_by && (
                          <span className={styles.achMetaItem}>
                            <User size={11} /> {a.awarded_by}
                          </span>
                        )}
                        {a.awarded_at && (
                          <span className={styles.achMetaItem}>
                            <CalendarDays size={11} />{" "}
                            {new Date(a.awarded_at).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { createClient } from "../../../supabase/client";
// import styles from "../../component/styles/section-page.module.css";

// export default function StudentProfilePage() {
//   const supabase = useMemo(() => createClient(), []);
//   const router = useRouter();
//   const [user, setUser] = useState(null);
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     let active = true;

//     async function loadProfile() {
//       const { data, error: authError } = await supabase.auth.getUser();

//       if (!active) return;

//       if (authError) {
//         setError(authError.message);
//         setLoading(false);
//         return;
//       }

//       if (!data.user) {
//         router.replace("/new-member-login");
//         return;
//       }

//       setUser(data.user);
//       setLoading(false);
//     }

//     loadProfile().catch((loadError) => {
//       console.error("Unable to load student profile:", loadError);
//       if (active) {
//         setError("Something went wrong while loading your profile.");
//         setLoading(false);
//       }
//     });

//     return () => {
//       active = false;
//     };
//   }, [router, supabase]);

//   if (loading) {
//     return <p className={styles.heading}>Loading your profile...</p>;
//   }

//   if (error) {
//     return (
//       <section className={styles.section} role="alert">
//         We couldn&apos;t load your profile: {error}
//       </section>
//     );
//   }

//   if (!user) return null;

//   const metadata = user.user_metadata || {};
//   const fields = [
//     ["Email", user.email],
//     ["Date of birth", metadata.date_of_birth],
//     ["School", metadata.school],
//     ["Grade", metadata.grade],
//     ["AY class", metadata.ay_class],
//     ["Parent or guardian", metadata.parent_name],
//     ["County", metadata.county],
//     ["Phone", metadata.cell_phone || metadata.home_phone],
//   ];

//   return (
//     <section className={styles.section}>
//       <header className={styles.heading}>
//         <h1>{metadata.full_name || "Student profile"}</h1>
//         <p>Your Pathfinder member details.</p>
//       </header>
//       <div className={styles.entryList}>
//         {fields.map(([label, value]) => (
//           <article className={styles.entry} key={label}>
//             <div className={styles.entryContent}>
//               <h2>{label}</h2>
//               <p>{value || "Not provided"}</p>
//             </div>
//           </article>
//         ))}
//       </div>
//     </section>
//   );
// }
