"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Megaphone,
  BookOpen,
  FileText,
  Link as LinkIcon,
  Folder,
  Compass,
  PlayCircle,
  ChevronRight,
  ChevronLeft,
  Play,
  Award,
  X,
  CalendarDays,
  Clock,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "../../supabase/client";
import styles from "./styles/dashboard.module.css";

export default function Dashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [instructorName, setInstructorName] = useState("Instructor");
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError) {
        console.error("Unable to load instructor greeting:", authError);
        setCoursesLoading(false);
        setAssignmentsLoading(false);
        setAnnouncementsLoading(false);
        setAnnouncementsError("Unable to load announcements.");
        setEventsLoading(false);
        setEventsError("Unable to load events.");
        return;
      }

      const user = authData.user;
      if (!user) {
        setCoursesLoading(false);
        setAssignmentsLoading(false);
        setAnnouncementsLoading(false);
        setAnnouncementsError("Sign in to view announcements.");
        setEventsLoading(false);
        setEventsError("Sign in to view events.");
        return;
      }

      const { data: instructor, error: instructorError } = await supabase
        .from("instructors")
        .select("id, full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (instructorError) {
        console.error("Unable to load instructor name:", instructorError);
        setCoursesLoading(false);
        setAssignmentsLoading(false);
        setAnnouncementsLoading(false);
        setAnnouncementsError("Unable to load announcements.");
        setEventsLoading(false);
        setEventsError("Unable to load events.");
        return;
      }

      setInstructorName(
        instructor?.full_name ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "Instructor",
      );

      if (!instructor) {
        setCoursesLoading(false);
        setAssignmentsLoading(false);
        setAnnouncementsLoading(false);
        setAnnouncementsError("Instructor profile not found.");
        setEventsLoading(false);
        setEventsError("Instructor profile not found.");
        return;
      }

      const { data: instructorCourses, error: coursesError } = await supabase
        .from("view_instructor_courses")
        .select("*")
        .eq("instructor_id", instructor.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (coursesError) {
        console.error("Unable to load instructor courses:", coursesError);
        setCourses([]);
      } else {
        setCourses(instructorCourses || []);
      }

      const { data: instructorAssignments, error: assignmentsError } =
        await supabase
          .from("view_instructor_assignments")
          .select("*")
          .eq("instructor_id", instructor.id)
          .eq("is_published", true)
          .order("created_at", { ascending: false });

      if (!active) return;

      if (assignmentsError) {
        console.error(
          "Unable to load instructor assignments:",
          assignmentsError,
        );
        setAssignments([]);
      } else {
        setAssignments(instructorAssignments || []);
      }

      const { data: instructorAnnouncements, error: announcementsError } =
        await supabase
          .from("view_announcements")
          .select("id, title, body, created_at")
          .eq("created_by", user.id)
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(4);

      if (!active) return;

      if (announcementsError) {
        console.error(
          "Unable to load instructor announcements:",
          announcementsError,
        );
        setAnnouncementsError("Unable to load announcements.");
      } else {
        setAnnouncements(instructorAnnouncements || []);
      }

      const { data: instructorEvents, error: eventsError } = await supabase
        .from("view_events")
        .select(
          "id, title, description, starts_at, location, class_name, is_published, cover_url",
        )
        .eq("created_by", user.id)
        .gte("starts_at", new Date().toISOString())
        .order("starts_at", { ascending: true })
        .limit(4);

      if (!active) return;

      if (eventsError) {
        console.error("Unable to load instructor events:", eventsError);
        setEvents([]);
        setEventsError("Unable to load events.");
      } else {
        setEvents(instructorEvents || []);
      }

      setCoursesLoading(false);
      setAssignmentsLoading(false);
      setAnnouncementsLoading(false);
      setEventsLoading(false);
    }

    loadDashboardData().catch((error) => {
      console.error("Unable to load instructor dashboard:", error);
      if (active) {
        setCoursesLoading(false);
        setAssignmentsLoading(false);
        setAnnouncementsLoading(false);
        setAnnouncementsError("Unable to load announcements.");
        setEventsLoading(false);
        setEventsError("Unable to load events.");
      }
    });

    return () => {
      active = false;
    };
  }, [supabase]);

  return (
    <div className={styles.dashboardGrid}>
      {/* LEFT MAIN COLUMN */}
      <div className={styles.mainColumn}>
        {/* Greeting */}
        <div className={styles.pageHeader}>
          <h1 className={styles.greeting}>
            Welcome back, {instructorName}! 👋
          </h1>
          <p className={styles.subGreeting}>
            Inspire. Equip. Make a difference.
          </p>
        </div>

        {/* Hero Banner */}
        <div className={styles.heroBanner}>
          <button className={`${styles.heroArrow} ${styles.heroArrowLeft}`}>
            <ChevronLeft size={20} />
          </button>
          <span className={styles.heroTag}>
            {courses[0]?.is_published ? "Published Course" : "Featured Course"}
          </span>
          <h2 className={styles.heroTitle}>
            {courses[0]?.title ||
              (coursesLoading ? "Loading courses..." : "No courses yet")}
          </h2>
          <p className={styles.heroDesc}>
            {courses[0]?.description ||
              "Create a course for your class to get started."}
          </p>
          <Link href="/instructor/my-courses" className={styles.heroBtn}>
            {courses[0] ? "View Course" : "Create Course"}{" "}
            <ChevronRight size={16} />
          </Link>
          <button className={`${styles.heroArrow} ${styles.heroArrowRight}`}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Stats */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>
              <BookOpen size={20} />
            </div>
            <p className={styles.kpiLabel}>My Courses</p>
            <h3 className={styles.kpiValue}>
              {coursesLoading ? "…" : courses.length}
            </h3>
            <span className={styles.kpiSub}>Created</span>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>
              <Play size={20} />
            </div>
            <p className={styles.kpiLabel}>Lessons Completed</p>
            <h3 className={styles.kpiValue}>
              8 <span>of 24</span>
            </h3>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>
              <FileText size={20} />
            </div>
            <p className={styles.kpiLabel}>Assignments</p>
            <h3 className={styles.kpiValue}>
              {assignmentsLoading ? "…" : assignments.length}
            </h3>
            <span className={styles.kpiSub}>Posted</span>
          </div>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon}>
              <Award size={20} />
            </div>
            <p className={styles.kpiLabel}>Class Progress</p>
            <h3 className={styles.kpiValue}>68%</h3>
            <span className={styles.kpiSub}>Average</span>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Upcoming Events</h2>
            <p className={styles.sectionSubtitle}>
              Keep track of your next activities
            </p>
          </div>
          <Link href="/instructor/events" className={styles.viewAll}>
            View All Events <ChevronRight size={14} />
          </Link>
        </div>

        {eventsError ? (
          <p className={styles.eventState} role="alert">
            {eventsError}
          </p>
        ) : eventsLoading ? (
          <p className={styles.eventState}>Loading upcoming events...</p>
        ) : events.length === 0 ? (
          <Link href="/instructor/events" className={styles.eventState}>
            No upcoming events. Create an event to get started.
          </Link>
        ) : (
          <div className={styles.courseGrid}>
            {events.map((event) => (
              <Link
                key={event.id}
                href="/instructor/events"
                className={styles.courseCard}
              >
                <div
                  className={styles.courseImage}
                  style={
                    event.cover_url
                      ? { backgroundImage: `url("${event.cover_url}")` }
                      : undefined
                  }
                >
                  <span
                    className={`${styles.courseBadge} ${
                      event.is_published
                        ? styles.badgeProgress
                        : styles.badgeNotStarted
                    }`}
                  >
                    {event.is_published ? "Published" : "Draft"}
                  </span>
                </div>
                <div className={styles.courseBody}>
                  <h4 className={styles.courseTitle}>{event.title}</h4>
                  <p className={styles.courseDesc}>
                    {event.description || "Upcoming event"}
                  </p>
                  <div className={styles.courseMeta}>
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
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Courses */}
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>My Courses</h2>
            <p className={styles.sectionSubtitle}>
              Continue where you left off
            </p>
          </div>
          <Link href="/instructor/my-courses" className={styles.viewAll}>
            View All Courses <ChevronRight size={14} />
          </Link>
        </div>

        <div className={styles.courseGrid}>
          {coursesLoading ? (
            <p className={styles.courseEmpty}>Loading your courses...</p>
          ) : courses.length === 0 ? (
            <Link href="/instructor/my-courses" className={styles.courseEmpty}>
              No courses yet. Create your first course.
            </Link>
          ) : (
            courses
              .slice(0, 4)
              .map((course) => <CourseCard key={course.id} course={course} />)
          )}
        </div>

        {/* Assignments */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>
              <FileText size={18} /> Upcoming Assignments
            </h3>
            <Link href="/instructor/assignment" className={styles.viewAll}>
              View All <ChevronRight size={14} />
            </Link>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Posted</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {assignmentsLoading ? (
                <tr>
                  <td colSpan={5}>Loading assignments...</td>
                </tr>
              ) : assignments.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <Link
                      href="/instructor/assignment"
                      className={styles.assignmentEmptyLink}
                    >
                      No assignments yet. Create one.
                    </Link>
                  </td>
                </tr>
              ) : (
                assignments.slice(0, 5).map((assignment) => {
                  const status = getAssignmentStatus(assignment);

                  return (
                    <tr key={assignment.id}>
                      <td>
                        <button
                          type="button"
                          className={styles.assignmentTitleButton}
                          onClick={() => setSelectedAssignment(assignment)}
                        >
                          {assignment.title}
                        </button>
                      </td>
                      <td>{assignment.class_name || "All classes"}</td>
                      <td>{formatPostedDate(assignment.created_at)}</td>
                      <td>{formatDueDate(assignment.due_at)}</td>
                      <td>
                        <span
                          className={
                            status === "Published"
                              ? styles.badgeProgress
                              : status === "Closed"
                                ? styles.badgeNotStarted
                                : styles.badgePending
                          }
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

      {/* RIGHT COLUMN */}
      <div className={styles.rightColumn}>
        {/* <div className={styles.dateBox}>
          <Calendar size={20} color="var(--inst-primary)" />
          <div>
            <span className={styles.dateText}>April 27, 2025</span>
            <span className={styles.dayText}>Sunday</span>
          </div>
        </div> */}

        <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <Megaphone size={16} /> Announcements
            </h3>
            <Link href="/instructor/announcement" className={styles.viewAll}>
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {announcementsError ? (
            <p className={styles.announcementState} role="alert">
              {announcementsError}
            </p>
          ) : announcementsLoading ? (
            <p className={styles.announcementState}>
              Loading announcements…
            </p>
          ) : announcements.length === 0 ? (
            <p className={styles.announcementState}>
              No published announcements yet.
            </p>
          ) : (
            <ul className={styles.announcementList}>
              {announcements.map((announcement) => (
                <Announcement
                  key={announcement.id}
                  icon={<Megaphone size={14} />}
                  title={announcement.title}
                  text={announcement.body}
                  date={
                    announcement.created_at
                      ? new Date(
                          announcement.created_at,
                        ).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : ""
                  }
                />
              ))}
            </ul>
          )}
        </div>

        {/* <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <LinkIcon size={16} /> Quick Links
            </h3>
          </div>
          <Link href="/instructor/my-courses" className={styles.quickLink}>
            <div>
              <BookOpen size={16} /> View All Courses
            </div>{" "}
            <ChevronRight size={16} />
          </Link>
          <Link href="/instructor/assignment" className={styles.quickLink}>
            <div>
              <FileText size={16} /> My Assignments
            </div>{" "}
            <ChevronRight size={16} />
          </Link>
          <Link href="/instructor/pages/resources" className={styles.quickLink}>
            <div>
              <Folder size={16} /> Learning Resources
            </div>{" "}
            <ChevronRight size={16} />
          </Link>
          <div className={styles.quickLink}>
            <div>
              <Compass size={16} /> Pathfinder Handbook
            </div>{" "}
          </div>
        </div> */}

        <div className={styles.quoteCard}>
          <p className={styles.quoteText}>The love of Christ compels us</p>
          <p className={styles.quoteAuthor}>— Pathfinder Motto</p>
        </div>

        <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <PlayCircle size={16} /> Continue Learning
            </h3>
          </div>
          <div className={styles.continueCard}>
            <div
              className={styles.continueImage}
              style={
                courses[0]?.cover_url
                  ? { backgroundImage: `url("${courses[0].cover_url}")` }
                  : undefined
              }
            ></div>
            <div className={styles.continueInfo}>
              <h6>{courses[0]?.title || "No course selected"}</h6>
              <p>
                {courses[0]?.class_name || "Create a course to get started"}
              </p>
              <div className={styles.progressRow}>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: courses[0] ? "100%" : "0%" }}
                  ></div>
                </div>
                <span>{courses[0]?.is_published ? "Published" : "Draft"}</span>
              </div>
            </div>
          </div>
          <button className={styles.continueBtn}>Continue</button>
        </div>
      </div>

      {selectedAssignment && (
        <AssignmentModal
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  );
}

// Sub-components to keep the main file clean
function formatPostedDate(value) {
  if (!value) return "Unknown";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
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

function formatEventDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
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

function getAssignmentStatus(assignment) {
  if (!assignment.is_published) return "Draft";

  if (assignment.due_at) {
    const dueDate = new Date(assignment.due_at);
    if (!Number.isNaN(dueDate.getTime()) && dueDate.getTime() < Date.now()) {
      return "Closed";
    }
  }

  return "Published";
}

function AssignmentModal({ assignment, onClose }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const status = getAssignmentStatus(assignment);

  return (
    <div
      className={styles.assignmentModalBackdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={styles.assignmentModal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="assignment-modal-title"
      >
        <div className={styles.assignmentModalHeader}>
          <div>
            <span className={styles.assignmentModalClass}>
              {assignment.class_name || "All classes"}
            </span>
            <h2 id="assignment-modal-title">{assignment.title}</h2>
          </div>
          <button
            type="button"
            className={styles.assignmentModalClose}
            onClick={onClose}
            aria-label="Close assignment"
          >
            <X size={18} />
          </button>
        </div>

        <div className={styles.assignmentModalMeta}>
          <span>Due: {formatDueDate(assignment.due_at)}</span>
          <span
            className={
              status === "Closed"
                ? styles.badgeNotStarted
                : styles.badgeProgress
            }
          >
            {status}
          </span>
        </div>

        {assignment.instructions && (
          <div className={styles.assignmentModalInstructions}>
            <h3>Instructions</h3>
            <p>{assignment.instructions}</p>
          </div>
        )}

        {assignment.attachment_url && (
          <a
            href={assignment.attachment_url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.assignmentAttachment}
          >
            <FileText size={16} /> Open assignment attachment
          </a>
        )}
      </section>
    </div>
  );
}

function CourseCard({ course }) {
  return (
    <Link href="/instructor/my-courses" className={styles.courseCard}>
      <div
        className={styles.courseImage}
        style={
          course.cover_url
            ? { backgroundImage: `url("${course.cover_url}")` }
            : undefined
        }
      >
        <span
          className={`${styles.courseBadge} ${
            course.is_published ? styles.badgeProgress : styles.badgeNotStarted
          }`}
        >
          {course.is_published ? "Published" : "Draft"}
        </span>
      </div>
      <div className={styles.courseBody}>
        <h4 className={styles.courseTitle}>{course.title}</h4>
        <p className={styles.courseDesc}>{course.description}</p>
        <div className={styles.courseMeta}>
          <span>
            <BookOpen size={12} /> {course.class_name || "All classes"}
          </span>
          <span>
            <FileText size={12} /> {course.attachment_count || 0} PDFs
          </span>
        </div>
      </div>
    </Link>
  );
}

function Announcement({ icon, title, text, date }) {
  return (
    <li>
      <div className={styles.announcementIcon}>{icon}</div>
      <div>
        <h6>{title}</h6>
        <p>{text}</p>
        <span>{date}</span>
      </div>
    </li>
  );
}
