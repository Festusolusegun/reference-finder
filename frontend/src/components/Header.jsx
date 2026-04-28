import styles from './Header.module.css'

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.icon}>
            <BookIcon />
          </span>
          <div>
            <h1 className={styles.title}>Reference Finder</h1>
            <p className={styles.sub}>AI-powered academic citation engine</p>
          </div>
        </div>
        <div className={styles.badges}>
          <span className={styles.badge}>v2.0</span>
          <span className={styles.badge}>Claude-powered</span>
        </div>
      </div>
    </header>
  )
}

function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  )
}
