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
  Crown,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import styles from "./styles.module.css";

/* ---------- Same email rule as other pages ---------- */
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

export default function AdminLoginPage() {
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

    // 1. Validate email format
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address (e.g. you@example.com).");
      return;
    }

    setLoading(true);

    try {
      // 2. Authenticate with Supabase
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

      // 3. Verify admin privileges
      //    - Row in public.admins  OR  - role === "director" in metadata
      const role = data.user.user_metadata?.role;

      const { data: adminRow, error: adminErr } = await supabase
        .from("directors")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();

      if (adminErr) {
        setError(
          `Could not verify admin access: ${adminErr.message}. Please try again.`,
        );
        await supabase.auth.signOut();
        return;
      }

      const isAdmin = Boolean(adminRow) || role === "director";

      if (!isAdmin) {
        setError(
          "This account does not have admin access. Please use the main sign-in page.",
        );
        await supabase.auth.signOut();
        return;
      }

      // 4. Go to dashboard
      router.replace("/admin");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      {/* LEFT VISUAL */}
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
              <Crown size={15} />
              Administration Portal
            </div>

            <h1>
              Manage the club.
              <span> Serve the mission.</span>
            </h1>

            <p>
              Sign in to oversee Pathfinders, instructors, applications, and
              club-wide activities from one secure dashboard.
            </p>
          </motion.div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <LayoutDashboard size={18} />
              </div>
              <div>
                <strong>Centralized Dashboard</strong>
                <span>All members and records in one place.</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <Users size={18} />
              </div>
              <div>
                <strong>Manage Roles</strong>
                <span>Promote instructors and manage access.</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <strong>Secure Access</strong>
                <span>Only authorized leadership can sign in here.</span>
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
            <span className={styles.formEyebrow}>Administrator access</span>

            <h2>Sign in to the admin panel</h2>

            <p>Use your director or admin credentials to continue.</p>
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
                  placeholder="admin@example.com"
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
                  Sign in to admin
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          {/* LINKS */}
          <div className={styles.registerPrompt}>
            <span>Not an admin?</span>
            <Link href="/pages/loginc">Use main sign in</Link>
          </div>

          <div className={styles.registerPrompt}>
            <span>New director?</span>
            <Link href="/admin-signup">Create director account</Link>
          </div>

          <div className={styles.approvalNotice}>
            <ShieldCheck size={18} className={styles.approvalIcon} />
            <div>
              <strong>Restricted access</strong>
              <p>
                This portal is reserved for users with admin privileges. If you
                are a Pathfinder, parent, or instructor, please use the standard
                sign-in page.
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

// "use client";

// import { useState } from "react";
// import { createClient } from "../../supabase/client";
// import {
//   Eye,
//   EyeOff,
//   Mail,
//   Lock,
//   ArrowRight,
//   ShieldCheck,
//   Users,
//   Mountain,
//   AlertCircle,
//   Crown,
//   LayoutDashboard,
// } from "lucide-react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import { motion } from "framer-motion";

// import styles from "./styles.module.css";

// /* ---------- Same email rule as other pages ---------- */
// const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
// const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

// export default function AdminLoginPage() {
//   const router = useRouter();
//   const supabase = createClient();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   async function handleLogin(e) {
//     e.preventDefault();
//     setError("");

//     if (!isValidEmail(email)) {
//       setError("Please enter a valid email address (e.g. you@example.com).");
//       return;
//     }

//     setLoading(true);

//     try {
//       // 1. Authenticate
//       const { data, error: loginError } =
//         await supabase.auth.signInWithPassword({
//           email: email.trim().toLowerCase(),
//           password,
//         });

//       if (loginError) {
//         if (/email not confirmed/i.test(loginError.message)) {
//           setError(
//             "Your email is not confirmed yet. Check your inbox for the confirmation link, then try again.",
//           );
//         } else if (/invalid login credentials/i.test(loginError.message)) {
//           setError("Incorrect email or password. Please try again.");
//         } else {
//           setError(loginError.message);
//         }
//         return;
//       }

//       if (!data.user) {
//         setError("Unable to sign in. Please try again.");
//         return;
//       }

//       // 2. Verify admin privileges (admins table OR director role)
//       const role = data.user.user_metadata?.role;

//       const { data: adminRow, error: adminErr } = await supabase
//         .from("admins")
//         .select("id")
//         .eq("id", data.user.id)
//         .maybeSingle();

//       if (adminErr) {
//         setError(
//           `Could not verify admin access: ${adminErr.message}. Please try again.`,
//         );
//         await supabase.auth.signOut();
//         return;
//       }

//       const isAdmin = Boolean(adminRow) || role === "director";

//       if (!isAdmin) {
//         setError(
//           "This account does not have admin access. Please use the main sign-in page.",
//         );
//         await supabase.auth.signOut();
//         return;
//       }

//       // 3. Go to dashboard
//       router.replace("/admin");
//     } catch (err) {
//       console.error(err);
//       setError("Something went wrong. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className={styles.page}>
//       {/* LEFT VISUAL */}
//       <section className={styles.visualSection}>
//         <div className={styles.visualOverlay} />

//         <div className={styles.visualContent}>
//           <Link href="/" className={styles.logo}>
//             <div className={styles.logoMark}>P</div>
//             <div>
//               <strong>PATHFINDER</strong>
//               <span>CLUB MANAGEMENT</span>
//             </div>
//           </Link>

//           <motion.div
//             className={styles.heroText}
//             initial={{ opacity: 0, y: 30 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7 }}
//           >
//             <div className={styles.badge}>
//               <Crown size={15} />
//               Administration Portal
//             </div>

//             <h1>
//               Manage the club.
//               <span> Serve the mission.</span>
//             </h1>

//             <p>
//               Sign in to oversee Pathfinders, instructors, applications, and
//               club-wide activities from one secure dashboard.
//             </p>
//           </motion.div>

//           <div className={styles.features}>
//             <div className={styles.feature}>
//               <div className={styles.featureIcon}>
//                 <LayoutDashboard size={18} />
//               </div>
//               <div>
//                 <strong>Centralized Dashboard</strong>
//                 <span>All members and records in one place.</span>
//               </div>
//             </div>

//             <div className={styles.feature}>
//               <div className={styles.featureIcon}>
//                 <Users size={18} />
//               </div>
//               <div>
//                 <strong>Manage Roles</strong>
//                 <span>Promote instructors and manage access.</span>
//               </div>
//             </div>

//             <div className={styles.feature}>
//               <div className={styles.featureIcon}>
//                 <ShieldCheck size={18} />
//               </div>
//               <div>
//                 <strong>Secure Access</strong>
//                 <span>Only authorized leadership can sign in here.</span>
//               </div>
//             </div>
//           </div>

//           <div className={styles.quote}>
//             <span className={styles.quoteLine} />
//             <p>&ldquo;Save to serve, and serve to save.&rdquo;</p>
//           </div>
//         </div>
//       </section>

//       {/* FORM SIDE */}
//       <section className={styles.formSection}>
//         <div className={styles.formContainer}>
//           <Link href="/" className={styles.mobileLogo}>
//             <div className={styles.logoMark}>P</div>
//             <div>
//               <strong>PATHFINDER</strong>
//               <span>CLUB MANAGEMENT</span>
//             </div>
//           </Link>

//           <motion.div
//             className={styles.formHeader}
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.5 }}
//           >
//             <span className={styles.formEyebrow}>Administrator access</span>

