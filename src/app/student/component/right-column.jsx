"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Megaphone,
  BookOpen,
  FileText,
  Link as LinkIcon,
  Folder,
  Compass,
  PlayCircle,
  ChevronRight,
} from "lucide-react";
import { createClient } from "../../supabase/client";
import styles from "./styles/right-column.module.css";

export default function RightColumn() {
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const supabase = createClient();
        const { data: auth, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!auth?.user) {
          throw new Error("Sign in to view announcements.");
        }

        const { data: registration, error: registrationError } = await supabase
          .from("registrations")
          .select("ay_class")
          .eq("user_id", auth.user.id)
          .maybeSingle();
        if (registrationError) throw registrationError;
        if (!registration) {
          throw new Error("Student registration not found.");
        }

        const slug = (registration.ay_class || "").split(" ")[0].toLowerCase();
        let classId = null;
        if (slug) {
          const { data: studentClass, error: classError } = await supabase
            .from("classes")
            .select("id")
            .eq("slug", slug)
            .maybeSingle();
          if (classError) throw classError;
          classId = studentClass?.id || null;
        }

        let query = supabase
          .from("view_announcements")
          .select("id, title, body, class_name, class_id, created_at")
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(4);

        if (classId) {
          query = query.or(`class_id.eq.${classId},class_id.is.null`);
        } else {
          query = query.is("class_id", null);
        }

        const { data, error } = await query;
        if (error) throw error;
        if (cancelled) return;
        setAnnouncements(data || []);
      } catch (error) {
        console.error("Unable to load student announcements:", error);
        if (!cancelled) {
          setAnnouncementsError(
            error?.message || "Unable to load announcements.",
          );
        }
      } finally {
        if (!cancelled) setAnnouncementsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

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
          <Link
            href="/student/announcement"
            style={{ fontSize: "12px", color: "var(--primary-green)" }}
          >
            View all
          </Link>
        </div>
        {announcementsError ? (
          <p className={styles.announcementState} role="alert">
            {announcementsError}
          </p>
        ) : announcementsLoading ? (
          <p className={styles.announcementState}>Loading announcements…</p>
        ) : announcements.length === 0 ? (
          <p className={styles.announcementState}>No recent announcements.</p>
        ) : (
          <ul className={styles.announcementList}>
            {announcements.map((announcement) => (
              <li key={announcement.id} className={styles.announcementItem}>
                <div className={styles.announcementIcon}>
                  <Megaphone size={14} />
                </div>
                <div className={styles.announcementContent}>
                  <h6>{announcement.title}</h6>
                  <p>{announcement.body}</p>
                  <span className={styles.announcementDate}>
                    {announcement.created_at
                      ? new Date(announcement.created_at).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )
                      : ""}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* QUICK LINKS */}
      {/* <div className={styles.card}>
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
      </div> */}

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
