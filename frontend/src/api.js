import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 min — AI calls can be slow on large docs
})

/**
 * Process a thesis: fix citations and generate references.
 */
export async function processDocument({ thesis, references, mode, citationStyle }) {
  const { data } = await api.post('/process', {
    thesis,
    references: references || null,
    mode,
    citation_style: citationStyle,
  })
  return data
}

/**
 * Upload a file and get extracted text back.
 */
export async function uploadFile(file) {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

/**
 * Health check.
 */
export async function healthCheck() {
  const { data } = await api.get('/health', { baseURL: '/' })
  return data
}
