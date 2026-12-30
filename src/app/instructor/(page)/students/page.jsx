"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LogOut,
  User,
  School,
  Users,
  Search,
  AlertCircle,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  CalendarDays,
  ChevronUp,
  ChevronDown,
  Table2,
} from "lucide-react";

import { createClient } from "../../../supabase/client";
import styles from "./styles.module.css";

/* ============================================================
   Column definitions — easy to extend later
============================================================ */
const COLUMNS = [
  { key: "full_name", label: "Name", sortable: true },
  { key: "ay_class", label: "Class", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "cell_phone", label: "Cell phone", sortable: false },
  { key: "parent_name", label: "Parent/Guardian", sortable: true },
  { key: "school", label: "School", sortable: true },
  { key: "grade", label: "Grade", sortable: false },
  { key: "county", label: "County", sortable: true },
  { key: "date_of_birth", label: "DOB", sortable: true },
];

export default function InstructorMembersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [instructor, setInstructor] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState("");

  const [sortKey, setSortKey] = useState("full_name");
  const [sortDir, setSortDir] = useState("asc");

  /* ---------- Load instructor + classes ---------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth?.user) return router.replace("/pages/instructor-login");

        const { data: inst } = await supabase
          .from("instructors")
          .select("id, full_name")
          .eq("user_id", auth.user.id)
          .maybeSingle();

        if (!inst) {
          setError("No instructor profile found.");
          return;
        }
        if (cancelled) return;
        setInstructor(inst);

        const { data: cls } = await supabase
          .from("classes")
          .select("id, name, slug")
          .order("name", { ascending: true });

        if (cancelled) return;
        const list = cls || [];
        setClasses(list);
        if (list.length > 0) setSelectedClass(list[0].id);
      } catch (err) {
        console.error(err);
        setError("Unable to load your details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, supabase]);

  /* ---------- Load members whenever class changes ---------- */
  useEffect(() => {
    if (!selectedClass) return;
    let cancelled = false;

    (async () => {
      try {
        const { data, error: mErr } = await supabase
          .from("view_class_members")
          .select("*")
          .eq("class_id", selectedClass)
          .order("full_name", { ascending: true });

        if (mErr) {
          setError(mErr.message);
          return;
        }
        if (!cancelled) setMembers(data || []);
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("Unable to load members.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedClass, supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/pages/instructor-login");
  };

  const activeClass = classes.find((c) => c.id === selectedClass);

  /* ---------- Filter ---------- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        (m.full_name || "").toLowerCase().includes(q) ||
        (m.email || "").toLowerCase().includes(q) ||
        (m.parent_name || "").toLowerCase().includes(q) ||
        (m.school || "").toLowerCase().includes(q) ||
        (m.county || "").toLowerCase().includes(q),
    );
  }, [members, query]);

  /* ---------- Sort ---------- */
  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = (a[sortKey] ?? "").toString().toLowerCase();
      const bv = (b[sortKey] ?? "").toString().toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  /* ---------- Render ---------- */
  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.spinner} />
        <p>Loading members…</p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      {/* TOPBAR */}
      {/* <header className={styles.topbar}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logoMark}>P</div>
          <div>
            <strong>PATHFINDER</strong>
            <span>CLUB MANAGEMENT</span>
          </div>
        </Link>

        <div className={styles.topActions}>
          <Link href="/instructor/courses" className={styles.ghostBtn}>
            <School size={16} /> Courses
          </Link>
          <Link href="/home/instructor-profile" className={styles.ghostBtn}>
            <User size={16} /> Profile
          </Link>
          <button
            type="button"
            className={styles.ghostBtn}
            onClick={handleSignOut}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </header> */}

      <div className={styles.container}>
        {/* HEADER */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Class members</h1>
            <p>See every Pathfinder registered in the class you select.</p>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.searchBox}>
              <Search size={14} />
              <input
                placeholder="Search members…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className={styles.filterBox}>
              <School size={14} />
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className={styles.errorAlert} role="alert">
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* SUMMARY */}
        <div className={styles.summaryBar}>
          <div className={styles.summaryItem}>
            <Users size={16} />
            <strong>{sorted.length}</strong>
            <span>
              member{sorted.length === 1 ? "" : "s"} in{" "}
              {activeClass?.name || "—"}
            </span>
          </div>
        </div>

        {/* TABLE / EMPTY */}
        {sorted.length === 0 ? (
          <div className={styles.emptyState}>
            <Table2 size={32} />
            <h2>No members yet</h2>
            <p>
              {members.length === 0
                ? "No Pathfinders have registered for this class yet."
                : "No members match your search."}
            </p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      onClick={
                        col.sortable ? () => toggleSort(col.key) : undefined
                      }
                      className={col.sortable ? styles.sortableTh : ""}
                      scope="col"
                    >
                      <span className={styles.thInner}>
                        {col.label}
                        {col.sortable && sortKey === col.key && (
                          <span className={styles.sortIcon}>
                            {sortDir === "asc" ? (
                              <ChevronUp size={13} />
                            ) : (
                              <ChevronDown size={13} />
                            )}
                          </span>
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((m) => (
                  <tr key={m.registration_id} className={styles.row}>
                    <td>
                      <div className={styles.nameCell}>
                        <div className={styles.avatar}>
                          {(m.full_name || "?")
                            .split(" ")
                            .map((p) => p[0])
                            .filter(Boolean)
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>
                        <span className={styles.nameText}>{m.full_name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={styles.classTag}>
                        <School size={11} /> {m.ay_class}
                      </span>
                    </td>
                    <td>
                      {m.email ? (
                        <a
                          href={`mailto:${m.email}`}
                          className={styles.cellLink}
                        >
                          <Mail size={13} /> {m.email}
                        </a>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                    <td>
                      {m.cell_phone ? (
                        <span className={styles.cellValue}>
                          <Phone size={13} /> {m.cell_phone}
                        </span>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                    <td>
                      {m.parent_name || <span className={styles.muted}>—</span>}
                    </td>
                    <td>
                      {m.school ? (
                        <span className={styles.cellValue}>
                          <GraduationCap size={13} /> {m.school}
                        </span>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                    <td>
                      {m.grade || <span className={styles.muted}>—</span>}
                    </td>
                    <td>
                      {m.county ? (
                        <span className={styles.cellValue}>
                          <MapPin size={13} /> {m.county}
                        </span>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                    <td>
                      {m.date_of_birth ? (
                        <span className={styles.cellValue}>
                          <CalendarDays size={13} />{" "}
                          {new Date(m.date_of_birth).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className={styles.muted}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
