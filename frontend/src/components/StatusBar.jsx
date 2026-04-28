import styles from './StatusBar.module.css'

const PHASE_MESSAGES = {
  uploading:  'Reading your file…',
  analyzing:  'Claude is reading your paper and finding citation-worthy claims…',
  enriching:  'Enriching references via CrossRef…',
  done:       'Complete.',
}

export default function StatusBar({ loading, phase, error }) {
  if (error) {
    return (
      <div className={`${styles.bar} ${styles.error}`}>
        <span className={styles.icon}>⚠</span>
        <span>{error}</span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={`${styles.bar} ${styles.info}`}>
        <span className={styles.dot} />
        <span>{PHASE_MESSAGES[phase] || 'Processing…'}</span>
      </div>
    )
  }

  return null
}
