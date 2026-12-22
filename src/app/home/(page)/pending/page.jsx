"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Mail,
  Users,
  ArrowRight,
  CheckCircle2,
  Mountain,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

export default function PendingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    let active = true;
    let checking = false;

    const checkStatus = async () => {
      if (checking) return;
      checking = true;

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!active) return;

        if (authError) {
          console.error(authError);
          return;
        }

        if (!user) {
          router.replace("/pages/loginc");
          return;
        }

        const { data: approvedMember, error: approvedMemberError } =
          await supabase
            .from("approved_members")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

        if (!active) return;

        if (approvedMemberError) {
          console.error(approvedMemberError);
          return;
        }

        if (approvedMember) {
          router.replace(
            approvedMember.role === "admin" ||
              approvedMember.role === "director"
              ? "/pages/admin"
              : "/pages/dashboard",
          );
          return;
        }

        const { data: member, error } = await supabase
          .from("members")
          .select("approval_status")
          .eq("id", user.id)
          .maybeSingle();

        if (!active) return;

        if (error || !member) {
          console.error(error || new Error("Member profile was not found."));
          return;
        }

        if (member.approval_status === "rejected") {
          router.replace("/pages/rejected");
          return;
        }

        if (member.approval_status === "approved") {
          router.replace("/pages/loginc");
        }
      } finally {
        checking = false;
      }
    };

    checkStatus();
    const statusCheckInterval = window.setInterval(checkStatus, 15000);

    return () => {
      active = false;
      window.clearInterval(statusCheckInterval);
    };
  }, [router, supabase]);

  return (
    <main className={styles.page}>
      {/* LEFT INFORMATION PANEL */}
      <section className={styles.visualSection}>
        <div className={styles.visualOverlay} />

        <div className={styles.visualContent}>
          <Link href="/" className={styles.logo}>
            <div className={styles.logoMark}>P</div>

            <div>
              <strong>PATHFINDER</strong>
              <span>CLUB MANAGEMENT</span>
            </div>
          </Link>

          <motion.div
            className={styles.heroContent}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className={styles.badge}>
              <Mountain size={15} />
              Almost there
            </div>

            <h1>
              You&apos;re on the
              <span> right path.</span>
            </h1>

            <p>
              Your registration has been received. Our team is reviewing your
              details to make sure everything is set up correctly before
              welcoming you into the club.
            </p>

            <div className={styles.benefits}>
              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>Registration received</strong>
                  <span>Your account has been created successfully.</span>
                </div>
              </div>

              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <Clock size={18} />
                </div>

                <div>
                  <strong>Awaiting review</strong>
                  <span>
                    An administrator is currently verifying your account.
                  </span>
                </div>
              </div>

              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>You&apos;ll be notified</strong>
                  <span>You can sign in as soon as you&apos;re approved.</span>
                </div>
              </div>
            </div>
          </motion.div>

          <div className={styles.bottomMessage}>
            <span />
            <p>Learn. Serve. Lead. Grow.</p>
          </div>
        </div>
      </section>

      {/* STATUS PANEL */}
      <section className={styles.formSection}>
        <div className={styles.formContainer}>
          <Link href="/" className={styles.mobileLogo}>
            <div className={styles.logoMark}>P</div>

            <div>
              <strong>PATHFINDER</strong>
              <span>CLUB MANAGEMENT</span>
            </div>
          </Link>

          <motion.div
            className={styles.formHeader}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className={styles.formEyebrow}>Account status</span>

            <h2>Awaiting approval</h2>

            <p>
              Your account has been created. You&apos;ll have full access once
              an administrator approves your registration.
            </p>
          </motion.div>

          <motion.div
            className={styles.statusCard}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            <div className={styles.statusSpinnerWrapper}>
              <span className={styles.statusSpinner} />
            </div>

            <div className={styles.statusText}>
              <strong>Review in progress</strong>
              <span>This usually takes less than 24 hours.</span>
            </div>
          </motion.div>

          <motion.div
            className={styles.infoList}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className={styles.infoItem}>
              <ShieldCheck size={18} className={styles.infoIcon} />
              <div>
                <strong>Secure review</strong>
                <span>
                  Only administrators can see your registration details.
                </span>
              </div>
            </div>

            <div className={styles.infoItem}>
              <Mail size={18} className={styles.infoIcon} />
              <div>
                <strong>Check your email</strong>
                <span>
                  We may contact you if additional information is needed.
                </span>
              </div>
            </div>

            <div className={styles.infoItem}>
              <Users size={18} className={styles.infoIcon} />
              <div>
                <strong>Need help?</strong>
                <span>Reach out to your club leader for assistance.</span>
              </div>
            </div>
          </motion.div>

          <Link href="/pages/loginc" className={styles.submitButton}>
            Login to your account
            <ArrowRight size={18} />
          </Link>

          <div className={styles.securityNote}>
            <ShieldCheck size={15} />

            <span>Your account information is securely protected.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
