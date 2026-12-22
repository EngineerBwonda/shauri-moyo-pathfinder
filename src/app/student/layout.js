import "bootstrap/dist/css/bootstrap.min.css";
import "../student/component/global.css";
import "../student/component/global.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Pathfinder Learning Hub",
  description: "Learn. Serve. Lead. Grow.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
