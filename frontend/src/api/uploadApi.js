import axiosClient from './axiosClient'

export const uploadApi = {
  uploadPdf: (file, topic = 'general', onProgress) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('topic', topic)

    return axiosClient.post('/api/upload-pdf', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(percent)
        }
      },
    })
  },
}