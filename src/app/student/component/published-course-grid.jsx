"use client";

import { useEffect, useState } from "react";
import { BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";
import { createClient } from "../../supabase/client";
import styles from "./styles/published-course-grid.module.css";

export default function PublishedCourseGrid({ limit }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadCourses = async () => {
      try {
        const supabase = createClient();
        const { data: authData, error: authError } =
          await supabase.auth.getUser();
        if (authError) throw authError;
        if (!authData.user) throw new Error("Please sign in to view courses.");

        const { data: registration, error: registrationError } =
          await supabase
            .from("registrations")
            .select("id")
            .eq("user_id", authData.user.id)
            .maybeSingle();
        if (registrationError) throw registrationError;
        if (!registration) throw new Error("Registration not found.");

        const { data, error: queryError } = await supabase
          .from("view_registration_courses")
          .select("*")
          .eq("registration_id", registration.id)
          .order("created_at", { ascending: false })
          .limit(limit ?? 100);

        if (queryError) throw queryError;

        if (!cancelled) setCourses(data ?? []);
      } catch (loadError) {
        console.error("Unable to load published courses:", loadError);
        if (!cancelled) {
          setError("Courses could not be loaded. Please try again later.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadCourses();
    return () => {
      cancelled = true;
    };
  }, [limit]);

  if (loading) {
    return <p className={styles.message}>Loading courses…</p>;
  }

  if (error) {
    return (
      <p className={styles.error} role="alert">
        {error}
      </p>
    );
  }

  if (courses.length === 0) {
    return (
      <div className={styles.empty}>
        <BookOpen size={22} aria-hidden="true" />
        <p>No courses yet. Check back soon for new learning materials.</p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {courses.map((course) => (
        <Link
          className={styles.card}
          href="/student/my-courses"
          key={course.id}
        >
          <div
            className={styles.cover}
            style={
            course.cover_url
              ? { backgroundImage: `url("${course.cover_url}")` }
                : undefined
            }
            aria-hidden="true"
          >
          {!course.cover_url && <BookOpen size={32} />}
          </div>
          <div className={styles.cardBody}>
          <span className={styles.category}>
            {course.class_name || "Your class"}
          </span>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <span className={styles.openLink}>
              View course <ChevronRight size={16} />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
