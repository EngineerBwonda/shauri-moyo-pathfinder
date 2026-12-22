import NavBar from "../home/component/navbar";
import Footer from "../home/component/footer";

export default function Layout({ children }) {
  return (
    <>
      <NavBar />
      {children}
      <Footer />
    </>
  );
}
