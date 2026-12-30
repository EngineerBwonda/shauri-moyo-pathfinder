"use client";

import { usePathname } from "next/navigation";
import DashboardLayout from "./dashboard-layout";
import Sidebar from "./side-bar";
import Header from "./header";
import RightColumn from "./right-column";

export default function DashboardShell({ children }) {
  const showRightColumn = usePathname().replace(/\/+$/, "") === "/student";

  return (
    <DashboardLayout
      sidebar={<Sidebar />}
      header={<Header />}
      leftColumn={children}
      rightColumn={showRightColumn ? <RightColumn /> : null}
      hideRightColumn={!showRightColumn}
    />
  );
}
