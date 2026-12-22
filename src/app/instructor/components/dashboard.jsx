"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Megaphone,
  Calendar,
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
} from "lucide-react";
import Link from "next/link";
import { createClient } from "../../supabase/client";
import styles from "./styles/dashboard.module.css";

export default function Dashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [instructorName, setInstructorName] = useState("Instructor");

  useEffect(() => {
    let active = true;

    async function loadInstructorName() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError) {
        console.error("Unable to load instructor greeting:", authError);
        return;
      }

      const user = authData.user;
      if (!user) return;

      const { data: instructor, error: instructorError } = await supabase
        .from("instructors")
        .select("full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (instructorError) {
        console.error("Unable to load instructor name:", instructorError);
      }

      setInstructorName(
        instructor?.full_name ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "Instructor",
      );
    }

    loadInstructorName().catch((error) => {
      console.error("Unable to load instructor greeting:", error);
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
          <span className={styles.heroTag}>Featured Course</span>
          <h2 className={styles.heroTitle}>Outdoor Skills</h2>
          <p className={styles.heroDesc}>
            Build essential outdoor skills for camping, hiking, and survival.
          </p>
          <Link href="/instructor/pages/my-courses" className={styles.heroBtn}>
            View Course <ChevronRight size={16} />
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
            <h3 className={styles.kpiValue}>4</h3>
            <span className={styles.kpiSub}>Enrolled</span>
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
            <p className={styles.kpiLabel}>Pending Assignments</p>
            <h3 className={styles.kpiValue}>3</h3>
            <span className={styles.kpiSub}>Due soon</span>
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

        {/* Courses */}
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>My Courses</h2>
            <p className={styles.sectionSubtitle}>
              Continue where you left off
            </p>
          </div>
          <Link href="/instructor/pages/my-courses" className={styles.viewAll}>
            View All Courses <ChevronRight size={14} />
          </Link>
        </div>

        <div className={styles.courseGrid}>
          <CourseCard
            title="Spiritual Growth"
            desc="Build a deeper relationship with God through His Word and prayer."
            progress={67}
            img="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
            lessons={8}
            assignments={2}
          />
          <CourseCard
            title="Outdoor Skills"
            desc="Learn essential outdoor skills for camping, hiking, and survival."
            progress={50}
            img="https://images.unsplash.com/photo-1501555088652-021faa106b9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
            lessons={10}
            assignments={1}
          />
          <CourseCard
            title="Community Service"
            desc="Make a difference in your community through service and kindness."
            progress={0}
            img="https://images.unsplash.com/photo-1593113589914-07599018dd2a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
            lessons={6}
            assignments={1}
            notStarted
          />
          <CourseCard
            title="Leadership"
            desc="Develop your leadership skills and learn to serve with confidence."
            progress={0}
            img="https://images.unsplash.com/photo-1502481851512-e9e2529bfbf9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
            lessons={8}
            assignments={0}
            notStarted
          />
        </div>

        {/* Assignments */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>
              <FileText size={18} /> Upcoming Assignments
            </h3>
            <Link
              href="/instructor/pages/assignements"
              className={styles.viewAll}
            >
              View All <ChevronRight size={14} />
            </Link>
          </div>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Community Service Report</td>
                <td>Community Service</td>
                <td>Apr 25, 2025</td>
                <td>
                  <span className={styles.badgePending}>Pending</span>
                </td>
              </tr>
              <tr>
                <td>Outdoor Skills Quiz</td>
                <td>Outdoor Skills</td>
                <td>Apr 28, 2025</td>
                <td>
                  <span className={styles.badgePending}>Pending</span>
                </td>
              </tr>
              <tr>
                <td>Bible Study Reflection</td>
                <td>Spiritual Growth</td>
                <td>May 2, 2025</td>
                <td>
                  <span className={styles.badgeProgress}>In Progress</span>
                </td>
              </tr>
              <tr>
                <td>Leadership Journal</td>
                <td>Leadership</td>
                <td>May 5, 2025</td>
                <td>
                  <span className={styles.badgeNotStarted}>Not Started</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* RIGHT COLUMN */}
      <div className={styles.rightColumn}>
        <div className={styles.dateBox}>
          <Calendar size={20} color="var(--inst-primary)" />
          <div>
            <span className={styles.dateText}>April 27, 2025</span>
            <span className={styles.dayText}>Sunday</span>
          </div>
        </div>

        <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <Megaphone size={16} /> Announcements
            </h3>
            <span className={styles.viewAll}>View all</span>
          </div>
          <ul className={styles.announcementList}>
            <Announcement
              icon={<Calendar size={14} />}
              title="Next Club Meeting"
              text="Our next Pathfinder meeting will be on April 27, 2025, at 10:00 AM."
              date="Apr 20, 2025"
            />
            <Announcement
              icon={<BookOpen size={14} />}
              title="New Lesson Added"
              text='The "Outdoor Skills" lesson has been added to the Basic Training course.'
              date="Apr 16, 2025"
            />
            <Announcement
              icon={<FileText size={14} />}
              title="Assignment Reminder"
              text='Please submit your "Community Service Report" by April 25, 2025.'
              date="Apr 16, 2025"
            />
            <Announcement
              icon={<Calendar size={14} />}
              title="Upcoming Event"
              text="Pathfinder Camporee 2025 will be held from May 16-18, 2025."
              date="Apr 12, 2025"
            />
          </ul>
        </div>

        <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <LinkIcon size={16} /> Quick Links
            </h3>
          </div>
          <Link
            href="/instructor/pages/my-courses"
            className={styles.quickLink}
          >
            <div>
              <BookOpen size={16} /> View All Courses
            </div>{" "}
            <ChevronRight size={16} />
          </Link>
          <Link
            href="/instructor/pages/assignements"
            className={styles.quickLink}
          >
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
        </div>

        <div className={styles.quoteCard}>
          <p className={styles.quoteText}>
            The more you learn, the more you can serve.
          </p>
          <p className={styles.quoteAuthor}>— Pathfinder Motto</p>
        </div>

        <div className={styles.sideCard}>
          <div className={styles.sideCardHeader}>
            <h3>
              <PlayCircle size={16} /> Continue Learning
            </h3>
          </div>
          <div className={styles.continueCard}>
            <div className={styles.continueImage}></div>
            <div className={styles.continueInfo}>
              <h6>Spiritual Growth</h6>
              <p>Lesson 3: Prayer and Daily Devotion</p>
              <div className={styles.progressRow}>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: "67%" }}
                  ></div>
                </div>
                <span>67%</span>
              </div>
            </div>
          </div>
          <button className={styles.continueBtn}>Continue</button>
        </div>
      </div>
    </div>
  );
}

// Sub-components to keep the main file clean
function CourseCard({
  title,
  desc,
  progress,
  img,
  lessons,
  assignments,
  notStarted,
}) {
  return (
    <div className={styles.courseCard}>
      <div
        className={styles.courseImage}
        style={{ backgroundImage: `url('${img}')` }}
      >
        <span
          className={`${styles.courseBadge} ${notStarted ? styles.badgeNotStarted : styles.badgeProgress}`}
        >
          {notStarted ? "Not Started" : "In Progress"}
        </span>
      </div>
      <div className={styles.courseBody}>
        <h4 className={styles.courseTitle}>{title}</h4>
        <p className={styles.courseDesc}>{desc}</p>
        <div className={styles.progressRow}>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span>{progress}%</span>
        </div>
        <div className={styles.courseMeta}>
          <span>
            <BookOpen size={12} /> {lessons} Lessons
          </span>
          <span>
            <FileText size={12} /> {assignments} Assignments
          </span>
        </div>
      </div>
    </div>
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
