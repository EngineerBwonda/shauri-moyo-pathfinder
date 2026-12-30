import React from "react";
import BottomNav from "./bottom-nav"; // <-- import
import styles from "./styles/dashboard-layout.module.css";

export default function DashboardLayout({
  sidebar,
  header,
  leftColumn,
  rightColumn,
  hideRightColumn = false,
}) {
  return (
    <div className={styles.layout}>
      {sidebar}

      <main className={styles.mainWrapper}>
        {header}
        <div
          className={`${styles.contentGrid} ${
            hideRightColumn ? styles.contentGridWide : ""
          }`}
        >
          {leftColumn}
          {rightColumn}
        </div>
      </main>

      {/* Mobile-only bottom nav + FAB */}
      <BottomNav />
    </div>
  );
}

// import React from "react";
// import styles from "./styles/dashboard-layout.module.css";

// export default function DashboardLayout({
//   sidebar,
//   header,
//   leftColumn,
//   rightColumn,
// }) {
//   return (
//     <div className={styles.layout}>
//       {sidebar}
//       <main className={styles.mainWrapper}>
//         {header}
//         <div className={styles.contentGrid}>
//           {leftColumn}
//           {rightColumn}
//         </div>
//       </main>
//     </div>
//   );
// }
