import { useState } from 'react'
import { useCopy } from '../hooks/useCopy'
import styles from './OutputPanel.module.css'

export default function OutputPanel({ result, citationStyle, onReset }) {
  const [tab, setTab] = useState('annotated') // 'annotated' | 'refs' | 'export'
  const { copied: copiedText, copy: copyText } = useCopy()
  const { copied: copiedRefs, copy: copyRefs } = useCopy()
  const { copied: copiedAll, copy: copyAll } = useCopy()

  const { annotated_text, references, stats } = result

  const refsPlain = references
    .map(r => `[${r.number}] ${r.citation}`)
    .join('\n')

  const fullExport =
    annotated_text + '\n\nREFERENCES\n\n' + refsPlain

  function renderAnnotated(text) {
    // Highlight citation markers
    return text
      .replace(/\[(\d+(?:,\s*\d+)*)\]/g, (match) =>
        `<span class="cite">${match}</span>`)
      .replace(/\(([A-Z][a-z]+[^)]{0,40}\d{4}[^)]*)\)/g, (match) =>
        `<span class="cite">${match}</span>`)
  }

  return (
    <div className={styles.panel}>
      {/* Stats row */}
      <div className={styles.statsRow}>
        <Stat label="Citations added"  value={stats?.citations_added ?? '—'} accent />
        <Stat label="Unique refs"      value={stats?.unique_refs ?? references.length} />
        <Stat label="Claims found"     value={stats?.claims_found ?? '—'} />
        <Stat label="Style"            value={citationStyle} />
        <div className={styles.spacer} />
        <button className={styles.resetBtn} onClick={onReset}>
          ← New document
        </button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === 'annotated' ? styles.active : ''}`}
          onClick={() => setTab('annotated')}>Annotated Text</button>
        <button className={`${styles.tab} ${tab === 'refs' ? styles.active : ''}`}
          onClick={() => setTab('refs')}>References ({references.length})</button>
        <button className={`${styles.tab} ${tab === 'export' ? styles.active : ''}`}
          onClick={() => setTab('export')}>Export</button>
      </div>

      {/* Annotated text */}
      {tab === 'annotated' && (
        <div className={`${styles.card} fade-in`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Annotated paper</span>
            <button className={styles.copyBtn} onClick={() => copyText(annotated_text)}>
              {copiedText ? <CheckIcon /> : <CopyIcon />}
              {copiedText ? 'Copied' : 'Copy text'}
            </button>
          </div>
          <div
            className={styles.annotatedText}
            dangerouslySetInnerHTML={{ __html: renderAnnotated(annotated_text).replace(/\n/g, '<br>') }}
          />
        </div>
      )}

      {/* References */}
      {tab === 'refs' && (
        <div className={`${styles.card} fade-in`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Reference list</span>
            <button className={styles.copyBtn} onClick={() => copyRefs(refsPlain)}>
              {copiedRefs ? <CheckIcon /> : <CopyIcon />}
              {copiedRefs ? 'Copied' : 'Copy refs'}
            </button>
          </div>
          <ol className={styles.refList}>
            {references.map(ref => (
              <li key={ref.number} className={styles.refItem}>
                <span className={styles.refNum}>[{ref.number}]</span>
                <span className={styles.refText}>
                  {ref.citation}
                  {ref.doi && (
                    <a
                      className={styles.doiLink}
                      href={`https://doi.org/${ref.doi}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      DOI ↗
                    </a>
                  )}
                  {ref.confidence != null && (
                    <span className={styles.confidence}>
                      {Math.round(ref.confidence * 100)}% match
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Export */}
      {tab === 'export' && (
        <div className={`${styles.card} fade-in`}>
          <div className={styles.cardHeader}>
            <span className={styles.cardLabel}>Full export — annotated text + references</span>
            <button className={styles.copyBtn} onClick={() => copyAll(fullExport)}>
              {copiedAll ? <CheckIcon /> : <CopyIcon />}
              {copiedAll ? 'Copied!' : 'Copy all'}
            </button>
          </div>
          <pre className={styles.exportPre}>{fullExport}</pre>
          <div className={styles.exportActions}>
            <button
              className={styles.downloadBtn}
              onClick={() => downloadTxt(fullExport)}
            >
              <DownloadIcon /> Download .txt
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, accent }) {
  return (
    <div className={styles.stat}>
      <span className={`${styles.statValue} ${accent ? styles.accentValue : ''}`}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

function downloadTxt(text) {
  const blob = new Blob([text], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'annotated-paper.txt'
  a.click()
  URL.revokeObjectURL(url)
}

function CopyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  )
}
