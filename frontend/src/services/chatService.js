import { chatApi } from '../api/chatApi'

/**
 * chatService — message processing and conversation utilities.
 */

/**
 * Validate a message string before sending.
 * @param {string} message
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateMessage(message) {
  if (!message || typeof message !== 'string') {
    return { valid: false, error: 'Message cannot be empty.' }
  }
  const trimmed = message.trim()
  if (trimmed.length === 0) {
    return { valid: false, error: 'Message cannot be empty.' }
  }
  if (trimmed.length > 4000) {
    return { valid: false, error: 'Message exceeds 4000 character limit.' }
  }
  return { valid: true }
}

/**
 * Send a chat message and normalise the API response into a
 * consistent assistant message object.
 *
 * Returned shape:
 * {
 *   role: 'assistant',
 *   content: string,
 *   sources: Array<{ title, url, snippet }>,
 *   session_id: string,
 *   timestamp: string,
 * }
 *
 * @param {string} message
 * @param {string|null} sessionId
 * @param {string|null} topic
 * @returns {Promise<object>}
 */
export async function sendMessage(message, sessionId = null, topic = null) {
  const { data } = await chatApi.sendMessage(message.trim(), sessionId, topic)

  return {
    role: 'assistant',
    content: data.response ?? '',
    sources: normaliseSources(data.sources),
    session_id: data.session_id ?? sessionId,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Normalise the sources array from the API so components always receive
 * objects with the same keys.
 *
 * @param {Array|undefined} sources
 * @returns {Array<{ title: string, url: string, snippet: string }>}
 */
export function normaliseSources(sources) {
  if (!Array.isArray(sources)) return []
  return sources.map(s => ({
    title: s.title ?? s.name ?? 'Untitled',
    url: s.url ?? s.link ?? '',
    snippet: s.snippet ?? s.excerpt ?? s.summary ?? '',
  }))
}

/**
 * Build a user message object in the standard shape used by the chat state.
 * @param {string} content
 * @returns {{ role: 'user', content: string, timestamp: string }}
 */
export function buildUserMessage(content) {
  return {
    role: 'user',
    content: content.trim(),
    timestamp: new Date().toISOString(),
  }
}

/**
 * Build an error message object for the chat state.
 * @param {Error|string} err
 * @returns {{ role: 'error', content: string, timestamp: string }}
 */
export function buildErrorMessage(err) {
  const content =
    typeof err === 'string'
      ? err
      : err?.response?.data?.detail ?? err?.message ?? 'Something went wrong.'

  return {
    role: 'error',
    content,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Produce a plain-text export of the conversation history.
 * @param {Array<{ role: string, content: string, timestamp?: string }>} messages
 * @param {string} [topic]
 * @returns {string}
 */
export function exportConversation(messages, topic = '') {
  const header = [
    'AI Research Workspace — Chat Export',
    topic ? `Topic: ${topic}` : '',
    `Exported: ${new Date().toLocaleString()}`,
    '─'.repeat(60),
    '',
  ]
    .filter(Boolean)
    .join('\n')

  const body = messages
    .map(m => {
      const label = m.role === 'user' ? 'You' : m.role === 'assistant' ? 'AI' : 'System'
      const time = m.timestamp ? `  [${new Date(m.timestamp).toLocaleTimeString()}]` : ''
      return `${label}${time}\n${m.content}`
    })
    .join('\n\n')

  return `${header}\n${body}`
}