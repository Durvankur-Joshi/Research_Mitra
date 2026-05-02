import { useState, useCallback, useEffect } from 'react'
import { uploadApi } from '../api/uploadApi'

const UPLOADS_KEY = 'uploaded_pdfs'

export function useUpload() {
  const [uploads, setUploads] = useState(() => {
    try {
      const saved = localStorage.getItem(UPLOADS_KEY)
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })
  const [uploading, setUploading] = useState(false)

  const persist = (list) => {
    // Only persist completed uploads (not in-progress ones)
    const done = list.filter(u => u.status === 'done')
    localStorage.setItem(UPLOADS_KEY, JSON.stringify(done))
  }

  const uploadFile = useCallback(async (file, topic = 'general') => {
    const id = Date.now()
    setUploads(prev => {
      const next = [...prev, { id, name: file.name, progress: 0, status: 'uploading', topic }]
      return next
    })
    setUploading(true)

    try {
      const { data } = await uploadApi.uploadPdf(file, topic, (progress) => {
        setUploads(prev => prev.map(u => u.id === id ? { ...u, progress } : u))
      })
      setUploads(prev => {
        const next = prev.map(u => u.id === id ? { ...u, progress: 100, status: 'done', result: data } : u)
        persist(next)
        return next
      })
      return data
    } catch (err) {
      setUploads(prev => prev.map(u => u.id === id ? { ...u, status: 'error', error: err.message } : u))
      throw err
    } finally {
      setUploading(false)
    }
  }, [])

  const removeUpload = useCallback((id) => {
    setUploads(prev => {
      const next = prev.filter(u => u.id !== id)
      persist(next)
      return next
    })
  }, [])

  return { uploads, uploading, uploadFile, removeUpload }
}