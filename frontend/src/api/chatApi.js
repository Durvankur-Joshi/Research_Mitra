import axiosClient from './axiosClient'

export const chatApi = {
  sendMessage: (message, sessionId = null, topic = null) =>
    axiosClient.post('/api/chat', {
      message,
      session_id: sessionId,
      topic,
    }),
}