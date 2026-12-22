"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./styles/navbar.module.css";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/pages/aboutus" },
  { label: "Programme", href: "/pages/programmeb" },
  { label: "Gallery", href: "/pages/gallery" },
  { label: "Contact Us", href: "/pages/contact" },
  { label: "Course", href: "/pages/course" },
];

export default function Navbar() {
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = offcanvasOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [offcanvasOpen]);

  useEffect(() => {
    setOffcanvasOpen(false);
  }, [pathname]);

  const isActive = (href) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(href);
  };

  return (
    <>
      {/* =========================================================
          NAVBAR
      ========================================================== */}
      <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
        <div className={styles.navContainer}>
          {/* =====================================================
              BRAND
          ====================================================== */}
          <Link href="/" className={styles.brand}>
            <div className={styles.logoWrapper}>
              <Image
                src="/logoC.png"
                alt="Shauri Moyo Pathfinder Club"
                width={64}
                height={64}
                className={styles.logo}
                priority
              />
            </div>

            <div className={styles.brandContent}>
              <span className={styles.brandName}>SHAURI MOYO</span>

              <span className={styles.brandClub}>PATHFINDER CLUB</span>

              <span className={styles.brandTagline}>
                Take the Advent Message
              </span>
            </div>
          </Link>

          {/* =====================================================
              DESKTOP NAVIGATION
          ====================================================== */}
          <div className={styles.desktopNavigation}>
            <div className={styles.navLabel}>
              <span className={styles.navLabelLine}></span>
              NAVIGATION
            </div>

            <ul className={styles.navList}>
              {navLinks.map((link, index) => (
                <li key={link.href} className={styles.navItem}>
                  <Link
                    href={link.href}
                    className={`${styles.navLink} ${
                      isActive(link.href) ? styles.active : ""
                    }`}
                  >
                    <span className={styles.navNumber}>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className={styles.navText}>{link.label}</span>

                    <span className={styles.navIndicator}></span>
                  </Link>
                </li>
              ))}

              {/* JOIN US CTA */}
              <li className={styles.navItem}>
                <Link
                  href="/pages/registerc"
                  className={`${styles.joinButton} ${
                    isActive("/registerc") ? styles.joinActive : ""
                  }`}
                >
                  <span>SIGN UP</span>

                  <span className={styles.joinArrow}>→</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* =====================================================
              MOBILE TOGGLE
          ====================================================== */}
          <button
            className={`${styles.menuButton} ${
              offcanvasOpen ? styles.menuButtonActive : ""
            }`}
            onClick={() => setOffcanvasOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={offcanvasOpen}
          >
            <span className={styles.menuText}>MENU</span>

            <span className={styles.menuIcon}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </div>

        {/* Bottom structural line */}
        <div className={styles.navBottomLine}>
          <span></span>
        </div>
      </nav>

      {/* =========================================================
          BACKDROP
      ========================================================== */}
      <div
        className={`${styles.backdrop} ${
          offcanvasOpen ? styles.backdropVisible : ""
        }`}
        onClick={() => setOffcanvasOpen(false)}
        aria-hidden="true"
      />

      {/* =========================================================
          MOBILE OFFCANVAS
      ========================================================== */}
      <aside
        className={`${styles.offcanvas} ${
          offcanvasOpen ? styles.offcanvasOpen : ""
        }`}
        aria-hidden={!offcanvasOpen}
      >
        {/* Drawer Header */}
        <div className={styles.offcanvasHeader}>
          <span className={styles.drawerLabel}>PATHFINDER / MENU</span>

          <button
            className={styles.closeButton}
            onClick={() => setOffcanvasOpen(false)}
            aria-label="Close navigation menu"
          >
            <span></span>
            <span></span>
          </button>
        </div>

        {/* =====================================================
            MOBILE BRAND
        ====================================================== */}
        <div className={styles.mobileBrand}>
          <div className={styles.mobileLogoWrapper}>
            <Image
              src="/logoC.png"
              alt="Shauri Moyo Pathfinder Club"
              width={90}
              height={90}
              className={styles.mobileLogo}
            />
          </div>

          <div className={styles.mobileBrandInfo}>
            <span className={styles.mobileBrandName}>SHAURI MOYO</span>

            <span className={styles.mobileBrandClub}>PATHFINDER CLUB</span>

            <em>Take the Advent Message</em>
          </div>
        </div>

        {/* Divider */}
        <div className={styles.drawerDivider}>
          <span>01</span>
          <div></div>
          <span>MENU</span>
        </div>

        {/* =====================================================
            MOBILE LINKS
            i like the code 
        ====================================================== */}
        <nav className={styles.mobileNavigation}>
          {navLinks.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.mobileLink} ${
                isActive(link.href) ? styles.mobileLinkActive : ""
              }`}
              onClick={() => setOffcanvasOpen(false)}
            >
              <span className={styles.mobileLinkNumber}>
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className={styles.mobileLinkText}>{link.label}</span>

              <span className={styles.mobileLinkArrow}>→</span>
            </Link>
          ))}

          {/* Sign Up */}
          <Link
            href="/pages/registerc"
            className={`${styles.mobileJoin} ${
              isActive("/pages/registerc") ? styles.mobileJoinActive : ""
            }`}
            onClick={() => setOffcanvasOpen(false)}
          >
            <span>SIGN UP</span>
            <span>→</span>
          </Link>
        </nav>

        {/* =====================================================
            DRAWER FOOTER
        ====================================================== */}
        <div className={styles.drawerFooter}>
          <div>
            <span className={styles.footerLabel}>SHAURI MOYO</span>

            <span className={styles.footerText}>Pathfinder Club</span>
          </div>

          <div className={styles.footerStatus}>
            <span className={styles.statusDot}></span>
            <span>ACTIVE</span>
          </div>
        </div>
      </aside>
    </>
  );
}
