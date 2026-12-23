 "use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  ChevronRight,
  FileText,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import PublishedCourseGrid from "./published-course-grid";
import { createClient } from "../../supabase/client";
import styles from "./styles/leftColumn.module.css";

export default function LeftColumn() {
  const supabase = useMemo(() => createClient(), []);
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAssignments() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !authData.user) {
        setAssignmentsLoading(false);
        return;
      }

      const { data: registration, error: registrationError } = await supabase
        .from("registrations")
        .select("id")
        .eq("user_id", authData.user.id)
        .maybeSingle();

      if (!active) return;

      if (registrationError || !registration) {
        setAssignments([]);
        setAssignmentsLoading(false);
        return;
      }

      const { data: classAssignments, error: assignmentsError } =
        await supabase
          .from("view_registration_assignments")
          .select("*")
          .eq("registration_id", registration.id)
          .order("due_at", { ascending: true })
          .order("created_at", { ascending: false });

      if (!active) return;

      if (assignmentsError) {
        console.error("Unable to load student assignments:", assignmentsError);
        setAssignments([]);
      } else {
        setAssignments(classAssignments || []);
      }
      setAssignmentsLoading(false);
    }

    loadAssignments().catch((error) => {
      console.error("Unable to load student dashboard:", error);
      if (active) setAssignmentsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [supabase]);

  return (
    <div>
      <section className={styles.heroBanner}>
        <span className={styles.heroTag}>PATHFINDER LEARNING HUB</span>
        <h1 className={styles.heroTitle}>Keep learning. Keep growing.</h1>
        <p className={styles.heroDesc}>
          Discover new skills, strengthen your faith, and serve your community.
        </p>
        <Link href="/componentc/pages/mycourses" className={styles.heroBtn}>
          Explore courses <ChevronRight size={16} />
        </Link>
      </section>

      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Your Learning Journey</h2>
          <p className={styles.sectionSubtitle}>
            Continue learning with courses published by your instructors.
          </p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <BookOpen size={20} />
          </div>
          <h3 className={styles.statValue}>Courses</h3>
          <p className={styles.statLabel}>Explore available learning</p>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <PlayCircle size={20} />
          </div>
          <h3 className={styles.statValue}>Lessons</h3>
          <p className={styles.statLabel}>Learn at your own pace</p>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <FileText size={20} />
          </div>
          <h3 className={styles.statValue}>Assignments</h3>
          <p className={styles.statLabel}>Put your skills into practice</p>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIconWrapper}>
            <Award size={20} />
          </div>
          <h3 className={styles.statValue}>Progress</h3>
          <p className={styles.statLabel}>Celebrate every milestone</p>
        </div>
      </div>

      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>My Courses</h2>
          <p className={styles.sectionSubtitle}>
            Select a course to view its learning materials.
          </p>
        </div>
        <Link href="/componentc/pages/mycourses" className={styles.viewAllBtn}>
          View all courses <ChevronRight size={14} />
        </Link>
      </div>

      <PublishedCourseGrid limit={4} />

      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Upcoming Assignments</h2>
            <p className={styles.sectionSubtitle}>
              Stay on track with your deadlines.
            </p>
          </div>
          <Link
            href="/student/assignment"
            className={styles.viewAllBtn}
          >
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.customTable}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assignmentsLoading ? (
                <tr>
                  <td colSpan={4}>Loading assignments...</td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    No assignments have been posted for your class.
                  </td>
                </tr>
              ) : (
                assignments.slice(0, 5).map((assignment) => {
                  const status = getAssignmentStatus(assignment);

                  return (
                    <tr key={assignment.id}>
                      <td>
                        <Link
                          href="/student/assignment"
                          className={styles.assignmentTitleLink}
                        >
                          {assignment.title}
                        </Link>
                      </td>
                      <td>
                        {assignment.class_name ||
                          assignment.course_title ||
                          "Your class"}
                      </td>
                      <td>{formatDueDate(assignment.due_at)}</td>
                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            status === "Closed"
                              ? styles.statusPending
                              : styles.statusProgress
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function formatDueDate(value) {
  if (!value) return "No due date";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No due date";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getAssignmentStatus(assignment) {
  if (!assignment.due_at) return "Published";

  const dueDate = new Date(assignment.due_at);
  if (!Number.isNaN(dueDate.getTime()) && dueDate.getTime() < Date.now()) {
    return "Closed";
  }

  return "Upcoming";
}
