"use client";

import { useState } from "react";
import { createClient } from "../../supabase/client";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Users,
  Mountain,
  AlertCircle,
  GraduationCap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import styles from "./styles.module.css";

/* ---------- Same email rule as other pages ---------- */
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

export default function InstructorLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address (e.g. you@example.com).");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (loginError) {
        if (/email not confirmed/i.test(loginError.message)) {
          setError(
            "Your email is not confirmed yet. Check your inbox for the confirmation link, then try again.",
          );
        } else if (/invalid login credentials/i.test(loginError.message)) {
          setError("Incorrect email or password. Please try again.");
        } else {
          setError(loginError.message);
        }
        return;
      }

      if (!data.user) {
        setError("Unable to sign in. Please try again.");
        return;
      }

      // Optional: verify this user is actually an instructor
      const role = data.user.user_metadata?.role;
      let { data: instructorRow } = await supabase
        .from("instructors")
        .select("id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (role === "instructor" && !instructorRow) {
        const metadata = data.user.user_metadata || {};
        const { data: createdInstructor, error: createError } = await supabase
          .from("instructors")
          .upsert(
            {
              user_id: data.user.id,
              full_name:
                metadata.full_name ||
                data.user.email?.split("@")[0] ||
                "Instructor",
              gender: metadata.gender || null,
              contact: metadata.contact || null,
            },
            { onConflict: "user_id" },
          )
          .select("id")
          .single();

        if (!createError) {
          instructorRow = createdInstructor;
        } else {
          console.error("Unable to create instructor profile:", createError);
        }
      }

      if (role !== "instructor" && !instructorRow) {
        setError(
          "This account is not registered as an instructor. Please use the main sign-in page.",
        );
        // Sign them out so they can't proceed with the wrong context
        await supabase.auth.signOut();
        return;
      }

      router.replace("/instructor");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      {/* LEFT SIDE */}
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
            className={styles.heroText}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className={styles.badge}>
              <Mountain size={15} />
              Instructor Portal
            </div>

            <h1>
              Guide with purpose.
              <span> Lead with heart.</span>
            </h1>

            <p>
              Sign in to manage your Pathfinder classes, track progress, and
              mentor the next generation in faith, service, and leadership.
            </p>
          </motion.div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <Users size={18} />
              </div>

              <div>
                <strong>Mentor Pathfinders</strong>
                <span>Guide classes, honors, and club activities.</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <GraduationCap size={18} />
              </div>

              <div>
                <strong>Track Progress</strong>
                <span>Manage attendance and achievements.</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <ShieldCheck size={18} />
              </div>

              <div>
                <strong>Secure & Organized</strong>
                <span>Your data is safely managed.</span>
              </div>
            </div>
          </div>

          <div className={styles.quote}>
            <span className={styles.quoteLine} />
            <p>&ldquo;Save to serve, and serve to save.&rdquo;</p>
          </div>
        </div>
      </section>

      {/* FORM SIDE */}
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
            <span className={styles.formEyebrow}>Instructor sign in</span>

            <h2>Welcome back, instructor</h2>

            <p>Sign in to access your instructor profile and classes.</p>
          </motion.div>

          {error && (
            <div className={styles.errorAlert} role="alert">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <motion.form
            onSubmit={handleLogin}
            className={styles.form}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* EMAIL */}
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email address</label>

              <div className={styles.inputWrapper}>
                <Mail size={19} />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  pattern="^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
                  title="Enter a valid email address, e.g. you@example.com"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className={styles.inputGroup}>
              <div className={styles.labelRow}>
                <label htmlFor="password">Password</label>

                <Link href="/forgot-password">Forgot password?</Link>
              </div>

              <div className={styles.inputWrapper}>
                <Lock size={19} />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className={styles.passwordButton}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in as instructor
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          {/* REGISTER */}
          <div className={styles.registerPrompt}>
            <span>Not an instructor yet?</span>
            <Link href="/new-instructor-signup">Register as instructor</Link>
          </div>

          <div className={styles.registerPrompt}>
            <span>Pathfinder?</span>
            <Link href="/new-member-login">Use main sign in</Link>
          </div>

          <div className={styles.approvalNotice}>
            <ShieldCheck size={18} className={styles.approvalIcon} />
            <div>
              <strong>Instructor accounts only</strong>
              <p>
                This portal is reserved for registered Pathfinder instructors.
                If you are a Pathfinder or parent, use the main sign-in page.
              </p>
            </div>
          </div>

          <p className={styles.terms}>
            By continuing, you agree to the Pathfinder platform&apos;s terms and
            privacy policy.
          </p>
        </div>
      </section>
    </main>
  );
}

// export default function NewInstructorLoginPage() {
//   return (
//     <div className="flex flex-col items-center justify-center min-h-screen py-2">
//       <h1 className="text-4xl font-bold mb-4">New Instructor Login</h1>
//       <p className="text-lg text-gray-600 mb-8">
//         Please log in to access your instructor dashboard.
//       </p>
//       <form className="w-full max-w-sm">
//         <div className="mb-4">
//           <label
//             className="block text-gray-700 text-sm font-bold mb-2"
//             htmlFor="email"
//           >
//             Email
//           </label>
//           <input
//             className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//             id="email"
//             type="email"
//             placeholder="Email"
//           />
//         </div>
//         <div className="mb-6">
//           <label
//             className="block text-gray-700 text-sm font-bold mb-2"
//             htmlFor="password"
//           >
//             Password
//           </label>
//           <input
//             className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
//             id="password"
//             type="password"
//             placeholder="********"
//           />
//         </div>
//         <div className="flex items-center justify-between">
//           <button
//             className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//             type="button"
//           >
//             Log In
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }
