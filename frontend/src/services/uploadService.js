import { uploadApi } from '../api/uploadApi'
import { MAX_FILE_SIZE_MB, ALLOWED_TYPES } from '../utils/constants'
import { formatBytes } from '../utils/formatters'

/**
 * uploadService — validation and orchestration for PDF uploads.
 */

/**
 * Validate a File object before uploading.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' }
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Only PDF files are supported. Got: ${file.type || 'unknown type'}.`,
    }
  }

  const maxBytes = MAX_FILE_SIZE_MB * 1024 * 1024
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File is too large (${formatBytes(file.size)}). Maximum size is ${MAX_FILE_SIZE_MB} MB.`,
    }
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file appears to be empty.' }
  }

  return { valid: true }
}

/**
 * Validate a topic string for the upload form.
 * @param {string} topic
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateUploadTopic(topic) {
  if (!topic || typeof topic !== 'string') return { valid: true } // topic is optional
  if (topic.trim().length > 100) {
    return { valid: false, error: 'Topic label must be under 100 characters.' }
  }
  return { valid: true }
}

/**
 * Upload a PDF file and return the normalised response.
 *
 * Returned shape:
 * {
 *   file_id: string,
 *   filename: string,
 *   topic: string,
 *   chunks_indexed: number,
 *   message: string,
 *   uploadedAt: string,
 * }
 *
 * @param {File} file
 * @param {string} [topic='general']
 * @param {(percent: number) => void} [onProgress]
 * @returns {Promise<object>}
 */
export async function uploadPdf(file, topic = 'general', onProgress) {
  const { data } = await uploadApi.uploadPdf(file, topic || 'general', onProgress)

  return {
    file_id: data.file_id ?? data.id ?? null,
    filename: data.filename ?? file.name,
    topic: data.topic ?? topic,
    chunks_indexed: data.chunks_indexed ?? data.chunks ?? 0,
    message: data.message ?? 'Upload successful.',
    uploadedAt: new Date().toISOString(),
  }
}

/**
 * Build an upload-record object for local state (before the request completes).
 * @param {File} file
 * @param {string} topic
 * @returns {{ id: number, name: string, size: number, topic: string, progress: number, status: 'uploading' }}
 */
export function buildUploadRecord(file, topic = 'general') {
  return {
    id: Date.now(),
    name: file.name,
    size: file.size,
    topic,
    progress: 0,
    status: 'uploading',
  }
}

/**
 * Merge progress / completion data into an existing upload record (immutable update).
 * @param {object} record  — existing upload record
 * @param {Partial<object>} patch
 * @returns {object}
 */
export function patchUploadRecord(record, patch) {
  return { ...record, ...patch }
}