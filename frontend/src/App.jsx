import { useState } from 'react'
import { useProcess } from './hooks/useProcess'
import Header from './components/Header'
import Controls from './components/Controls'
import Editor from './components/Editor'
import OutputPanel from './components/OutputPanel'
import StatusBar from './components/StatusBar'
import styles from './styles/App.module.css'

export default function App() {
  const [thesis, setThesis] = useState('')
  const [references, setReferences] = useState('')
  const [mode, setMode] = useState('auto')          // 'auto' | 'match'
  const [citationStyle, setCitationStyle] = useState('Vancouver')
  const [showRefs, setShowRefs] = useState(false)

  const { loading, error, result, phase, run, upload, reset } = useProcess()

  async function handleFile(file) {
    const text = await upload(file)
    if (text) setThesis(text)
  }

  async function handleSubmit() {
    if (!thesis.trim()) return
    await run({
      thesis,
      references: showRefs ? references : null,
      mode: showRefs ? 'match' : mode,
      citationStyle,
    })
  }

  function handleReset() {
    reset()
    setThesis('')
    setReferences('')
  }

  return (
    <div className={styles.layout}>
      <Header />

      <main className={styles.main}>
        {!result ? (
          <div className={`${styles.inputPane} fade-up`}>
            <Controls
              mode={mode}
              setMode={setMode}
              citationStyle={citationStyle}
              setCitationStyle={setCitationStyle}
              showRefs={showRefs}
              setShowRefs={setShowRefs}
              loading={loading}
              onSubmit={handleSubmit}
              hasThesis={!!thesis.trim()}
            />

            <Editor
              thesis={thesis}
              setThesis={setThesis}
              references={references}
              setReferences={setReferences}
              showRefs={showRefs}
              loading={loading}
              onFile={handleFile}
            />

            {(loading || error) && (
              <StatusBar loading={loading} phase={phase} error={error} />
            )}
          </div>
        ) : (
          <div className={`${styles.outputPane} fade-up`}>
            <OutputPanel
              result={result}
              citationStyle={citationStyle}
              onReset={handleReset}
            />
          </div>
        )}
      </main>
    </div>
  )
}
