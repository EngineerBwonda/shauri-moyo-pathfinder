import "bootstrap/dist/css/bootstrap.min.css";
import "./styleme-global.css";
import Sidebar from "./components/sidebar";
import Header from "./components/header";
import BottomNav from "./components/bottom-nav";

export const metadata = {
  title: "Instructor Portal | Pathfinder",
};

export default function InstructorsLayout({ children }) {
  return (
    <div className="instructor-shell">
      <Sidebar />
      <div className="instructor-content">
        <Header />
        <main className="instructor-main">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
