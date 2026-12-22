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
        const { data, error: queryError } = await supabase
          .from("courses")
          .select("id, title, description, category, cover_path, created_at")
          .order("created_at", { ascending: false })
          .limit(limit ?? 100);

        if (queryError) throw queryError;

        const coursesWithCovers = await Promise.all(
          (data ?? []).map(async (course) => {
            if (!course.cover_path) return { ...course, coverUrl: null };

            const { data: signedCover, error: coverError } =
              await supabase.storage
                .from("course-covers")
                .createSignedUrl(course.cover_path, 3600);

            if (coverError) throw coverError;
            return { ...course, coverUrl: signedCover.signedUrl };
          }),
        );

        if (!cancelled) setCourses(coursesWithCovers);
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
          href={`/componentc/course/${course.id}`}
          key={course.id}
        >
          <div
            className={styles.cover}
            style={
              course.coverUrl
                ? { backgroundImage: `url("${course.coverUrl}")` }
                : undefined
            }
            aria-hidden="true"
          >
            {!course.coverUrl && <BookOpen size={32} />}
          </div>
          <div className={styles.cardBody}>
            <span className={styles.category}>{course.category}</span>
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
