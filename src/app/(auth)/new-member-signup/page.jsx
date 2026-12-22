"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Users,
  CheckCircle2,
  Mountain,
  MapPin,
  CalendarDays,
  Phone,
  Home,
  School,
  GraduationCap,
  Heart,
  BookOpen,
  Star,
  Award,
  ScrollText,
  UserCheck,
  AlertCircle,
} from "lucide-react";

import { createClient } from "../../supabase/client";
import styles from "./styles.module.css";

const STEPS = [
  { id: 1, label: "Account", icon: Lock },
  { id: 2, label: "Applicant", icon: User },
  { id: 3, label: "Emergency", icon: Heart },
  { id: 4, label: "Background", icon: BookOpen },
  { id: 5, label: "Class", icon: Award },
  { id: 6, label: "Consent", icon: ScrollText },
  { id: 7, label: "Pledge", icon: Star },
];

const AY_CLASSES = [
  "Friend",
  "Companion",
  "Explorer",
  "Ranger",
  "Voyager",
  "Guide",
  "TLT (Teen Leadership Training)",
];

const PATHFINDER_LAW = [
  "Keep the Morning Watch.",
  "Do my honest part.",
  "Care for my body.",
  "Keep a level eye.",
  "Be courteous and obedient.",
  "Walk softly in the sanctuary.",
  "Keep a song in my heart.",
  "Go on God's errands.",
];

const CONSENT_ITEMS = [
  "I have read the Pathfinder Pledge and Law.",
  "I am willing for the applicant to become a Pathfinder.",
  "I will help the applicant observe Pathfinder organisation rules.",
  "I understand that Pathfinder activities include service, adventure and fun.",
  "I am willing to learn how to assist the applicant and club leaders.",
  "I will encourage the applicant to participate actively in all activities.",
  "I will attend events to which parents are invited.",
  "I will assist club leaders and serve as leaders if called upon.",
  "I will purchase Pathfinder insurance through the club treasurer.",
  "I will supply the required membership application and health record information.",
];

