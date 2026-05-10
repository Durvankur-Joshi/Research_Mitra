import axiosClient from './axiosClient'

/**
 * writingApi — HTTP client for the AI Paper Writing Platform.
 * Backend route: POST /api/writing/copilot
 */

/**
 * Call the AI copilot for a specific writing action.
 *
 * @param {Object} payload
 * @param {string} payload.section       - Section id (e.g. 'abstract', 'intro')
 * @param {string} payload.content       - Current editor HTML/text for the section
 * @param {string} payload.action        - One of: suggest | expand | rephrase | check_format | legal | abstract | outline | custom
 * @param {string} [payload.instruction] - Custom instruction (used when action === 'custom')
 * @param {string} [payload.topic]       - Research topic for context
 * @returns {Promise<{ result: string, action: string }>}
 */
export async function callCopilot({ section, content, action, instruction = '', topic = '' }) {
  const { data } = await axiosClient.post('/writing/copilot', {
    section,
    content,
    action,
    instruction,
    topic,
  })
  return data
}

/**
 * Auto-save the current paper draft to the backend (optional persistence layer).
 *
 * @param {Object} payload
 * @param {Object} payload.sections  - { sectionId: htmlString, ... }
 * @param {string} payload.topic     - Research topic title
 * @returns {Promise<{ saved: boolean, updated_at: string }>}
 */
export async function saveDraft({ sections, topic }) {
  const { data } = await axiosClient.post('/writing/save', { sections, topic })
  return data
}

/**
 * Load the most recent draft for the authenticated user (if backend supports it).
 *
 * @returns {Promise<{ sections: Object, topic: string, updated_at: string } | null>}
 */
export async function loadDraft() {
  const { data } = await axiosClient.get('/writing/draft')
  return data
}

export const writingApi = { callCopilot, saveDraft, loadDraft }