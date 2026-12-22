import DashboardLayout from "./dashboard-layout";
import Sidebar from "./side-bar";
import Header from "./header";
import RightColumn from "./right-column";

export default function DashboardShell({ children }) {
  return (
    <DashboardLayout
      sidebar={<Sidebar />}
      header={<Header />}
      leftColumn={children}
      rightColumn={<RightColumn />}
    />
  );
}
