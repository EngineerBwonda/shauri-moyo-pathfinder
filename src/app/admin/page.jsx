"use client";

import { useState } from "react";
import { CheckCircle, Clock, Search, Users, XCircle } from "lucide-react";
import styles from "./styles.module.css";

const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function StatusBadge({ status }) {
  const badgeClass = {
    pending: styles.badgePending,
    approved: styles.badgeApproved,
    rejected: styles.badgeRejected,
  }[status];

  return (
    <span className={`${styles.badge} ${badgeClass || ""}`}>
      <span className={styles.badgeDot} />
      {statusLabels[status] || "Unknown"}
    </span>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statTop}>
        <div className={styles.statIcon}>{icon}</div>
      </div>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
    </div>
  );
}

function initials(name) {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  );
}

// Mock Data
const INITIAL_MEMBERS = [
  {
    id: "1",
    full_name: "Sarah Johnson",
    email: "sarah.j@example.com",
    age: 14,
    gender: "Female",
    location: "Nairobi",
    approval_status: "pending",
    created_at: "2025-04-25T10:00:00Z",
  },
  {
    id: "2",
    full_name: "David Mwangi",
    email: "david.m@example.com",
    age: 16,
    gender: "Male",
    location: "Mombasa",
    approval_status: "approved",
    created_at: "2025-04-24T14:30:00Z",
  },
  {
    id: "3",
    full_name: "Grace Wanjiku",
    email: "grace.w@example.com",
    age: 13,
    gender: "Female",
    location: "Kisumu",
    approval_status: "pending",
    created_at: "2025-04-23T09:15:00Z",
  },
  {
    id: "4",
    full_name: "John Kamau",
    email: "john.k@example.com",
    age: 15,
    gender: "Male",
    location: "Nakuru",
    approval_status: "rejected",
    created_at: "2025-04-22T16:45:00Z",
  },
  {
    id: "5",
    full_name: "Mary Atieno",
    email: "mary.a@example.com",
    age: 12,
    gender: "Female",
    location: "Eldoret",
    approval_status: "approved",
    created_at: "2025-04-21T11:20:00Z",
  },
];

const MOCK_MANAGER = {
  full_name: "Daniel Kimani",
  email: "daniel.k@pathfinder.org",
  role: "Super Admin",
};

export default function AdminUsersPage() {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const updateStatus = (memberId, approvalStatus) => {
    setUpdatingId(memberId);

    // Simulate network request
    setTimeout(() => {
      setMembers((current) =>
        current.map((member) =>
          member.id === memberId
            ? { ...member, approval_status: approvalStatus }
            : member,
        ),
      );
      setUpdatingId(null);
    }, 600);
  };

  const filteredMembers = members.filter((member) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      member.full_name?.toLowerCase().includes(query) ||
      member.email?.toLowerCase().includes(query) ||
      member.location?.toLowerCase().includes(query);
    const matchesStatus = filter === "all" || member.approval_status === filter;

    return matchesSearch && matchesStatus;
  });

  const pendingCount = members.filter(
    (member) => member.approval_status === "pending",
  ).length;
  const approvedCount = members.filter(
    (member) => member.approval_status === "approved",
  ).length;
  const rejectedCount = members.filter(
    (member) => member.approval_status === "rejected",
  ).length;

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <div className={styles.brandMark}>P</div>
            <span className={styles.brandText}>Pathfinder Admin</span>
          </div>
        </div>
        <nav className={styles.nav} aria-label="Management">
          <a
            href="#members"
            className={`${styles.navLink} ${styles.navLinkActive}`}
          >
            <Users size={18} />
            Member approvals
            <span className={styles.navBadge}>{pendingCount}</span>
          </a>
        </nav>
      </aside>

      <main className={styles.main} id="members">
        <header className={styles.header}>
          <h1 className={styles.headerTitle}>Member approvals</h1>
          <div className={styles.admin}>
            <div className={styles.avatar}>
              {initials(MOCK_MANAGER.full_name)}
            </div>
            <div className={styles.adminInfo}>
              <p className={styles.adminName}>{MOCK_MANAGER.full_name}</p>
              <p className={styles.adminEmail}>
                {MOCK_MANAGER.role} · {MOCK_MANAGER.email}
              </p>
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <div className={styles.pageHeading}>
            <h2 className={styles.pageTitle}>Registration review</h2>
            <p className={styles.pageSubtitle}>
              Approve or reject new member accounts. Only approved accounts can
              access the member dashboard.
            </p>
          </div>

          <div className={styles.statsGrid}>
            <StatCard
              icon={<Users size={18} />}
              label="Total members"
              value={members.length}
            />
            <StatCard
              icon={<Clock size={18} />}
              label="Pending review"
              value={pendingCount}
            />
            <StatCard
              icon={<CheckCircle size={18} />}
              label="Approved"
              value={approvedCount}
            />
            <StatCard
              icon={<XCircle size={18} />}
              label="Rejected"
              value={rejectedCount}
            />
          </div>

          <section className={styles.card} aria-label="Registered members">
            <div className={styles.toolbar}>
              <div className={styles.searchWrap}>
                <Search size={17} className={styles.searchIcon} />
                <input
                  type="search"
                  placeholder="Search name, email, or location..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className={styles.searchInput}
                  aria-label="Search members"
                />
              </div>
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className={styles.select}
                aria-label="Filter by approval status"
              >
                <option value="all">All members</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Details</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th className={styles.right}>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <div className={styles.userCell}>
                          <div className={styles.userAvatar}>
                            {initials(member.full_name)}
                          </div>
                          <div>
                            <p className={styles.userName}>
                              {member.full_name || "Name not provided"}
                            </p>
                            <p className={styles.userId}>{member.id}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className={styles.contactEmail}>
                          {member.email || "No email"}
                        </p>
                        <p className={styles.contactPhone}>
                          {[
                            member.age != null && `${member.age} years`,
                            member.gender,
                            member.location,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "No additional details"}
                        </p>
                      </td>
                      <td>
                        <StatusBadge status={member.approval_status} />
                      </td>
                      <td className={styles.joined}>
                        {member.created_at
                          ? new Date(member.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className={styles.actionCell}>
                        <div className={styles.reviewActions}>
                          <button
                            type="button"
                            className={`${styles.btn} ${styles.btnDanger}`}
                            disabled={
                              updatingId === member.id ||
                              member.approval_status === "rejected"
                            }
                            onClick={() => updateStatus(member.id, "rejected")}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className={`${styles.btn} ${styles.btnPrimary}`}
                            disabled={
                              updatingId === member.id ||
                              member.approval_status === "approved"
                            }
                            onClick={() => updateStatus(member.id, "approved")}
                          >
                            {updatingId === member.id ? "Saving..." : "Approve"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredMembers.length === 0 && (
              <div className={styles.empty}>
                No members match your search or filter.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
