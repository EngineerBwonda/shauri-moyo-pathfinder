"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import styles from "./styles.module.css";

// ─────────────────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────────────────

const MEDIA = [
  {
    id: 1,
    type: "photo",
    src: "/pic.jpeg",
    alt: "Investiture Ceremony 2024",
    category: "Awards",
    title: "Investiture Ceremony 2024",
    caption:
      "Our Pathfinders received their honours in a proud celebration of faith and achievement.",
    date: "Nov 2024",
    featured: true,
  },
  {
    id: 2,
    type: "photo",
    src: "/pfA.jpg",
    alt: "Karura Forest Campout",
    category: "Outdoor",
    title: "Karura Forest Campout",
    caption:
      "Three days of adventure, campfire cooking, and star-gazing under God's creation.",
    date: "Aug 2024",
    featured: true,
  },
  {
    id: 3,
    type: "photo",
    src: "/pf staff.jpg",
    alt: "Community Outreach Day",
    category: "Outreach",
    title: "Kamukunji Outreach Day",
    caption:
      "Pathfinders served over 200 families during our bi-monthly community outreach.",
    date: "Sep 2024",
    featured: true,
  },

  {
    id: 4,
    type: "photo",
    src: "/images/gallery-devotion.jpg",
    alt: "Opening Devotion",
    category: "Worship",
    title: "Saturday Opening Devotion",
    caption: "Every session begins with prayer and Scripture.",
    date: "Oct 2024",
  },
  {
    id: 5,
    type: "photo",
    src: "/images/gallery-crafts.jpg",
    alt: "Arts and Crafts",
    category: "Creative",
    title: "Arts & Crafts Badge Day",
    caption: "Creativity as a God-given gift — on full display.",
    date: "Sep 2024",
  },
  {
    id: 6,
    type: "video",
    src: "/images/gallery-video-thumb-1.jpg",
    videoSrc: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    alt: "Campfire worship night",
    category: "Worship",
    title: "Campfire Worship Night",
    caption: "An unforgettable evening of praise under the stars.",
    date: "Aug 2024",
  },
  {
    id: 7,
    type: "photo",
    src: "/images/gallery-firstaid.jpg",
    alt: "First Aid Training",
    category: "Outdoor",
    title: "First Aid & Safety Training",
    caption: "Learning life-saving skills guided by our qualified counsellors.",
    date: "Jul 2024",
  },
  {
    id: 8,
    type: "photo",
    src: "/images/gallery-badges.jpg",
    alt: "Badge presentation",
    category: "Awards",
    title: "Honour Badge Presentations",
    caption: "Forty-two badges earned this term — a club record!",
    date: "Oct 2024",
  },
  {
    id: 9,
    type: "video",
    src: "/images/gallery-video-thumb-2.jpg",
    videoSrc: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    alt: "Pathfinder Parade",
    category: "Awards",
    title: "Annual Pathfinder Parade",
    caption: "Marching proudly through the church grounds on Parade Day.",
    date: "Nov 2024",
  },
  {
    id: 10,
    type: "photo",
    src: "/images/gallery-food-drive.jpg",
    alt: "Food Drive",
    category: "Outreach",
    title: "End-of-Year Food Drive",
    caption:
      "Collecting and distributing over 300 food parcels to families in need.",
    date: "Dec 2024",
  },
  {
    id: 11,
    type: "photo",
    src: "/images/gallery-music.jpg",
    alt: "Music rehearsal",
    category: "Creative",
    title: "Choir & Instrument Practice",
    caption: "Making a joyful noise unto the Lord every Saturday.",
    date: "Oct 2024",
  },
  {
    id: 12,
    type: "video",
    src: "/images/gallery-video-thumb-3.jpg",
    videoSrc: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    alt: "Nature walk highlights",
    category: "Outdoor",
    title: "Nature Walk Highlights",
    caption: "Exploring Nairobi's greenery and learning about God's creation.",
    date: "Jul 2024",
  },
  {
    id: 13,
    type: "photo",
    src: "/images/gallery-prayer.jpg",
    alt: "Prayer circle",
    category: "Worship",
    title: "Morning Prayer Circle",
    caption: "Pathfinders gather in unity before every major event.",
    date: "Sep 2024",
  },
  {
    id: 14,
    type: "photo",
    src: "/images/gallery-painting.jpg",
    alt: "Painting session",
    category: "Creative",
    title: "Watercolour Painting Badge",
    caption: "Young artists expressing their faith through colour.",
    date: "Aug 2024",
  },
  {
    id: 15,
    type: "photo",
    src: "/images/gallery-hospital.jpg",
    alt: "Hospital visit",
    category: "Outreach",
    title: "Hospital Visitation Ministry",
    caption:
      "Bringing cheer and prayer to patients at Kenyatta National Hospital.",
    date: "Jun 2024",
  },
];

