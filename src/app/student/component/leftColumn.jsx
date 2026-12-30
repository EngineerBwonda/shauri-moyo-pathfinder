"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  ChevronRight,
  FileText,
  PlayCircle,
  CalendarDays,
  Clock,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import PublishedCourseGrid from "./published-course-grid";
import { createClient } from "../../supabase/client";
import styles from "./styles/leftColumn.module.css";
import courseStyles from "./styles/published-course-grid.module.css";

export default function LeftColumn() {
  const supabase = useMemo(() => createClient(), []);
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAssignments() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !authData.user) {
        if (authError) {
          console.error("Unable to load student event session:", authError);
        }
        setAssignmentsLoading(false);
        setEventsLoading(false);
        setEventsError(
          authError
            ? "Events could not be loaded."
            : "Sign in to view upcoming events.",
        );
        return;
      }

      const { data: registration, error: registrationError } = await supabase
        .from("registrations")
        .select("id, ay_class")
        .eq("user_id", authData.user.id)
        .maybeSingle();

      if (!active) return;

      if (registrationError || !registration) {
        if (registrationError) {
          console.error(
            "Unable to load student registration for events:",
            registrationError,
          );
        }
        setAssignments([]);
        setAssignmentsLoading(false);
        setEventsLoading(false);
        setEventsError(
          registrationError
            ? "Events could not be loaded."
            : "Registration not found.",
        );
        return;
      }

      const slug = (registration.ay_class || "").split(" ")[0].toLowerCase();
      const { data: classRecord, error: classError } = await supabase
        .from("classes")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();

      if (!active) return;

      if (classError) {
        console.error("Unable to find the student's event class:", classError);
        setEventsError("Events could not be loaded.");
      } else {
        let eventQuery = supabase
          .from("view_events")
          .select(
            "id, title, description, starts_at, location, class_name, cover_url, class_id",
          )
          .eq("is_published", true)
          .gte("starts_at", new Date().toISOString())
          .order("starts_at", { ascending: true })
          .limit(4);

        if (classRecord?.id) {
          eventQuery = eventQuery.or(
            `class_id.eq.${classRecord.id},class_id.is.null`,
          );
        } else {
          eventQuery = eventQuery.is("class_id", null);
        }

        const { data: classEvents, error: eventsLoadError } = await eventQuery;

        if (!active) return;

        if (eventsLoadError) {
          console.error("Unable to load student events:", eventsLoadError);
          setEventsError("Events could not be loaded.");
        } else {
          setEvents(classEvents || []);
        }
      }
      setEventsLoading(false);

      const { data: classAssignments, error: assignmentsError } = await supabase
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
      if (active) {
        setAssignmentsLoading(false);
        setEventsLoading(false);
        setEventsError("Events could not be loaded.");
      }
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

      <section className={styles.eventsSection}>
        <div
          className={`${styles.sectionHeader} ${styles.sectionHeaderWithAction}`}
        >
          <div>
            <h2 className={styles.sectionTitle}>Upcoming Events</h2>
            <p className={styles.sectionSubtitle}>
              Activities and events for your class.
            </p>
          </div>
          <Link href="/student/events" className={styles.viewAllBtn}>
            View all events <ChevronRight size={14} />
          </Link>
        </div>
        {eventsError ? (
          <p className={courseStyles.error} role="alert">
            {eventsError}
          </p>
        ) : eventsLoading ? (
          <p className={courseStyles.message}>Loading upcoming events…</p>
        ) : events.length === 0 ? (
          <div className={courseStyles.empty}>
            <CalendarDays size={22} aria-hidden="true" />
            <p>No upcoming events have been posted for your class.</p>
          </div>
        ) : (
          <div className={courseStyles.grid}>
            {events.map((event) => {
              const start = new Date(event.starts_at);

              return (
                <Link
                  className={courseStyles.card}
                  href="/student/events"
                  key={event.id}
                >
                  <div
                    className={`${courseStyles.cover} ${styles.eventCover}`}
                    style={
                      event.cover_url
                        ? { backgroundImage: `url("${event.cover_url}")` }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    {!event.cover_url && <CalendarDays size={32} />}
                    {!Number.isNaN(start.getTime()) && (
                      <span className={styles.eventDateBadge}>
                        <span className={styles.eventDateDay}>
                          {start.getDate()}
                        </span>
                        <span className={styles.eventDateMonth}>
                          {start.toLocaleDateString(undefined, {
                            month: "short",
                          })}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className={courseStyles.cardBody}>
                    <span className={courseStyles.category}>
                      {event.class_name || "Your class"}
                    </span>
                    <h3>{event.title}</h3>
                    <p>
                      {event.description ||
                        "Join your class for this upcoming event."}
                    </p>
                    <div className={styles.eventMeta}>
                      <span>
                        <CalendarDays size={12} />
                        {formatEventDate(event.starts_at)}
                      </span>
                      <span>
                        <Clock size={12} />
                        {formatEventTime(event.starts_at)}
                      </span>
                      {event.location && (
                        <span>
                          <MapPin size={12} />
                          {event.location}
                        </span>
                      )}
                    </div>
                    <span className={courseStyles.openLink}>
                      View event <ChevronRight size={16} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <div
        className={`${styles.sectionHeader} ${styles.sectionHeaderWithAction}`}
      >
        <div>
          <h2 className={styles.sectionTitle}>My Courses</h2>
          <p className={styles.sectionSubtitle}>
            Select a view learning materials.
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
          <Link href="/student/assignment" className={styles.viewAllBtn}>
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

function formatEventDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatEventTime(value) {
  if (!value) return "Time unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";

  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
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