/* ---------- Email format (standard RFC-style) ---------- */
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const isValidEmail = (email) => EMAIL_REGEX.test(email.trim());

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    // Step 1 - Account
    email: "",
    password: "",
    confirmPassword: "",
    // Step 2 - Applicant info
    fullName: "",
    parentName: "",
    address: "",
    county: "",
    constituency: "",
    cellPhone: "",
    homePhone: "",
    school: "",
    grade: "",
    // Step 3 - Emergency
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelationship: "",
    // Step 4 - Background
    beenPathfinder: "",
    previousClub: "",
    fatherMasterGuide: "",
    fatherPathfinder: "",
    motherMasterGuide: "",
    motherPathfinder: "",
    // Step 5 - Class
    ayClass: "",
    // Step 6 - Consent
    consents: Array(CONSENT_ITEMS.length).fill(false),
    // Step 7 - Pledge
    agreePledge: false,
    agreeLaw: false,
    applicantSignature: "",
    dateOfBirth: "",
    fatherSignature: "",
    motherSignature: "",
    // Club declaration
    agreeAttendance: false,
    agreeRules: false,
    pathfinderSignature: "",
    terms: false,
  });

  const update = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    update(name, type === "checkbox" ? checked : value);
  };

  const handleConsentChange = (index, checked) => {
    setFormData((prev) => {
      const next = [...prev.consents];
      next[index] = checked;
      return { ...prev, consents: next };
    });
  };

  /* ---------- Validation per step ---------- */
  const validateStep = (current) => {
    if (current === 1) {
      if (!formData.email || !formData.password || !formData.confirmPassword)
        return "Please fill in all account fields.";
      if (!isValidEmail(formData.email))
        return "Please enter a valid email address (e.g. you@example.com).";
      if (formData.password !== formData.confirmPassword)
        return "Passwords do not match.";
      if (formData.password.length < 6)
        return "Password must be at least 6 characters.";
    }
    if (current === 2) {
      if (!formData.fullName || !formData.parentName || !formData.address)
        return "Please complete all required applicant fields.";
      if (!formData.county || !formData.constituency)
        return "Please complete the county and constituency fields.";
      if (!formData.cellPhone && !formData.homePhone)
        return "Please provide at least one phone number.";
      if (!formData.school || !formData.grade)
        return "Please complete school and grade fields.";
    }
    if (current === 3) {
      if (
        !formData.emergencyName ||
        !formData.emergencyPhone ||
        !formData.emergencyRelationship
      )
        return "Please complete all emergency contact fields.";
    }
    if (current === 4) {
      if (
        !formData.beenPathfinder ||
        !formData.fatherMasterGuide ||
        !formData.fatherPathfinder ||
        !formData.motherMasterGuide ||
        !formData.motherPathfinder
      )
        return "Please answer all background questions.";
      if (formData.beenPathfinder === "yes" && !formData.previousClub)
        return "Please specify where you were previously a Pathfinder.";
    }
    if (current === 5) {
      if (!formData.ayClass) return "Please select an AY class.";
      if (!formData.agreeAttendance || !formData.agreeRules)
        return "You must agree to attend activities and follow club rules.";
    }
    if (current === 6) {
      if (formData.consents.some((c) => !c))
        return "Please confirm all parent/guardian consent items.";
    }
    if (current === 7) {
      if (!formData.agreePledge || !formData.agreeLaw)
        return "You must agree to the Pathfinder Pledge and Law.";
      if (!formData.applicantSignature || !formData.dateOfBirth)
        return "Applicant signature and date of birth are required.";
      if (!formData.fatherSignature && !formData.motherSignature)
        return "At least one parent/guardian signature is required.";
      if (!formData.terms) return "Please accept the terms and privacy policy.";
    }
    return "";
  };

  const nextStep = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, STEPS.length));
  };

  const prevStep = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 1));
  };

  /* ---------- Final submit ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateStep(7);
    if (err) {
      setError(err);
      return;
    }

    // Final safety check on email before hitting Supabase
    if (!isValidEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    // Auto-generated application timestamp (date + time of submission)
    const applicationDate = new Date().toISOString();

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        options: {
          data: {
            // Applicant
            full_name: formData.fullName.trim(),
            parent_name: formData.parentName.trim(),
            address: formData.address.trim(),
            county: formData.county.trim(),
            constituency: formData.constituency.trim(),
            cell_phone: formData.cellPhone.trim(),
            home_phone: formData.homePhone.trim(),
            school: formData.school.trim(),
            grade: formData.grade.trim(),

            // Emergency contact
            emergency_name: formData.emergencyName.trim(),
            emergency_phone: formData.emergencyPhone.trim(),
            emergency_relationship: formData.emergencyRelationship.trim(),

            // Background
            been_pathfinder: formData.beenPathfinder,
            previous_club: formData.previousClub.trim(),
            father_master_guide: formData.fatherMasterGuide,
            father_pathfinder: formData.fatherPathfinder,
            mother_master_guide: formData.motherMasterGuide,
            mother_pathfinder: formData.motherPathfinder,

            // AY class + club declaration
            ay_class: formData.ayClass,
            agree_attendance: formData.agreeAttendance,
            agree_rules: formData.agreeRules,
            pathfinder_signature: formData.pathfinderSignature.trim(),

            // Consent + pledge
            consents: formData.consents,
            agree_pledge: formData.agreePledge,
            agree_law: formData.agreeLaw,
            applicant_signature: formData.applicantSignature.trim(),
            date_of_birth: formData.dateOfBirth,
            father_signature: formData.fatherSignature.trim(),
            mother_signature: formData.motherSignature.trim(),
            terms_accepted: formData.terms,

            // Auto metadata
            application_date: applicationDate,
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

      // If a session was created, have the member sign in before entering the dashboard.
      if (authData.session) {
        router.replace("/new-member-login");
        return;
      }

      // Otherwise, email confirmation is required
      setSuccess(
        "Your registration was received. Check your email to confirm your address, then sign in to access your profile.",
      );
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Reusable subcomponents ---------- */
  const renderField = (id, label, icon, props = {}) => (
    <div className={styles.inputGroup}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.inputWrapper}>
        {icon}
        <input
          id={id}
          name={id}
          value={formData[id]}
          onChange={handleChange}
          {...props}
        />
      </div>
    </div>
  );

  const renderYesNo = (id, label) => (
    <div className={styles.inputGroup}>
      <label>{label}</label>
      <div className={styles.radioRow}>
        {["yes", "no"].map((val) => (
          <label key={val} className={styles.radioOption}>
            <input
              type="radio"
              name={id}
              value={val}
              checked={formData[id] === val}
              onChange={handleChange}
            />
            <span>{val === "yes" ? "Yes" : "No"}</span>
          </label>
        ))}
      </div>
    </div>
  );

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
              Join the Pathfinder Family
            </div>
            <h1>
              Your journey
              <span> starts here.</span>
            </h1>
            <p>
              Complete your Pathfinder Club membership application to join a
              community dedicated to spiritual growth, service, adventure,
              leadership, and character.
            </p>

            <div className={styles.stepRail}>
              {STEPS.map((s) => {
                const Icon = s.icon;
                const active = step === s.id;
                const done = step > s.id;
                return (
                  <div
                    key={s.id}
                    className={`${styles.stepRailItem} ${
                      active ? styles.stepRailActive : ""
                    } ${done ? styles.stepRailDone : ""}`}
                  >
                    <div className={styles.stepRailIcon}>
                      {done ? <CheckCircle2 size={16} /> : <Icon size={16} />}
                    </div>
                    <span>{s.label}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <div className={styles.bottomMessage}>
            <span />
            <p>Learn. Serve. Lead. Grow.</p>
          </div>
        </div>
      </section>

      {/* FORM SECTION */}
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
            transition={{ duration: 0.4 }}
          >
            <span className={styles.formEyebrow}>
              Step {step} of {STEPS.length}
            </span>
            <h2>{getStepTitle(step)}</h2>
            <p>{getStepSubtitle(step)}</p>
          </motion.div>

          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{ width: `${(step / STEPS.length) * 100}%` }}
            />
          </div>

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

          <form onSubmit={handleSubmit} className={styles.form}>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.25 }}
                className={styles.stepBody}
              >
                {step === 1 && (
                  <>
                    {renderField("email", "Email address", <Mail size={18} />, {
                      type: "email",
                      placeholder: "you@example.com",
                      required: true,
                      autoComplete: "email",
                      pattern:
                        "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                      title:
                        "Enter a valid email address, e.g. you@example.com",
                    })}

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
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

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
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide password"
                              : "Show password"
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
                  </>
                )}

                {step === 2 && (
                  <>
                    {renderField(
                      "fullName",
                      "Child's full name",
                      <User size={18} />,
                      {
                        type: "text",
                        placeholder: "John Doe",
                        required: true,
                        autoComplete: "name",
                      },
                    )}

                    {renderField(
                      "parentName",
                      "Parent(s)/Guardian(s) name(s)",
                      <Users size={18} />,
                      {
                        type: "text",
                        placeholder: "Mr. & Mrs. Doe",
                        required: true,
                      },
                    )}

                    {renderField("address", "Address", <Home size={18} />, {
                      type: "text",
                      placeholder: "123 Main Street",
                      required: true,
                      autoComplete: "street-address",
                    })}

                    <div className={styles.nameGrid}>
                      {renderField("county", "County", <MapPin size={18} />, {
                        type: "text",
                        placeholder: "County",
                        required: true,
                      })}
                      {renderField(
                        "constituency",
                        "Constituency",
                        <MapPin size={18} />,
                        {
                          type: "text",
                          placeholder: "Constituency",
                          required: true,
                        },
                      )}
                    </div>

                    <div className={styles.nameGrid}>
                      {renderField(
                        "cellPhone",
                        "Cell phone",
                        <Phone size={18} />,
                        {
                          type: "tel",
                          placeholder: "+254 700 000 000",
                          autoComplete: "tel",
                        },
                      )}
                      {renderField(
                        "homePhone",
                        "Home phone",
                        <Phone size={18} />,
                        {
                          type: "tel",
                          placeholder: "+254 700 000 000",
                        },
                      )}
                    </div>

                    {renderField("school", "School", <School size={18} />, {
                      type: "text",
                      placeholder: "School name",
                      required: true,
                    })}

                    {renderField(
                      "grade",
                      "Grade",
                      <GraduationCap size={18} />,
                      {
                        type: "text",
                        placeholder: "e.g. 9",
                        required: true,
                      },
                    )}
                  </>
                )}

                {step === 3 && (
                  <>
                    {renderField(
                      "emergencyName",
                      "Emergency contact's full name",
                      <User size={18} />,
                      {
                        type: "text",
                        placeholder: "Jane Doe",
                        required: true,
                      },
                    )}

                    {renderField(
                      "emergencyPhone",
                      "Emergency contact's cell phone number",
                      <Phone size={18} />,
                      {
                        type: "tel",
                        placeholder: "+254 700 000 000",
                        required: true,
                      },
                    )}

                    {renderField(
                      "emergencyRelationship",
                      "Relationship to the child",
                      <Heart size={18} />,
                      {
                        type: "text",
                        placeholder: "e.g. Aunt",
                        required: true,
                      },
                    )}
                  </>
                )}

                {step === 4 && (
                  <>
                    {renderYesNo(
                      "beenPathfinder",
                      "Have you been a Pathfinder before?",
                    )}

                    {formData.beenPathfinder === "yes" &&
                      renderField(
                        "previousClub",
                        "If yes, where were you previously a Pathfinder?",
                        <BookOpen size={18} />,
                        {
                          type: "text",
                          placeholder: "Previous club name",
                        },
                      )}

                    {renderYesNo(
                      "fatherMasterGuide",
                      "Is your father a Master Guide?",
                    )}
                    {renderYesNo(
                      "fatherPathfinder",
                      "Has your father been a Pathfinder?",
                    )}
                    {renderYesNo(
                      "motherMasterGuide",
                      "Is your mother a Master Guide?",
                    )}
                    {renderYesNo(
                      "motherPathfinder",
                      "Has your mother been a Pathfinder?",
                    )}
                  </>
                )}

                {step === 5 && (
                  <>
                    <div className={styles.inputGroup}>
                      <label htmlFor="ayClass">AY Class</label>
                      <div className={styles.selectWrapper}>
                        <Award size={18} />
                        <select
                          id="ayClass"
                          name="ayClass"
                          value={formData.ayClass}
                          onChange={handleChange}
                          required
                        >
                          <option value="" disabled>
                            Select AY class
                          </option>
                          {AY_CLASSES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className={styles.inputGroup}>
                      <label>Club membership declaration</label>
                      <label className={styles.termsCheck}>
                        <input
                          type="checkbox"
                          checked={formData.agreeAttendance}
                          onChange={(e) =>
                            update("agreeAttendance", e.target.checked)
                          }
                        />
                        <span>
                          I agree to attend club meetings, hikes, camping, field
                          trips, missionary adventures and other club
                          activities.
                        </span>
                      </label>
                      <label className={styles.termsCheck}>
                        <input
                          type="checkbox"
                          checked={formData.agreeRules}
                          onChange={(e) =>
                            update("agreeRules", e.target.checked)
                          }
                        />
                        <span>
                          I agree to follow the club rules, Pathfinder Pledge
                          and Pathfinder Law.
                        </span>
                      </label>
                    </div>

                    {renderField(
                      "pathfinderSignature",
                      "Pathfinder's signature",
                      <UserCheck size={18} />,
                      {
                        type: "text",
                        placeholder: "Type your full name",
                        required: true,
                      },
                    )}
                  </>
                )}

                {step === 6 && (
                  <div className={styles.consentList}>
                    <p className={styles.consentIntro}>
                      Parent/Guardian: please confirm the following:
                    </p>
                    {CONSENT_ITEMS.map((item, i) => (
                      <label key={i} className={styles.termsCheck}>
                        <input
                          type="checkbox"
                          checked={formData.consents[i]}
                          onChange={(e) =>
                            handleConsentChange(i, e.target.checked)
                          }
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                )}

                {step === 7 && (
                  <>
                    <div className={styles.pledgeCard}>
                      <div className={styles.pledgeHeader}>
                        <Star size={18} />
                        <h3>Pathfinder Pledge</h3>
                      </div>
                      <p>
                        By the grace of God, I will be pure, kind and true. I
                        will keep the Pathfinder Law. I will be a servant of God
                        and a friend to man.
                      </p>
                    </div>

                    <div className={styles.pledgeCard}>
                      <div className={styles.pledgeHeader}>
                        <ScrollText size={18} />
                        <h3>Pathfinder Law</h3>
                      </div>
                      <ol className={styles.lawList}>
                        {PATHFINDER_LAW.map((law, i) => (
                          <li key={i}>{law}</li>
                        ))}
                      </ol>
                    </div>

                    <label className={styles.termsCheck}>
                      <input
                        type="checkbox"
                        checked={formData.agreePledge}
                        onChange={(e) =>
                          update("agreePledge", e.target.checked)
                        }
                      />
                      <span>I agree to the Pathfinder Pledge.</span>
                    </label>
                    <label className={styles.termsCheck}>
                      <input
                        type="checkbox"
                        checked={formData.agreeLaw}
                        onChange={(e) => update("agreeLaw", e.target.checked)}
                      />
                      <span>I agree to keep the Pathfinder Law.</span>
                    </label>

                    {renderField(
                      "applicantSignature",
                      "Applicant's signature",
                      <UserCheck size={18} />,
                      {
                        type: "text",
                        placeholder: "Applicant's full name",
                        required: true,
                      },
                    )}

                    {renderField(
                      "dateOfBirth",
                      "Applicant's date of birth",
                      <CalendarDays size={18} />,
                      { type: "date", required: true },
                    )}

                    <div className={styles.nameGrid}>
                      {renderField(
                        "fatherSignature",
                        "Father's/Guardian's signature",
                        <UserCheck size={18} />,
                        { type: "text", placeholder: "Father/Guardian name" },
                      )}
                      {renderField(
                        "motherSignature",
                        "Mother's signature",
                        <UserCheck size={18} />,
                        { type: "text", placeholder: "Mother name" },
                      )}
                    </div>

                    <label className={styles.termsCheck}>
                      <input
                        type="checkbox"
                        name="terms"
                        checked={formData.terms}
                        onChange={handleChange}
                      />
                      <span>
                        I agree to the Pathfinder platform&apos;s terms and
                        privacy policy.
                      </span>
                    </label>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* NAVIGATION BUTTONS */}
            <div className={styles.navRow}>
              {step > 1 && (
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={prevStep}
                  disabled={loading}
                >
                  <ArrowLeft size={18} /> Back
                </button>
              )}

              {step < STEPS.length ? (
                <button
                  type="button"
                  className={styles.submitButton}
                  onClick={nextStep}
                >
                  Continue <ArrowRight size={18} />
                </button>
              ) : (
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
                      Create account <ArrowRight size={18} />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          <div className={styles.loginPrompt}>
            <span>Already have an account?</span>
            <Link href="/new-member-login">Sign in</Link>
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

/* ---------- Step titles ---------- */
function getStepTitle(step) {
  return {
    1: "Create your account",
    2: "Applicant information",
    3: "Emergency contact",
    4: "Pathfinder background",
    5: "AY Class & club",
    6: "Parent/Guardian consent",
    7: "Pledge & signatures",
  }[step];
}

function getStepSubtitle(step) {
  return {
    1: "Set up your login credentials to get started.",
    2: "Tell us about the applicant.",
    3: "Who should we contact in an emergency?",
    4: "Help us understand the applicant's Pathfinder history.",
    5: "Choose an AY class and declare club membership.",
    6: "Parent or guardian approval and consent.",
    7: "Review the Pathfinder Pledge and Law, then sign.",
  }[step];
}
// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { motion } from "framer-motion";
// import {
//   Eye,
//   EyeOff,
//   Mail,
//   Lock,
//   User,
//   ArrowRight,
//   ShieldCheck,
//   Users,
//   CheckCircle2,
//   Mountain,
//   MapPin,
//   CalendarDays,
// } from "lucide-react";

// import { createClient } from "../../supabase/client";
// import styles from "./styles.module.css";

// export default function RegisterPage() {
//   const router = useRouter();
//   const supabase = createClient();

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [formData, setFormData] = useState({
//     fullName: "",
//     email: "",
//     age: "",
//     gender: "",
//     location: "",
//     password: "",
//     confirmPassword: "",
//     terms: false,
//   });

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     setError("");
//     setSuccess("");

//     // Validate password
//     if (formData.password !== formData.confirmPassword) {
//       setError("Passwords do not match.");
//       return;
//     }

//     if (formData.password.length < 6) {
//       setError("Password must be at least 6 characters.");
//       return;
//     }

//     if (!formData.terms) {
//       setError("Please accept the terms and conditions.");
//       return;
//     }

//     setLoading(true);

//     try {
//       const { data: authData, error: authError } = await supabase.auth.signUp({
//         email: formData.email.trim().toLowerCase(),
//         password: formData.password,
//         options: {
//           data: {
//             full_name: formData.fullName.trim(),
//             age: formData.age,
//             gender: formData.gender,
//             location: formData.location.trim(),
//           },
//         },
//       });

//       if (authError) {
//         setError(authError.message);
//         return;
//       }

//       if (!authData.user) {
//         setError("Unable to create account. Please try again.");
//         return;
//       }

//       if (authData.session) {
//         const { data: admin, error: adminError } = await supabase
//           .from("admins")
//           .select("id")
//           .eq("id", authData.user.id)
//           .maybeSingle();

//         if (adminError) {
//           setError(
//             `Your account was created, but admin access could not be verified: ${adminError.message}`,
//           );
//           return;
//         }

//         router.push(admin ? "/pages/admin" : "/pages/pending");
//         return;
//       }

//       setSuccess(
//         "Your registration was received. Check your email to confirm your address. Your account will be available after a director or administrator approves it.",
//       );
//     } catch (error) {
//       console.error(error);
//       setError("Something went wrong. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <main className={styles.page}>
//       {/* LEFT INFORMATION PANEL */}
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
//             className={styles.heroContent}
//             initial={{ opacity: 0, y: 25 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7 }}
//           >
//             <div className={styles.badge}>
//               <Mountain size={15} />
//               Join the Pathfinder Family
//             </div>

//             <h1>
//               Your journey
//               <span> starts here.</span>
//             </h1>

//             <p>
//               Create your Pathfinder account and become part of a community
//               dedicated to spiritual growth, service, adventure, leadership, and
//               character.
//             </p>

//             <div className={styles.benefits}>
//               <div className={styles.benefit}>
//                 <div className={styles.benefitIcon}>
//                   <CheckCircle2 size={18} />
//                 </div>

//                 <div>
//                   <strong>Track Your Progress</strong>
//                   <span>Keep up with classes, honors and achievements.</span>
//                 </div>
//               </div>

//               <div className={styles.benefit}>
//                 <div className={styles.benefitIcon}>
//                   <CheckCircle2 size={18} />
//                 </div>

//                 <div>
//                   <strong>Stay Connected</strong>
//                   <span>Receive important club announcements and updates.</span>
//                 </div>
//               </div>

//               <div className={styles.benefit}>
//                 <div className={styles.benefitIcon}>
//                   <CheckCircle2 size={18} />
//                 </div>

//                 <div>
//                   <strong>Grow &amp; Serve</strong>
//                   <span>Participate in activities and community service.</span>
//                 </div>
//               </div>
//             </div>
//           </motion.div>

//           <div className={styles.bottomMessage}>
//             <span />
//             <p>Learn. Serve. Lead. Grow.</p>
//           </div>
//         </div>
//       </section>

//       {/* FORM */}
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
//             <span className={styles.formEyebrow}>Get started</span>

//             <h2>Create your account</h2>

//             <p>Join your Pathfinder club and start your journey.</p>
//           </motion.div>

//           {/* ERROR */}
//           {error && (
//             <div className={styles.errorAlert} role="alert">
//               {error}
//             </div>
//           )}

//           {/* SUCCESS */}
//           {success && (
//             <div className={styles.successAlert} role="alert">
//               <strong>Registration successful!</strong>
//               <br />
//               {success}
//             </div>
//           )}

//           <motion.form
//             onSubmit={handleSubmit}
//             className={styles.form}
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.2 }}
//           >
//             {/* FULL NAME */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="fullName">Full name</label>

//               <div className={styles.inputWrapper}>
//                 <User size={18} />

//                 <input
//                   id="fullName"
//                   name="fullName"
//                   type="text"
//                   placeholder="John Doe"
//                   value={formData.fullName}
//                   onChange={handleChange}
//                   required
//                   autoComplete="name"
//                 />
//               </div>
//             </div>

//             {/* EMAIL */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="email">Email address</label>

//               <div className={styles.inputWrapper}>
//                 <Mail size={18} />

//                 <input
//                   id="email"
//                   name="email"
//                   type="email"
//                   placeholder="you@example.com"
//                   value={formData.email}
//                   onChange={handleChange}
//                   required
//                   autoComplete="email"
//                 />
//               </div>
//             </div>

//             {/* AGE + GENDER */}
//             <div className={styles.nameGrid}>
//               <div className={styles.inputGroup}>
//                 <label htmlFor="age">Age</label>

//                 <div className={styles.inputWrapper}>
//                   <CalendarDays size={18} />

//                   <input
//                     id="age"
//                     name="age"
//                     type="number"
//                     placeholder="e.g. 15"
//                     min="0"
//                     value={formData.age}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
//               </div>

//               <div className={styles.inputGroup}>
//                 <label htmlFor="gender">Gender</label>

//                 <div className={styles.selectWrapper}>
//                   <Users size={18} />

//                   <select
//                     id="gender"
//                     name="gender"
//                     value={formData.gender}
//                     onChange={handleChange}
//                     required
//                   >
//                     <option value="" disabled>
//                       Select gender
//                     </option>
//                     <option value="male">Male</option>
//                     <option value="female">Female</option>
//                     <option value="other">Other</option>
//                     <option value="prefer_not_to_say">Prefer not to say</option>
//                   </select>
//                 </div>
//               </div>
//             </div>

//             {/* LOCATION */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="location">Location</label>

//               <div className={styles.inputWrapper}>
//                 <MapPin size={18} />

//                 <input
//                   id="location"
//                   name="location"
//                   type="text"
//                   placeholder="City, Country"
//                   value={formData.location}
//                   onChange={handleChange}
//                   required
//                 />
//               </div>
//             </div>

//             {/* PASSWORD */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="password">Password</label>

//               <div className={styles.inputWrapper}>
//                 <Lock size={18} />

//                 <input
//                   id="password"
//                   name="password"
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Create a password"
//                   value={formData.password}
//                   onChange={handleChange}
//                   required
//                   minLength={6}
//                   autoComplete="new-password"
//                 />

//                 <button
//                   type="button"
//                   className={styles.passwordButton}
//                   onClick={() => setShowPassword(!showPassword)}
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                 >
//                   {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                 </button>
//               </div>
//             </div>

//             {/* CONFIRM PASSWORD */}
//             <div className={styles.inputGroup}>
//               <label htmlFor="confirmPassword">Confirm password</label>

//               <div className={styles.inputWrapper}>
//                 <Lock size={18} />

//                 <input
//                   id="confirmPassword"
//                   name="confirmPassword"
//                   type={showConfirmPassword ? "text" : "password"}
//                   placeholder="Confirm your password"
//                   value={formData.confirmPassword}
//                   onChange={handleChange}
//                   required
//                   autoComplete="new-password"
//                 />

//                 <button
//                   type="button"
//                   className={styles.passwordButton}
//                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
//                   aria-label={
//                     showConfirmPassword ? "Hide password" : "Show password"
//                   }
//                 >
//                   {showConfirmPassword ? (
//                     <EyeOff size={18} />
//                   ) : (
//                     <Eye size={18} />
//                   )}
//                 </button>
//               </div>
//             </div>

//             {/* TERMS */}
//             <label className={styles.termsCheck}>
//               <input
//                 type="checkbox"
//                 name="terms"
//                 checked={formData.terms}
//                 onChange={handleChange}
//               />

//               <span>
//                 I agree to the Pathfinder platform&apos;s terms and privacy
//                 policy.
//               </span>
//             </label>

//             {/* BUTTON */}
//             <button
//               type="submit"
//               className={styles.submitButton}
//               disabled={loading}
//             >
//               {loading ? (
//                 <>
//                   <span className={styles.spinner} />
//                   Creating account...
//                 </>
//               ) : (
//                 <>
//                   Create account
//                   <ArrowRight size={18} />
//                 </>
//               )}
//             </button>
//           </motion.form>

//           {/* LOGIN */}
//           <div className={styles.loginPrompt}>
//             <span>Already have an account?</span>

//             <Link href="/pages/loginc">Sign in</Link>
//           </div>

//           <div className={styles.securityNote}>
//             <ShieldCheck size={15} />

//             <span>Your account information is securely protected.</span>
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }
