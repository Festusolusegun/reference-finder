import styles from './Controls.module.css'

const STYLES = [
  { value: 'Vancouver', label: 'Vancouver [1]' },
  { value: 'APA',       label: 'APA (Author, Year)' },
  { value: 'IEEE',      label: 'IEEE [1]' },
  { value: 'Harvard',   label: 'Harvard (Author, Year)' },
  { value: 'Chicago',   label: 'Chicago footnote' },
]

export default function Controls({
  mode, setMode,
  citationStyle, setCitationStyle,
  showRefs, setShowRefs,
  loading, onSubmit, hasThesis,
}) {
  return (
    <div className={styles.controls}>
      <div className={styles.top}>
        {/* Mode tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${!showRefs ? styles.active : ''}`}
            onClick={() => { setMode('auto'); setShowRefs(false) }}
          >
            <SparkleIcon />
            Auto-generate refs
          </button>
          <button
            className={`${styles.tab} ${showRefs ? styles.active : ''}`}
            onClick={() => { setMode('match'); setShowRefs(true) }}
          >
            <LinkIcon />
            Match existing refs
          </button>
        </div>

        {/* Citation style */}
        <div className={styles.styleRow}>
          <label className={styles.styleLabel}>Citation style</label>
          <select
            className={styles.select}
            value={citationStyle}
            onChange={e => setCitationStyle(e.target.value)}
          >
            {STYLES.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Submit */}
      <button
        className={`${styles.submitBtn} ${loading ? styles.loading : ''}`}
        onClick={onSubmit}
        disabled={loading || !hasThesis}
      >
        {loading ? (
          <>
            <span className={styles.spinner} />
            Analyzing paper…
          </>
        ) : (
          <>
            <ArrowIcon />
            Analyze &amp; Fix Citations
          </>
        )}
      </button>
    </div>
  )
}

function SparkleIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z"/>
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  )
}
