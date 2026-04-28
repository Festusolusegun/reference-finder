import { useRef } from 'react'
import styles from './Editor.module.css'

export default function Editor({
  thesis, setThesis,
  references, setReferences,
  showRefs, loading, onFile,
}) {
  const fileRef = useRef(null)

  function handleDrop(e) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  function handleDragOver(e) { e.preventDefault() }

  return (
    <div className={styles.editor}>
      {/* Thesis area */}
      <div className={styles.field}>
        <div className={styles.fieldHeader}>
          <label className={styles.label}>
            <DocIcon /> Your thesis / paper
          </label>
          <div className={styles.fieldActions}>
            <span className={styles.wordCount}>
              {thesis.trim() ? `${thesis.trim().split(/\s+/).length} words` : ''}
            </span>
            <button
              className={styles.uploadBtn}
              onClick={() => fileRef.current?.click()}
              disabled={loading}
              title="Upload a .txt, .md, or .pdf file"
            >
              <UploadIcon /> Upload file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.pdf"
              style={{ display: 'none' }}
              onChange={e => { if (e.target.files[0]) onFile(e.target.files[0]) }}
            />
          </div>
        </div>
        <textarea
          className={styles.textarea}
          rows={14}
          value={thesis}
          onChange={e => setThesis(e.target.value)}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          placeholder={
            "Paste your thesis, essay, or academic paper here.\n\n" +
            "The AI will scan every sentence, identify claims that need citations,\n" +
            "and insert properly numbered in-text references throughout.\n\n" +
            "Tip: You can also drag-and-drop a .txt, .md, or .pdf file above."
          }
          disabled={loading}
          spellCheck={false}
        />
      </div>

      {/* References area (conditional) */}
      {showRefs && (
        <div className={`${styles.field} fade-in`}>
          <div className={styles.fieldHeader}>
            <label className={styles.label}>
              <ListIcon /> Existing reference list
            </label>
          </div>
          <textarea
            className={styles.textarea}
            rows={7}
            value={references}
            onChange={e => setReferences(e.target.value)}
            placeholder={
              "Paste your existing reference list here — one reference per line.\n\n" +
              "Example:\n" +
              "Smith, J., & Brown, A. (2020). Machine learning in healthcare. Nature Medicine, 26, 1–8.\n" +
              "Jones, R. et al. (2019). Climate variability and food security. Science, 364, 550–558."
            }
            disabled={loading}
            spellCheck={false}
          />
          <p className={styles.hint}>
            The AI will match your claims to these references and renumber them sequentially.
          </p>
        </div>
      )}
    </div>
  )
}

function DocIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/>
      <line x1="8" y1="12" x2="21" y2="12"/>
      <line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6" x2="3.01" y2="6"/>
      <line x1="3" y1="12" x2="3.01" y2="12"/>
      <line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16"/>
      <line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
    </svg>
  )
}
