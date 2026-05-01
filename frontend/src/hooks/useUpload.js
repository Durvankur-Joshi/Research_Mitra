import { useState, useCallback } from 'react'
import { uploadApi } from '../api/uploadApi'

export function useUpload() {
  const [uploads, setUploads] = useState([])
  const [uploading, setUploading] = useState(false)

  const uploadFile = useCallback(async (file, topic = 'general') => {
    const id = Date.now()
    setUploads(prev => [...prev, { id, name: file.name, progress: 0, status: 'uploading', topic }])
    setUploading(true)

    try {
      const { data } = await uploadApi.uploadPdf(file, topic, (progress) => {
        setUploads(prev => prev.map(u => u.id === id ? { ...u, progress } : u))
      })
      setUploads(prev => prev.map(u =>
        u.id === id ? { ...u, progress: 100, status: 'done', result: data } : u
      ))
      return data
    } catch (err) {
      setUploads(prev => prev.map(u =>
        u.id === id ? { ...u, status: 'error', error: err.message } : u
      ))
      throw err
    } finally {
      setUploading(false)
    }
  }, [])

  const removeUpload = useCallback((id) => {
    setUploads(prev => prev.filter(u => u.id !== id))
  }, [])

  return { uploads, uploading, uploadFile, removeUpload }
}