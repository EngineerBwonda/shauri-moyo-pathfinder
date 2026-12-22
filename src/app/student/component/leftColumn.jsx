import {
  Award,
  BookOpen,
  ChevronRight,
  FileText,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import PublishedCourseGrid from "./published-course-grid";
import styles from "./styles/leftColumn.module.css";

const assignments = [
  {
    title: "Community Service Report",
    course: "Community Service",
    due: "Apr 25, 2025",
    status: "Pending",
  },
  {
    title: "Outdoor Skills Quiz",
    course: "Outdoor Skills",
    due: "Apr 28, 2025",
    status: "Pending",
  },
  {
    title: "Bible Study Reflection",
    course: "Spiritual Growth",
    due: "May 2, 2025",
    status: "In Progress",
  },
];

export default function LeftColumn() {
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
            href="/componentc/pages/assignment"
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
              {assignments.map((assignment) => (
                <tr key={assignment.title}>
                  <td>{assignment.title}</td>
                  <td>{assignment.course}</td>
                  <td>{assignment.due}</td>
                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        assignment.status === "In Progress"
                          ? styles.statusProgress
                          : styles.statusPending
                      }`}
                    >
                      {assignment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
