import { researchApi } from '../api/researchApi'
import { buildGraphData } from '../utils/helpers'

/**
 * researchService — transforms and orchestrates research API responses.
 */

/**
 * Validate a topic string before sending to the API.
 * @param {string} topic
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateTopic(topic) {
  if (!topic || typeof topic !== 'string') {
    return { valid: false, error: 'Topic is required.' }
  }
  const trimmed = topic.trim()
  if (trimmed.length < 3) {
    return { valid: false, error: 'Topic must be at least 3 characters.' }
  }
  if (trimmed.length > 200) {
    return { valid: false, error: 'Topic must be under 200 characters.' }
  }
  return { valid: true }
}

/**
 * Run a full topic analysis and enrich the response with derived data.
 *
 * Enriched response shape:
 * {
 *   ...rawData,                   // everything from the API
 *   graphData: { nodes, links },  // built from clusters for KnowledgeGraph
 *   analyzedAt: string,           // ISO timestamp
 *   topic: string,                // echoed back for convenience
 * }
 *
 * @param {string} topic
 * @param {number} [maxResults=10]
 * @returns {Promise<object>}
 */
export async function analyzeTopic(topic, maxResults = 10) {
  const { data } = await researchApi.analyzeTopic(topic.trim(), maxResults)

  // Build knowledge-graph data from the clusters array returned by the API
  const graphData = buildGraphData(data.clusters ?? [])

  return {
    ...data,
    graphData,
    analyzedAt: new Date().toISOString(),
    topic: topic.trim(),
  }
}

/**
 * Extract a flat list of gap opportunities from the research results.
 * @param {object} results — enriched results object
 * @returns {Array<{ label: string, status: string, description?: string }>}
 */
export function extractGaps(results) {
  if (!results?.clusters) return []
  return results.clusters
    .filter(c => c.status === 'Gap')
    .map(c => ({
      label: c.label,
      status: c.status,
      description: c.summary ?? '',
    }))
}

/**
 * Derive high-level stats from research results.
 * @param {object} results
 * @returns {{ totalClusters: number, totalPapers: number, gapCount: number, growingCount: number, matureCount: number }}
 */
export function deriveStats(results) {
  if (!results?.clusters) {
    return { totalClusters: 0, totalPapers: 0, gapCount: 0, growingCount: 0, matureCount: 0 }
  }

  const clusters = results.clusters
  return {
    totalClusters: clusters.length,
    totalPapers: clusters.reduce((acc, c) => acc + (c.papers?.length ?? 0), 0),
    gapCount: clusters.filter(c => c.status === 'Gap').length,
    growingCount: clusters.filter(c => c.status === 'Growing').length,
    matureCount: clusters.filter(c => c.status === 'Mature').length,
  }
}

/**
 * Ping the backend health endpoint.
 * @returns {Promise<boolean>} true if healthy
 */
export async function checkHealth() {
  try {
    await researchApi.getHealth()
    return true
  } catch {
    return false
  }
}