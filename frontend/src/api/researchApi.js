import axiosClient from './axiosClient'

export const researchApi = {
  analyzeTopic: (topic, maxResults = 3) =>
    axiosClient.post('/api/analyze-topic', { topic, max_results: maxResults }),
  
  getJobStatus: (jobId) =>
    axiosClient.get(`/api/job-status/${jobId}`),

  getHealth: () =>
    axiosClient.get('/api/health'),
}