const CATEGORIES = [
  "All",
  "Worship",
  "Outdoor",
  "Outreach",
  "Creative",
  "Awards",
  "Videos",
];

const FEATURED = MEDIA.filter((media) => media.featured);

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION VARIANTS
// ─────────────────────────────────────────────────────────────────────────────

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 24,
  },

  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: i * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const gridItem = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.06,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

// ─────────────────────────────────────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────────────────────────────────────

function ArrowIcon({ direction = "right" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? (
        <>
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </>
      ) : (
        <>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </>
      )}
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="6 3 20 12 6 21 6 3" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO CAROUSEL
// ─────────────────────────────────────────────────────────────────────────────

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const timerRef = useRef(null);

  const go = useCallback((index, dir) => {
    setDirection(dir);
    setCurrent((index + FEATURED.length) % FEATURED.length);
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setCurrent((value) => {
        setDirection(1);
        return (value + 1) % FEATURED.length;
      });
    }, 5500);
  }, []);

  useEffect(() => {
    startTimer();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [startTimer]);

  const slide = FEATURED[current];

  const slideVariant = {
    enter: (dir) => ({
      opacity: 0,
      x: dir > 0 ? 80 : -80,
    }),

    center: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },

    exit: (dir) => ({
      opacity: 0,
      x: dir > 0 ? -80 : 80,
      transition: {
        duration: 0.4,
      },
    }),
  };

  return (
    <section className={styles.hero}>
      {/* Background image */}
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={slide.id}
          custom={direction}
          variants={slideVariant}
          initial="enter"
          animate="center"
          exit="exit"
          className={styles.heroImageLayer}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority
            quality={90}
            sizes="100vw"
            className={styles.heroImage}
          />

          <div className={styles.heroOverlay} />
        </motion.div>
      </AnimatePresence>

      {/* Green structural line */}
      <div className={styles.heroAccentLine} />

      {/* Archive label */}
      <div className={styles.heroArchiveLabel}>
        <span className={styles.liveDot} />
        <span>PATHFINDER MEDIA ARCHIVE</span>
      </div>

      {/* Counter */}
      <div className={styles.heroCounter}>
        <span>{String(current + 1).padStart(2, "0")}</span>

        <span className={styles.counterDivider}>/</span>

        <span>{String(FEATURED.length).padStart(2, "0")}</span>
      </div>

      {/* Main content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`caption-${slide.id}`}
          initial={{
            opacity: 0,
            y: 24,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: -12,
          }}
          transition={{
            duration: 0.55,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={styles.heroContent}
        >
          <div className={styles.heroMeta}>
            <span>{slide.category}</span>
            <span className={styles.metaSeparator}>/</span>
            <span>{slide.date}</span>
          </div>

          <div className={styles.heroTitleRow}>
            <div>
              <h1 className={styles.heroTitle}>{slide.title}</h1>

              <p className={styles.heroCaption}>{slide.caption}</p>
            </div>

            <div className={styles.heroType}>
              <span className={styles.heroTypeIcon}>
                {slide.type === "video" ? (
                  <PlayIcon />
                ) : (
                  <span className={styles.cameraIcon}>IMG</span>
                )}
              </span>

              <span>{slide.type === "video" ? "VIDEO" : "PHOTOGRAPH"}</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className={styles.heroNavigation}>
        <button
          type="button"
          className={styles.heroNavButton}
          aria-label="Previous featured item"
          onClick={() => {
            go(current - 1, -1);
            startTimer();
          }}
        >
          <ArrowIcon direction="left" />
        </button>

        <button
          type="button"
          className={styles.heroNavButton}
          aria-label="Next featured item"
          onClick={() => {
            go(current + 1, 1);
            startTimer();
          }}
        >
          <ArrowIcon direction="right" />
        </button>
      </div>

      {/* Progress indicators */}
      <div className={styles.heroIndicators}>
        {FEATURED.map((item, index) => (
          <button
            type="button"
            key={item.id}
            aria-label={`Go to featured slide ${index + 1}`}
            className={`${styles.heroIndicator} ${
              index === current ? styles.heroIndicatorActive : ""
            }`}
            onClick={() => {
              go(index, index > current ? 1 : -1);
              startTimer();
            }}
          />
        ))}
      </div>

      {/* Thumbnail rail */}
      <div className={styles.heroThumbnailRail}>
        {FEATURED.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={`${styles.heroThumbnail} ${
              index === current ? styles.heroThumbnailActive : ""
            }`}
            onClick={() => {
              go(index, index > current ? 1 : -1);
              startTimer();
            }}
          >
            <span className={styles.thumbnailNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className={styles.thumbnailImage}>
              <Image
                src={item.src}
                alt=""
                fill
                sizes="80px"
                className={styles.thumbnailImg}
              />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIGHTBOX
// ─────────────────────────────────────────────────────────────────────────────

function Lightbox({ item, index, total, onClose, onPrevious, onNext }) {
  useEffect(() => {
    const handler = (event) => {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key === "ArrowLeft") {
        onPrevious();
      }

      if (event.key === "ArrowRight") {
        onNext();
      }
    };

    document.addEventListener("keydown", handler);

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handler);

      document.body.style.overflow = "";
    };
  }, [onClose, onPrevious, onNext]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={styles.lightbox}
      onClick={onClose}
    >
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.96,
          y: 15,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.96,
        }}
        transition={{
          duration: 0.35,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={styles.lightboxPanel}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className={styles.lightboxHeader}>
          <div className={styles.lightboxHeaderLeft}>
            <span className={styles.lightboxEyebrow}>PATHFINDER ARCHIVE</span>

            <span className={styles.lightboxFileNumber}>
              FILE {String(index + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery viewer"
            className={styles.lightboxClose}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Media */}
        <div className={styles.lightboxMedia}>
          {item.type === "video" && item.videoSrc ? (
            <iframe
              src={item.videoSrc}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className={styles.lightboxVideo}
            />
          ) : (
            <Image
              src={item.src}
              alt={item.alt}
              fill
              quality={90}
              sizes="(max-width: 768px) 100vw, 1000px"
              className={styles.lightboxImage}
            />
          )}
        </div>

        {/* Information */}
        <div className={styles.lightboxInfo}>
          <div className={styles.lightboxInfoMain}>
            <div className={styles.lightboxMeta}>
              <span>{item.type === "video" ? "VIDEO" : "PHOTO"}</span>
              <span>/</span>
              <span>{item.category}</span>
              <span>/</span>
              <span>{item.date}</span>
            </div>

            <h2 className={styles.lightboxTitle}>{item.title}</h2>

            <p className={styles.lightboxCaption}>{item.caption}</p>
          </div>

          <div className={styles.lightboxActions}>
            <button
              type="button"
              className={styles.lightboxNav}
              onClick={onPrevious}
              aria-label="Previous media"
            >
              <ArrowIcon direction="left" />
              <span>PREVIOUS</span>
            </button>

            <button
              type="button"
              className={styles.lightboxNav}
              onClick={onNext}
              aria-label="Next media"
            >
              <span>NEXT</span>
              <ArrowIcon direction="right" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MEDIA CARD
// ─────────────────────────────────────────────────────────────────────────────

function MediaCard({ item, index, onClick }) {
  /*
   * Creates an editorial/asymmetric rhythm.
   * Every sixth item becomes larger.
   */
  const position =
    index % 7 === 0
      ? "large"
      : index % 5 === 0
        ? "wide"
        : index % 4 === 0
          ? "tall"
          : "normal";

  return (
    <motion.article
      custom={index}
      initial="hidden"
      animate="visible"
      variants={gridItem}
      whileHover={{
        y: -4,
      }}
      className={`${styles.mediaCard} ${styles[`card${position}`]}`}
      onClick={onClick}
      tabIndex={0}
      role="button"
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
    >
      {/* Image */}
      <div className={styles.mediaImageWrapper}>
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes="
            (max-width: 600px) 100vw,
            (max-width: 900px) 50vw,
            33vw
          "
          quality={82}
          className={styles.mediaCardImage}
        />

        <div className={styles.mediaImageShade} />

        {/* Index */}
        <div className={styles.cardIndex}>
          {String(index + 1).padStart(2, "0")}
        </div>

        {/* Type badge */}
        <div className={styles.cardType}>
          {item.type === "video" ? (
            <>
              <PlayIcon />
              VIDEO
            </>
          ) : (
            <>
              IMG
              <span>/</span>
              {item.category}
            </>
          )}
        </div>

        {/* Video play button */}
        {item.type === "video" && (
          <div className={styles.playButton}>
            <PlayIcon />
          </div>
        )}

        {/* Hover action */}
        <div className={styles.cardView}>
          <span>VIEW</span>
          <ArrowIcon direction="right" />
        </div>
      </div>

      {/* Metadata */}
      <div className={styles.cardInfo}>
        <div className={styles.cardInfoTop}>
          <span>{item.category}</span>

          <span className={styles.cardDate}>{item.date}</span>
        </div>

        <h3 className={styles.cardTitle}>{item.title}</h3>

        <div className={styles.cardBottom}>
          <span>
            {item.type === "video" ? "MEDIA / VIDEO" : "MEDIA / PHOTO"}
          </span>

          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>
      </div>
    </motion.article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STATISTICS
// ─────────────────────────────────────────────────────────────────────────────

function ArchiveStats() {
  const photos = MEDIA.filter((item) => item.type === "photo").length;

  const videos = MEDIA.filter((item) => item.type === "video").length;

  return (
    <div className={styles.archiveStats}>
      <div className={styles.stat}>
        <span className={styles.statNumber}>{MEDIA.length}</span>

        <span className={styles.statLabel}>MEDIA ITEMS</span>
      </div>

      <div className={styles.statDivider} />

      <div className={styles.stat}>
        <span className={styles.statNumber}>{photos}</span>

        <span className={styles.statLabel}>PHOTOGRAPHS</span>
      </div>

      <div className={styles.statDivider} />

      <div className={styles.stat}>
        <span className={styles.statNumber}>{videos}</span>

        <span className={styles.statLabel}>VIDEOS</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered = MEDIA.filter((item) => {
    if (activeCategory === "All") {
      return true;
    }

    if (activeCategory === "Videos") {
      return item.type === "video";
    }

    return item.category === activeCategory;
  });

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const showPrevious = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;

      return (current - 1 + filtered.length) % filtered.length;
    });
  }, [filtered.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null) return null;

      return (current + 1) % filtered.length;
    });
  }, [filtered.length]);

  const getCategoryCount = (category) => {
    if (category === "All") {
      return MEDIA.length;
    }

    if (category === "Videos") {
      return MEDIA.filter((item) => item.type === "video").length;
    }

    return MEDIA.filter((item) => item.category === category).length;
  };

  const currentLightboxItem =
    lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <main className={styles.page}>
      {/* ───────────────── HERO ───────────────── */}
      <HeroCarousel />

      {/* ───────────────── ARCHIVE ───────────────── */}
      <section className={styles.archiveSection}>
        <div className={styles.container}>
          {/* Section heading */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className={styles.archiveHeading}
          >
            <div className={styles.headingTop}>
              <div className={styles.sectionLabel}>
                <span className={styles.sectionLabelLine} />
                <span>FIELD ARCHIVE / 2024</span>
              </div>

              <span className={styles.archiveStatus}>
                <span />
                ARCHIVE ACTIVE
              </span>
            </div>

            <div className={styles.headingMain}>
              <div>
                <h2 className={styles.archiveTitle}>
                  Pathfinder <em>Gallery</em>
                </h2>

                <p className={styles.archiveDescription}>
                  A visual record of faith, service, adventure, worship and
                  achievement.
                </p>
              </div>

              <ArchiveStats />
            </div>
          </motion.div>

          {/* ───────────────── FILTER ───────────────── */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={1}
            className={styles.filterSection}
          >
            <div className={styles.filterHeader}>
              <span className={styles.filterLabel}>FILTER BY CATEGORY</span>

              <span className={styles.filterResult}>
                {filtered.length} ITEMS
              </span>
            </div>

            <div className={styles.filters}>
              {CATEGORIES.map((category) => {
                const active = activeCategory === category;

                return (
                  <button
                    type="button"
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`${styles.filterButton} ${
                      active ? styles.filterButtonActive : ""
                    }`}
                  >
                    {category === "Videos" && <PlayIcon />}

                    <span>{category}</span>

                    <span className={styles.filterCount}>
                      {getCategoryCount(category)}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* ───────────────── GALLERY ───────────────── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -10,
              }}
              transition={{
                duration: 0.3,
              }}
              className={styles.galleryGrid}
            >
              {filtered.length > 0 ? (
                filtered.map((item, index) => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    index={index}
                    onClick={() => openLightbox(index)}
                  />
                ))
              ) : (
                <div className={styles.emptyState}>
                  <div className={styles.emptyNumber}>00</div>

                  <div>
                    <h3>No media found</h3>

                    <p>
                      There are currently no items available in this category.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom archive line */}
          <div className={styles.archiveFooter}>
            <span>END OF ARCHIVE</span>

            <span className={styles.archiveFooterLine} />

            <span>{String(MEDIA.length).padStart(2, "0")} FILES</span>
          </div>
        </div>
      </section>

      {/* ───────────────── LIGHTBOX ───────────────── */}
      <AnimatePresence>
        {currentLightboxItem && (
          <Lightbox
            item={currentLightboxItem}
            index={lightboxIndex}
            total={filtered.length}
            onClose={closeLightbox}
            onPrevious={showPrevious}
            onNext={showNext}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
