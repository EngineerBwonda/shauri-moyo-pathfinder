import styles from "./styles/section-page.module.css";

export default function SectionPage({ title, description, children }) {
  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Instructor portal</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
      </header>
      {children}
    </section>
  );
}
