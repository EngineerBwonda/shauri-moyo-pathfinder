"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  Users,
  CheckCircle2,
  Mountain,
  Phone,
  AlertCircle,
} from "lucide-react";

import { createClient } from "../../supabase/client";
import styles from "./styles.module.css";

/* ---------- Email format (same rule as other pages) ---------- */
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

export default function InstructorRegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    gender: "",
    email: "",
    contact: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validate = () => {
    if (!formData.fullName.trim()) return "Please enter your full name.";
    if (!formData.gender) return "Please select your gender.";
    if (!formData.email.trim()) return "Please enter your email address.";
    if (!isValidEmail(formData.email))
      return "Please enter a valid email address (e.g. you@example.com).";
    if (!formData.contact.trim()) return "Please enter your contact number.";
    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.contact.trim()))
      return "Please enter a valid contact number.";
    if (!formData.password) return "Please create a password.";
    if (formData.password.length < 6)
      return "Password must be at least 6 characters.";
    if (formData.password !== formData.confirmPassword)
      return "Passwords do not match.";
    if (!formData.terms) return "Please accept the terms and privacy policy.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    const createdAt = new Date().toISOString();

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            gender: formData.gender,
            contact: formData.contact.trim(),
            role: "instructor",
            created_at: createdAt,
          },
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (!authData.user) {
        setError("Unable to create account. Please try again.");
        return;
      }

      if (authData.session) {
        const { error: profileError } = await supabase
          .from("instructors")
          .upsert(
            {
              user_id: authData.user.id,
              full_name: formData.fullName.trim(),
              gender: formData.gender,
              contact: formData.contact.trim(),
            },
            { onConflict: "user_id" },
          );

        if (profileError) {
          console.error(
            "Instructor account created but profile setup failed:",
            profileError,
          );
        }
      }

      router.replace("/new-instructor-login");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      {/* LEFT VISUAL PANEL */}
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
              Instructor Registration
            </div>

            <h1>
              Lead the next
              <span> generation.</span>
            </h1>

            <p>
              Join the Pathfinder team as an instructor. Guide young people in
              spiritual growth, service, adventure, leadership, and character.
            </p>

            <div className={styles.benefits}>
              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>Mentor Pathfinders</strong>
                  <span>Guide classes, honors, and club activities.</span>
                </div>
              </div>

              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>Track Progress</strong>
                  <span>Manage attendance and achievements.</span>
                </div>
              </div>

              <div className={styles.benefit}>
                <div className={styles.benefitIcon}>
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <strong>Grow &amp; Serve</strong>
                  <span>Lead by example in service and faith.</span>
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

      {/* FORM */}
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
            <span className={styles.formEyebrow}>Get started</span>

            <h2>Create instructor account</h2>

            <p>Register as a Pathfinder instructor to begin.</p>
          </motion.div>

          {error && (
            <div className={styles.errorAlert} role="alert">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          {success && (
            <div className={styles.successAlert} role="alert">
              <strong>Registration successful!</strong>
              <br />
              {success}
            </div>
          )}

          <motion.form
            onSubmit={handleSubmit}
            className={styles.form}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {/* FULL NAME */}
            <div className={styles.inputGroup}>
              <label htmlFor="fullName">Full name</label>

              <div className={styles.inputWrapper}>
                <User size={18} />

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Jane Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </div>
            </div>

            {/* GENDER */}
            <div className={styles.inputGroup}>
              <label htmlFor="gender">Gender</label>

              <div className={styles.selectWrapper}>
                <Users size={18} />

                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select gender
                  </option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>
            </div>

            {/* EMAIL */}
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email address</label>

              <div className={styles.inputWrapper}>
                <Mail size={18} />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  pattern="^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"
                  title="Enter a valid email address, e.g. you@example.com"
                />
              </div>
            </div>

            {/* CONTACT */}
            <div className={styles.inputGroup}>
              <label htmlFor="contact">Contact</label>

              <div className={styles.inputWrapper}>
                <Phone size={18} />

                <input
                  id="contact"
                  name="contact"
                  type="tel"
                  placeholder="+254 700 000 000"
                  value={formData.contact}
                  onChange={handleChange}
                  required
                  autoComplete="tel"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className={styles.inputGroup}>
              <label htmlFor="password">Password</label>

              <div className={styles.inputWrapper}>
                <Lock size={18} />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className={styles.passwordButton}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className={styles.inputGroup}>
              <label htmlFor="confirmPassword">Confirm password</label>

              <div className={styles.inputWrapper}>
                <Lock size={18} />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className={styles.passwordButton}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* TERMS */}
            <label className={styles.termsCheck}>
              <input
                type="checkbox"
                name="terms"
                checked={formData.terms}
                onChange={handleChange}
              />

              <span>
                I agree to the Pathfinder platform&apos;s terms and privacy
                policy.
              </span>
            </label>

            {/* SUBMIT */}
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner} />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </motion.form>

          {/* LOGIN */}
          <div className={styles.loginPrompt}>
            <span>Already have an account?</span>

            <Link href="/new-instructor-login">Login </Link>
          </div>

          <div className={styles.securityNote}>
            <ShieldCheck size={15} />
            <span>Your account information is securely protected.</span>
          </div>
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
