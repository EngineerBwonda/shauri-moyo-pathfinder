import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle,
  Clock3,
  FileText,
  Folder,
  Link as LinkIcon,
  MapPin,
  PlayCircle,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./styles/section-page.module.css";
import PublishedCourseGrid from "./published-course-grid";

const sections = {
  courses: {
    title: "My Courses",
    description:
      "Explore your Pathfinder learning tracks and continue where you left off.",
    entries: [],
  },
  lessons: {
    title: "Lessons",
    description:
      "Review lesson material and pick up your learning where you left off.",
    entries: [
      {
        title: "Prayer and Daily Devotion",
        detail: "Spiritual Growth · 20 minutes",
        status: "In progress",
      },
      {
        title: "Pathfinder History",
        detail: "Pathfinder Basics · 15 minutes",
        status: "Completed",
      },
      {
        title: "Camp Safety Essentials",
        detail: "Outdoor Skills · 25 minutes",
        status: "Not started",
      },
      {
        title: "Serving Your Community",
        detail: "Community Service · 30 minutes",
        status: "Not started",
      },
    ],
  },
  assignments: {
    title: "Assignments",
    description: "Keep track of your work and upcoming submission dates.",
    entries: [
      {
        title: "Community Service Report",
        detail: "Community Service · Due April 25",
        status: "Due soon",
      },
      {
        title: "Daily Devotion Journal",
        detail: "Spiritual Growth · Due May 2",
        status: "In progress",
      },
      {
        title: "Outdoor Skills Checklist",
        detail: "Outdoor Skills · Due May 10",
        status: "Not started",
      },
    ],
  },
  resources: {
    title: "Resources",
    description:
      "Find helpful materials for your Pathfinder classes and activities.",
    entries: [
      {
        title: "Pathfinder Handbook",
        detail: "Reference guide · PDF",
        status: "Handbook",
      },
      {
        title: "Camping Skills Guide",
        detail: "Outdoor skills · Guide",
        status: "Guide",
      },
      {
        title: "Community Service Toolkit",
        detail: "Service planning · Toolkit",
        status: "Toolkit",
      },
      {
        title: "Bible Marking Guide",
        detail: "Faith and study · Guide",
        status: "Guide",
      },
    ],
  },
  progress: {
    title: "Progress",
    description: "See your learning activity and progress across your courses.",
    entries: [
      {
        title: "Spiritual Growth",
        detail: "8 lessons · 5 completed",
        status: "67%",
        progress: 67,
      },
      {
        title: "Outdoor Skills",
        detail: "10 lessons · Not started",
        status: "0%",
        progress: 0,
      },
      {
        title: "Community Service",
        detail: "6 lessons · 3 completed",
        status: "50%",
        progress: 50,
      },
      {
        title: "Leadership",
        detail: "8 lessons · Not started",
        status: "0%",
        progress: 0,
      },
    ],
  },
  calendar: {
    title: "Calendar",
    description:
      "Keep up with club meetings, learning activities, and due dates.",
    entries: [
      {
        title: "Pathfinder Club Meeting",
        detail: "April 27, 2025 · 10:00 AM",
        status: "Meeting",
      },
      {
        title: "Community Service Report",
        detail: "April 25, 2025 · Submission deadline",
        status: "Due date",
      },
      {
        title: "Pathfinder Camporee",
        detail: "May 16–18, 2025 · Club event",
        status: "Event",
      },
    ],
  },
  more: {
    title: "More",
    description: "Quick access to additional Pathfinder learning areas.",
    entries: [
      {
        title: "Awards and Honors",
        detail: "Explore honors and track your achievements.",
        status: "Awards",
      },
      {
        title: "Club Activities",
        detail: "Prepare for upcoming club and community activities.",
        status: "Activities",
      },
      {
        title: "Learning Resources",
        detail: "Browse guides and materials for your classes.",
        status: "Resources",
      },
    ],
  },
};

const sectionIcons = {
  courses: BookOpen,
  lessons: PlayCircle,
  assignments: FileText,
  resources: Folder,
  progress: TrendingUp,
  calendar: CalendarDays,
  more: LinkIcon,
};

const navigation = [
  { label: "Dashboard", href: "/student" },
  { label: "My Courses", href: "/student/pages/my-courses" },
  { label: "Lessons", href: "/student/lessons" },
  { label: "Assignments", href: "/student/pages/assignments" },
  { label: "Resources", href: "/student/pages/resources" },
  { label: "Progress", href: "/student/progress" },
  { label: "Calendar", href: "/student/calendar" },
];

export default function SectionPage({ section }) {
  if (!Object.hasOwn(sections, section)) {
    notFound();
  }

  const slug = section;
  const content = sections[slug];
  const Icon = sectionIcons[slug];
  const hasProgress = content.entries.some((entry) => "progress" in entry);

  return (
    <section className={styles.section}>
      <header className={styles.heading}>
        <span className={styles.eyebrow}>
          <Icon size={16} />
          Pathfinder Learning Hub
        </span>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </header>

      {hasProgress && (
        <div className={styles.summary}>
          <div className={styles.summaryIcon}>
            {slug === "progress" ? <Award size={20} /> : <BookOpen size={20} />}
          </div>
          <div>
            <strong>
              {slug === "progress" ? "Your learning journey" : "Your courses"}
            </strong>
            <p>
              {slug === "progress"
                ? "Keep building your skills one lesson at a time."
                : `${content.entries.length} learning tracks to explore`}
            </p>
          </div>
        </div>
      )}

      {slug === "courses" && <PublishedCourseGrid />}

      <div className={styles.entryList}>
        {content.entries.map((entry) => (
          <article className={styles.entry} key={entry.title}>
            <div className={styles.entryIcon}>
              {slug === "calendar" ? (
                <CalendarDays size={18} />
              ) : slug === "assignments" ? (
                <Clock3 size={18} />
              ) : slug === "lessons" ? (
                <PlayCircle size={18} />
              ) : slug === "resources" || slug === "more" ? (
                <Folder size={18} />
              ) : (
                <BookOpen size={18} />
              )}
            </div>
            <div className={styles.entryContent}>
              <div className={styles.entryTop}>
                <h2>{entry.title}</h2>
                <span
                  className={`${styles.status} ${
                    entry.status === "Completed" ? styles.completed : ""
                  }`}
                >
                  {entry.status === "Completed" && <CheckCircle size={13} />}
                  {entry.status}
                </span>
              </div>
              <p>{entry.detail}</p>
              {"progress" in entry && (
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label={`${entry.title} progress`}
                  aria-valuenow={entry.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span style={{ width: `${entry.progress}%` }} />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {slug === "more" && (
        <nav className={styles.moreLinks} aria-label="More learning areas">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
              <MapPin size={15} />
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
