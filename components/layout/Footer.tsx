import Prague from "./Prague";
import Contact from "@/components/forms/Contact";
import styles from "./HomeContent.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Contact />
      <div className={styles.panorama}>
        <Prague />
        <small className={styles.signature}>Done in Prague © {new Date().getFullYear()}</small>
      </div>
    </footer>
  );
}
