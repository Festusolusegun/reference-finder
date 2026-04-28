import { useState, useCallback } from 'react'
import { processDocument, uploadFile } from '../api'

const INITIAL_STATE = {
  loading: false,
  error: null,
  result: null,
  phase: null, // 'uploading' | 'analyzing' | 'enriching' | 'done'
}

export function useProcess() {
  const [state, setState] = useState(INITIAL_STATE)

  const run = useCallback(async ({ thesis, references, mode, citationStyle }) => {
    setState({ loading: true, error: null, result: null, phase: 'analyzing' })
    try {
      const result = await processDocument({ thesis, references, mode, citationStyle })
      setState({ loading: false, error: null, result, phase: 'done' })
      return result
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        'An unexpected error occurred. Please try again.'
      setState({ loading: false, error: msg, result: null, phase: null })
      return null
    }
  }, [])

  const upload = useCallback(async (file) => {
    setState(s => ({ ...s, loading: true, error: null, phase: 'uploading' }))
    try {
      const data = await uploadFile(file)
      setState(s => ({ ...s, loading: false, phase: null }))
      return data.text
    } catch (err) {
      const msg = err?.response?.data?.detail || 'File upload failed.'
      setState(s => ({ ...s, loading: false, error: msg, phase: null }))
      return null
    }
  }, [])

  const reset = useCallback(() => setState(INITIAL_STATE), [])

  return { ...state, run, upload, reset }
}
