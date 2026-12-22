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
} from "lucide-react";
import styles from "./styles/right-column.module.css";

export default function RightColumn() {
  return (
    <div>
      {/* ANNOUNCEMENTS */}
      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ fontSize: "18px" }}>
            <Megaphone
              size={18}
              style={{ marginRight: "8px", verticalAlign: "middle" }}
            />
            Announcements
          </h2>
          <a
            href="#"
            style={{ fontSize: "12px", color: "var(--primary-green)" }}
          >
            View all
          </a>
        </div>
        <ul className={styles.announcementList}>
          <li className={styles.announcementItem}>
            <div className={styles.announcementIcon}>
              <Calendar size={14} />
            </div>
            <div className={styles.announcementContent}>
              <h6>Next Club Meeting </h6>
              <p>
                Our next Pathfinder meeting will be on April 27, 2025, at 10:00
                AM.
              </p>
              <span className={styles.announcementDate}>Apr 20, 2025</span>
            </div>
          </li>
          <li className={styles.announcementItem}>
            <div className={styles.announcementIcon}>
              <BookOpen size={14} />
            </div>
            <div className={styles.announcementContent}>
              <h6>New Lesson Added</h6>
              <p>
                The Outdoor Skills lesson has been added to the Basic Training
                course.
              </p>
              <span className={styles.announcementDate}>Apr 18, 2025</span>
            </div>
          </li>
          <li className={styles.announcementItem}>
            <div className={styles.announcementIcon}>
              <FileText size={14} />
            </div>
            <div className={styles.announcementContent}>
              <h6>Assignment Reminder</h6>
              <p>
                Please submit your Community Service Report by April 25, 2025.
              </p>
              <span className={styles.announcementDate}>Apr 16, 2025</span>
            </div>
          </li>
          <li className={styles.announcementItem}>
            <div className={styles.announcementIcon}>
              <Calendar size={14} />
            </div>
            <div className={styles.announcementContent}>
              <h6>Upcoming Event</h6>
              <p>Pathfinder Camporee 2025 will be held from May 16-18, 2025.</p>
              <span className={styles.announcementDate}>Apr 12, 2025</span>
            </div>
          </li>
        </ul>
      </div>

      {/* QUICK LINKS */}
      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle} style={{ fontSize: "18px" }}>
            <LinkIcon
              size={18}
              style={{ marginRight: "8px", verticalAlign: "middle" }}
            />
            Quick Links
          </h2>
        </div>
        <a href="#" className={styles.quickLink}>
          <div className={styles.quickLinkLeft}>
            <BookOpen size={16} /> View All Courses
          </div>
          <ChevronRight size={16} />
        </a>
        <a href="#" className={styles.quickLink}>
          <div className={styles.quickLinkLeft}>
            <FileText size={16} /> My Assignments
          </div>
          <ChevronRight size={16} />
        </a>
        <a href="#" className={styles.quickLink}>
          <div className={styles.quickLinkLeft}>
            <Folder size={16} /> Learning Resources
          </div>
          <ChevronRight size={16} />
        </a>
        <a href="#" className={styles.quickLink}>
          <div className={styles.quickLinkLeft}>
            <Compass size={16} /> Pathfinder Handbook
          </div>
          <ChevronRight size={16} />
        </a>
      </div>

      {/* QUOTE CARD */}
      <div className={styles.quoteCard}>
        <p className={styles.quoteText}>
          The more you learn, the more you can serve.
        </p>
        <p className={styles.quoteAuthor}>— Pathfinder Motto</p>
      </div>

      {/* CONTINUE LEARNING */}
      <div className={styles.card}>
        <div className={styles.sectionHeader} style={{ marginBottom: "16px" }}>
          <h2 className={styles.sectionTitle} style={{ fontSize: "18px" }}>
            <PlayCircle
              size={18}
              style={{ marginRight: "8px", verticalAlign: "middle" }}
            />
            Continue Learning
          </h2>
        </div>
        <div className={styles.continueCard}>
          <div className={styles.continueImage}></div>
          <div className={styles.continueInfo}>
            <h6>Spiritual Growth</h6>
            <p>Lesson 3: Prayer and Daily Devotion</p>
            <div className={styles.progressBar} style={{ marginBottom: "4px" }}>
              <div
                className={styles.progressFill}
                style={{ width: "67%" }}
              ></div>
            </div>
            <div className={styles.progressText} style={{ marginBottom: 0 }}>
              <span></span>
              <span>67%</span>
            </div>
          </div>
        </div>
        <button className={styles.continueBtn}>Continue</button>
      </div>
    </div>
  );
}