//             <h2>Sign in to the admin panel</h2>

//             <p>Use your director or admin credentials to continue.</p>
//           </motion.div>

//           {error && (
//             <div className={styles.errorAlert} role="alert">
//               <AlertCircle size={15} /> {error}
//             </div>
//           )}

//           <motion.form
//             onSubmit={handleLogin}
//             className={styles.form}
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//           >
//             {/* EMAIL */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="email">Email address</label>

//               <div className={styles.inputWrapper}>
//                 <Mail size={19} />

//                 <input
//                   id="email"
//                   name="email"
//                   type="email"
//                   placeholder="admin@example.com"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                   autoComplete="email"
//                   pattern="^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
//                   title="Enter a valid email address, e.g. you@example.com"
//                 />
//               </div>
//             </div>

//             {/* PASSWORD */}
//             <div className={styles.inputGroup}>
//               <div className={styles.labelRow}>
//                 <label htmlFor="password">Password</label>
//                 <Link href="/forgot-password">Forgot password?</Link>
//               </div>

//               <div className={styles.inputWrapper}>
//                 <Lock size={19} />

//                 <input
//                   id="password"
//                   name="password"
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Enter your password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                   autoComplete="current-password"
//                 />

//                 <button
//                   type="button"
//                   className={styles.passwordButton}
//                   onClick={() => setShowPassword(!showPassword)}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                 >
//                   {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
//                 </button>
//               </div>
//             </div>

//             {/* SUBMIT */}
//             <button
//               type="submit"
//               className={styles.submitButton}
//               disabled={loading}
//             >
//               {loading ? (
//                 <>
//                   <span className={styles.spinner} />
//                   Signing in...
//                 </>
//               ) : (
//                 <>
//                   Sign in to admin
//                   <ArrowRight size={18} />
//                 </>
//               )}
//             </button>
//           </motion.form>

//           {/* LINKS */}
//           <div className={styles.registerPrompt}>
//             <span>Not an admin?</span>
//             <Link href="/pages/loginc">Use main sign in</Link>
//           </div>

//           <div className={styles.registerPrompt}>
//             <span>New director?</span>
//             <Link href="/pages/director-register">Create director account</Link>
//           </div>

//           <div className={styles.approvalNotice}>
//             <ShieldCheck size={18} className={styles.approvalIcon} />
//             <div>
//               <strong>Restricted access</strong>
//               <p>
//                 This portal is reserved for users with admin privileges. If you
//                 are a Pathfinder, parent, or instructor, please use the standard
//                 sign-in page.
//               </p>
//             </div>
//           </div>

//           <p className={styles.terms}>
//             By continuing, you agree to the Pathfinder platform&apos;s terms and
//             privacy policy.
//           </p>
//         </div>
//       </section>
//     </main>
//   );
// }
