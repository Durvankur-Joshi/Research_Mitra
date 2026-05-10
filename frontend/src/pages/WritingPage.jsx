/**
 * WritingPage.jsx
 * Full AI Research Paper Writing Platform
 *
 * Layout:
 *  [Left: Section Nav + Resources] | [Center: TipTap Editor] | [Right: AI Copilot Panel]
 *
 * Install required packages first:
 *   npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-placeholder \
 *               @tiptap/extension-character-count @tiptap/extension-typography \
 *               @tiptap/extension-text-align @tiptap/extension-underline \
 *               @tiptap/extension-highlight @tiptap/extension-color \
 *               @tiptap/extension-text-style
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEditor, EditorContent } from '@tiptap/react'
import {StarterKit} from '@tiptap/starter-kit'
import {Placeholder} from '@tiptap/extension-placeholder'
import {CharacterCount} from '@tiptap/extension-character-count'
import {Typography} from '@tiptap/extension-typography'
import {TextAlign} from '@tiptap/extension-text-align'
import {Underline} from '@tiptap/extension-underline'
import {Highlight} from '@tiptap/extension-highlight'
import {TextStyle} from '@tiptap/extension-text-style'
import {
  FileText, Sparkles, BookOpen, Scale, Quote,
  ChevronRight, ChevronDown, Send, Copy, Check,
  Download, Save, RotateCcw, AlertTriangle,
  AlignLeft, AlignCenter, Bold, Italic,
  UnderlineIcon, List, ListOrdered, Heading2,
  Heading3, Wand2, RefreshCw, PanelRight,
  PanelLeft, Hash, Info, X, Plus,
  ExternalLink, Loader2, Shield, BookMarked,
  Cpu,
} from 'lucide-react'
import axiosClient from '../api/axiosClient'
import { useResearch } from '../hooks/useResearch'

// ─── Constants ────────────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: 'title', label: 'Title & Authors', icon: FileText,
    placeholder: 'Enter paper title, authors, affiliation, and contact information...',
    wordTarget: 30,
    hint: 'Full title, all author names, institutional affiliations, and corresponding author email.',
  },
  {
    id: 'abstract', label: 'Abstract', icon: BookMarked,
    placeholder: 'Write a concise abstract (150–250 words) covering: background, objective, methods, results, and conclusion...',
    wordTarget: 250,
    hint: 'IEEE: 150–250 words. Must include: problem statement, methodology, key results, and significance.',
  },
  {
    id: 'intro', label: 'Introduction', icon: Hash,
    placeholder: 'Introduce the research problem, motivation, existing solutions, and your contributions...',
    wordTarget: 800,
    hint: 'Establish context, identify the gap, state objectives and contributions clearly.',
  },
  {
    id: 'literature', label: 'Related Work', icon: BookOpen,
    placeholder: 'Review and critically analyze prior work relevant to your research...',
    wordTarget: 1000,
    hint: 'Group papers thematically. Show how your work differs from and builds upon existing literature.',
  },
  {
    id: 'methodology', label: 'Methodology', icon: Hash,
    placeholder: 'Describe your research design, datasets, tools, algorithms, and experimental setup...',
    wordTarget: 1200,
    hint: 'Must be reproducible. Describe every step: data collection, preprocessing, model/method, evaluation metrics.',
  },
  {
    id: 'results', label: 'Results', icon: Hash,
    placeholder: 'Present your findings with tables, figures, and statistical analysis...',
    wordTarget: 800,
    hint: 'Present results objectively without interpretation. Use tables and figures with proper captions.',
  },
  {
    id: 'discussion', label: 'Discussion', icon: Hash,
    placeholder: 'Interpret results, compare with related work, discuss limitations...',
    wordTarget: 700,
    hint: 'Why do results matter? Compare with baselines. Acknowledge limitations and threats to validity.',
  },
  {
    id: 'conclusion', label: 'Conclusion', icon: Hash,
    placeholder: 'Summarize key contributions, implications, and future research directions...',
    wordTarget: 400,
    hint: 'Summarize (don\'t repeat). Emphasize impact and suggest concrete future work.',
  },
  {
    id: 'references', label: 'References', icon: Quote,
    placeholder: 'Add your references in IEEE format: [1] A. Author, "Title," Journal, vol., no., pp., Year.',
    wordTarget: 0,
    hint: 'IEEE style: [1], [2], ... in order of first citation. Use DOI links where available.',
  },
]

const COPILOT_ACTIONS = [
  { id: 'suggest', label: 'Suggestions', icon: Sparkles, desc: 'Get writing tips for this section' },
  { id: 'expand', label: 'Expand', icon: Wand2, desc: 'Expand and improve your text' },
  { id: 'rephrase', label: 'Rephrase', icon: RefreshCw, desc: 'Rephrase for clarity' },
  { id: 'check_format', label: 'Format Check', icon: FileText, desc: 'Check IEEE formatting compliance' },
  { id: 'legal', label: 'Ethics Check', icon: Shield, desc: 'Check plagiarism & ethics' },
  { id: 'abstract', label: 'Generate Abstract', icon: BookMarked, desc: 'Auto-generate abstract from paper' },
  { id: 'outline', label: 'Generate Outline', icon: List, desc: 'Create full paper outline' },
]

const IEEE_POLICIES_BRIEF = [
  { title: 'Originality', text: 'All content must be original. Plagiarism and self-plagiarism are prohibited.' },
  { title: 'Author Responsibility', text: 'All authors must have made substantial intellectual contributions.' },
  { title: 'Data Integrity', text: 'Fabrication or falsification of data is research misconduct.' },
  { title: 'Conflict of Interest', text: 'Financial or personal conflicts must be disclosed upfront.' },
  { title: 'Format', text: 'IEEE two-column, 10pt Times New Roman. Conference papers: max 8 pages.' },
  { title: 'Citations', text: 'IEEE numeric style [1][2] in order of first appearance in text.' },
  { title: 'Figures', text: 'Min 300 DPI. Caption below figures, above tables.' },
  { title: 'Ethics', text: 'Human/animal studies need ethics committee approval statement.' },
]

// ─── Utilities ────────────────────────────────────────────────────────────────

function wordCount(html) {
  const text = html?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || ''
  return text ? text.split(' ').filter(Boolean).length : 0
}

function downloadAsTxt(sections) {
  const content = SECTIONS.map(s => {
    const html = sections[s.id] || ''
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    return `\n${'='.repeat(60)}\n${s.label.toUpperCase()}\n${'='.repeat(60)}\n\n${text}\n`
  }).join('\n')

  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'research-paper.txt'
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Toolbar ─────────────────────────────────────────────────────────────────

function EditorToolbar({ editor }) {
  if (!editor) return null

  const tools = [
    { icon: Bold, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold'), label: 'Bold' },
    { icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic'), label: 'Italic' },
    { icon: UnderlineIcon, action: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive('underline'), label: 'Underline' },
    null, // divider
    { icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }), label: 'H2' },
    { icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }), label: 'H3' },
    null,
    { icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList'), label: 'Bullet List' },
    { icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList'), label: 'Ordered List' },
    null,
    { icon: AlignLeft, action: () => editor.chain().focus().setTextAlign('left').run(), active: editor.isActive({ textAlign: 'left' }), label: 'Align Left' },
    { icon: AlignCenter, action: () => editor.chain().focus().setTextAlign('center').run(), active: editor.isActive({ textAlign: 'center' }), label: 'Align Center' },
  ]

  return (
    <div className="flex items-center gap-0.5 px-3 py-1.5 border-b border-border bg-surface/50 flex-wrap">
      {tools.map((tool, i) =>
        tool === null ? (
          <div key={i} className="w-px h-5 bg-border mx-1" />
        ) : (
          <button
            key={i}
            onClick={tool.action}
            title={tool.label}
            className={`w-7 h-7 flex items-center justify-center rounded text-xs transition-all
              ${tool.active
                ? 'bg-accent/20 text-accent border border-accent/30'
                : 'text-mist hover:text-text-primary hover:bg-panel'
              }`}
          >
            <tool.icon size={13} />
          </button>
        )
      )}
    </div>
  )
}

// ─── Copilot Response Card ────────────────────────────────────────────────────

function CopilotCard({ response, onInsert, onDismiss }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(response.result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface border border-accent/20 rounded-lg overflow-hidden"
    >
      <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-accent/5">
        <div className="flex items-center gap-2">
          <Cpu size={12} className="text-accent" />
          <span className="text-xs font-mono text-accent uppercase tracking-wider">
            {response.action.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={copy}
            className="w-6 h-6 flex items-center justify-center rounded text-mist hover:text-text-primary transition-colors"
            title="Copy"
          >
            {copied ? <Check size={11} className="text-signal" /> : <Copy size={11} />}
          </button>
          {onInsert && (
            <button
              onClick={() => onInsert(response.result)}
              className="px-2 py-0.5 rounded bg-accent/10 border border-accent/30 text-accent text-[10px] font-mono hover:bg-accent/20 transition-colors"
              title="Insert into editor"
            >
              Insert
            </button>
          )}
          <button
            onClick={onDismiss}
            className="w-6 h-6 flex items-center justify-center rounded text-mist hover:text-ember transition-colors"
          >
            <X size={11} />
          </button>
        </div>
      </div>
      <div className="p-3 max-h-64 overflow-y-auto">
        <p className="text-xs text-text-primary leading-relaxed whitespace-pre-wrap">
          {response.result}
        </p>
      </div>
    </motion.div>
  )
}

// ─── Citation Builder ─────────────────────────────────────────────────────────

function CitationBuilder({ onCite }) {
  const [form, setForm] = useState({ title: '', authors: '', year: '', journal: '', url: '', format: 'ieee' })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const generate = async () => {
    if (!form.title) return
    setLoading(true)
    try {
      const { data } = await axiosClient.post('/api/writing/citation', form)
      setResult(data.citation)
    } catch {
      setResult('Citation generation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2">
        {[
          { key: 'title', placeholder: 'Paper/Book Title *', label: 'Title' },
          { key: 'authors', placeholder: 'A. Author, B. Author', label: 'Authors' },
          { key: 'year', placeholder: '2024', label: 'Year' },
          { key: 'journal', placeholder: 'IEEE Trans. / Conference Name', label: 'Journal/Conference' },
          { key: 'url', placeholder: 'https://doi.org/...', label: 'URL/DOI' },
        ].map(f => (
          <input
            key={f.key}
            value={form[f.key]}
            onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
            placeholder={f.placeholder}
            className="input-field text-xs py-2"
          />
        ))}
        <select
          value={form.format}
          onChange={e => setForm(p => ({ ...p, format: e.target.value }))}
          className="input-field text-xs py-2"
        >
          <option value="ieee">IEEE</option>
          <option value="apa">APA</option>
          <option value="mla">MLA</option>
          <option value="chicago">Chicago</option>
        </select>
      </div>
      <button
        onClick={generate}
        disabled={loading || !form.title}
        className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 size={12} className="animate-spin" /> : <Quote size={12} />}
        Generate Citation
      </button>
      {result && (
        <div className="p-3 bg-surface border border-border rounded text-xs text-text-primary leading-relaxed">
          <p className="font-mono">{result}</p>
          <button
            onClick={() => onCite(result)}
            className="mt-2 flex items-center gap-1 text-accent hover:underline text-[10px]"
          >
            <Plus size={10} /> Insert into References
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function WritingPage() {
  const { currentTopic, results } = useResearch()

  // Section content store: { sectionId: htmlString }
  const STORAGE_KEY = 'writing_paper_v1'
  const [sections, setSections] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : {}
    } catch { return {} }
  })
  const [activeSection, setActiveSection] = useState('abstract')

  // Panel state
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [rightTab, setRightTab] = useState('copilot') // copilot | policies | citation

  // Copilot state
  const [copilotResponses, setCopilotResponses] = useState([])
  const [copilotLoading, setLoadingCopilot] = useState(false)
  const [customInstruction, setCustomInstruction] = useState('')

  // Paper meta
  const [paperTitle, setPaperTitle] = useState('')
  const paperTopic = paperTitle || currentTopic || 'research paper'

  // Save indicator
  const [lastSaved, setLastSaved] = useState(null)
  const saveTimerRef = useRef(null)

  // ── TipTap editor ───────────────────────────────────────────────────────────
  const currentSectionMeta = SECTIONS.find(s => s.id === activeSection)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Highlight,
      Typography,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      CharacterCount,
      Placeholder.configure({
        placeholder: currentSectionMeta?.placeholder || 'Start writing...',
      }),
    ],
    content: sections[activeSection] || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      const updated = { ...sections, [activeSection]: html }
      setSections(updated)

      // Auto-save with debounce
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      saveTimerRef.current = setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
        setLastSaved(new Date())
      }, 1200)

      // Extract title if on title section
      if (activeSection === 'title') {
        const text = editor.getText().split('\n')[0]
        if (text.length > 3 && text.length < 200) setPaperTitle(text)
      }
    },
    editorProps: {
      attributes: {
        class: 'outline-none prose prose-invert max-w-none min-h-[400px] px-8 py-6 text-sm leading-relaxed',
      },
    },
  })

  // Switch section — save current and load new
  const switchSection = useCallback((sectionId) => {
    if (editor) {
      const html = editor.getHTML()
      setSections(prev => ({ ...prev, [activeSection]: html }))
    }
    setActiveSection(sectionId)
    setCopilotResponses([])
  }, [editor, activeSection])

  // Load section content when switching
  useEffect(() => {
    if (editor && sections[activeSection] !== undefined) {
      const current = editor.getHTML()
      if (current !== sections[activeSection]) {
        editor.commands.setContent(sections[activeSection] || '')
      }
    }
  }, [activeSection]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Copilot ─────────────────────────────────────────────────────────────────

  const callCopilot = useCallback(async (action) => {
    setLoadingCopilot(true)
    setRightOpen(true)
    setRightTab('copilot')
    const content = editor?.getText() || ''
    try {
      const { data } = await axiosClient.post('/api/writing/assist', {
        action,
        section: activeSection,
        content,
        context: paperTopic,
        instruction: action === 'outline' ? customInstruction : '',
      })
      setCopilotResponses(prev => [data, ...prev.slice(0, 4)])
    } catch {
      setCopilotResponses(prev => [{
        action,
        result: 'AI assistant encountered an error. Please try again.',
        section: activeSection,
      }, ...prev.slice(0, 4)])
    } finally {
      setLoadingCopilot(false)
    }
  }, [editor, activeSection, paperTopic, customInstruction])

  const insertIntoEditor = useCallback((text) => {
    if (!editor) return
    editor.chain().focus().insertContent(text).run()
  }, [editor])

  const handleCiteInsert = useCallback((citation) => {
    setActiveSection('references')
    setTimeout(() => {
      editor?.chain().focus().insertContent('\n' + citation + '\n').run()
    }, 100)
  }, [editor])

  // ── Derived stats ────────────────────────────────────────────────────────────
  const totalWords = Object.values(sections).reduce((sum, html) => sum + wordCount(html), 0)
  const currentWords = wordCount(sections[activeSection] || '')
  const sectionTarget = currentSectionMeta?.wordTarget || 0

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-void overflow-hidden">

      {/* ── LEFT PANEL: Section Navigator ─────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {leftOpen && (
          <motion.aside
            key="left-panel"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="shrink-0 border-r border-border bg-surface flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-4 border-b border-border">
              <p className="text-xs font-mono text-mist uppercase tracking-wider mb-1">Research Paper</p>
              <p className="text-sm font-display font-semibold text-text-primary truncate">
                {paperTitle || 'Untitled Paper'}
              </p>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="flex-1 h-1 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-500"
                    style={{ width: `${Math.min(100, (totalWords / 5000) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-mist">{totalWords}w</span>
              </div>
            </div>

            {/* Section list */}
            <nav className="flex-1 overflow-y-auto py-2">
              {SECTIONS.map((section) => {
                const sWords = wordCount(sections[section.id] || '')
                const isActive = activeSection === section.id
                const hasContent = sWords > 0
                return (
                  <button
                    key={section.id}
                    onClick={() => switchSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all relative group
                      ${isActive
                        ? 'bg-accent/10 border-r-2 border-accent text-accent'
                        : 'text-mist hover:text-text-primary hover:bg-panel'
                      }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="section-indicator"
                        className="absolute left-0 top-0 bottom-0 w-0.5 bg-accent"
                      />
                    )}
                    <section.icon size={13} className={isActive ? 'text-accent' : 'text-mist/60'} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-display font-semibold leading-none truncate">
                        {section.label}
                      </p>
                      {section.wordTarget > 0 && (
                        <p className="text-[10px] font-mono text-mist/50 mt-0.5">
                          {sWords} / {section.wordTarget}w
                        </p>
                      )}
                    </div>
                    {hasContent && (
                      <div className="w-1.5 h-1.5 rounded-full bg-signal shrink-0" />
                    )}
                  </button>
                )
              })}
            </nav>

            {/* Actions */}
            <div className="px-3 py-3 border-t border-border space-y-1.5">
              <button
                onClick={() => downloadAsTxt(sections)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded text-mist hover:text-text-primary hover:bg-panel text-xs transition-all"
              >
                <Download size={12} />
                Export as TXT
              </button>
              {lastSaved && (
                <p className="text-[10px] font-mono text-mist/50 text-center">
                  Saved {lastSaved.toLocaleTimeString()}
                </p>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── CENTER: Editor ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Editor toolbar */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-surface/80 backdrop-blur shrink-0">
          {/* Panel toggles */}
          <button
            onClick={() => setLeftOpen(v => !v)}
            className={`w-7 h-7 flex items-center justify-center rounded transition-colors
              ${leftOpen ? 'text-accent bg-accent/10' : 'text-mist hover:text-text-primary hover:bg-panel'}`}
            title="Toggle section panel"
          >
            <PanelLeft size={14} />
          </button>

          <div className="w-px h-5 bg-border" />

          {/* Section breadcrumb */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-mist">Paper</span>
            <ChevronRight size={11} className="text-mist/40" />
            <span className="text-xs font-display font-semibold text-text-primary">
              {currentSectionMeta?.label}
            </span>
          </div>

          {/* Format tools */}
          <div className="flex-1" />
          <EditorToolbar editor={editor} />
          <div className="flex-1" />

          {/* Word count */}
          <div className="flex items-center gap-2 text-xs font-mono text-mist shrink-0">
            {sectionTarget > 0 && (
              <span className={currentWords > sectionTarget * 0.8 ? 'text-signal' : 'text-mist'}>
                {currentWords}/{sectionTarget}w
              </span>
            )}
          </div>

          <div className="w-px h-5 bg-border" />

          <button
            onClick={() => setRightOpen(v => !v)}
            className={`w-7 h-7 flex items-center justify-center rounded transition-colors
              ${rightOpen ? 'text-accent bg-accent/10' : 'text-mist hover:text-text-primary hover:bg-panel'}`}
            title="Toggle AI copilot"
          >
            <PanelRight size={14} />
          </button>
        </div>

        {/* Section hint banner */}
        {currentSectionMeta?.hint && (
          <div className="flex items-start gap-2 px-5 py-2 bg-accent/3 border-b border-accent/10 shrink-0">
            <Info size={12} className="text-accent shrink-0 mt-0.5" />
            <p className="text-[11px] text-mist leading-relaxed">{currentSectionMeta.hint}</p>
          </div>
        )}

        {/* TipTap Editor */}
        <div
          className="flex-1 overflow-y-auto bg-void"
          style={{ fontFamily: '"Times New Roman", Times, serif' }}
        >
          {/* IEEE-style paper layout */}
          <div className="max-w-[720px] mx-auto my-6 bg-[#0d1117] border border-border rounded-lg shadow-2xl overflow-hidden">
            {/* Paper header strip */}
            <div className="flex items-center justify-between px-4 py-1.5 bg-surface/50 border-b border-border">
              <span className="text-[10px] font-mono text-mist/50 uppercase tracking-widest">
                IEEE Format — {currentSectionMeta?.label}
              </span>
              <span className="text-[10px] font-mono text-mist/40">{currentWords} words</span>
            </div>

            <EditorContent editor={editor} />
          </div>

          {/* Bottom quick-action bar */}
          <div className="max-w-[720px] mx-auto mb-8 px-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {COPILOT_ACTIONS.slice(0, 4).map(action => (
                <button
                  key={action.id}
                  onClick={() => callCopilot(action.id)}
                  disabled={copilotLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-panel border border-border rounded-full text-xs text-mist hover:border-accent/40 hover:text-accent transition-all"
                >
                  <action.icon size={11} />
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL: AI Copilot ─────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {rightOpen && (
          <motion.aside
            key="right-panel"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="shrink-0 border-l border-border bg-surface flex flex-col overflow-hidden"
          >
            {/* Tab bar */}
            <div className="flex border-b border-border shrink-0">
              {[
                { id: 'copilot', label: 'Copilot', icon: Sparkles },
                { id: 'policies', label: 'Policies', icon: Scale },
                { id: 'citation', label: 'Citation', icon: Quote },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setRightTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-display font-semibold transition-all
                    ${rightTab === tab.id
                      ? 'text-accent border-b-2 border-accent bg-accent/5'
                      : 'text-mist hover:text-text-primary'
                    }`}
                >
                  <tab.icon size={12} />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── COPILOT TAB ────────────────────────────────────────────── */}
            {rightTab === 'copilot' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Action buttons */}
                <div className="px-3 pt-3 pb-2 space-y-1.5 border-b border-border shrink-0">
                  <p className="text-[10px] font-mono text-mist uppercase tracking-widest px-1 mb-2">
                    Quick Actions — {currentSectionMeta?.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {COPILOT_ACTIONS.map(action => (
                      <button
                        key={action.id}
                        onClick={() => callCopilot(action.id)}
                        disabled={copilotLoading}
                        title={action.desc}
                        className="flex items-center gap-2 px-2.5 py-2 bg-panel border border-border rounded-lg text-xs text-mist hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-all disabled:opacity-50 text-left"
                      >
                        <action.icon size={12} className="shrink-0" />
                        <span className="truncate">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom instruction */}
                <div className="px-3 py-2 border-b border-border shrink-0">
                  <div className="flex gap-2">
                    <textarea
                      value={customInstruction}
                      onChange={e => setCustomInstruction(e.target.value)}
                      placeholder="Custom instruction (e.g. 'Make it more concise')..."
                      rows={2}
                      className="flex-1 input-field text-xs py-2 resize-none"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault()
                          if (customInstruction.trim()) {
                            callCopilot('custom')
                            setCustomInstruction('')
                          }
                        }
                      }}
                    />
                    <button
                      onClick={() => {
                        if (customInstruction.trim()) {
                          callCopilot('custom')
                          setCustomInstruction('')
                        }
                      }}
                      disabled={copilotLoading || !customInstruction.trim()}
                      className={`w-9 h-9 self-end rounded flex items-center justify-center transition-all shrink-0
                        ${customInstruction.trim() && !copilotLoading
                          ? 'bg-accent text-void shadow-[0_0_10px_rgba(0,212,255,0.3)] hover:bg-white'
                          : 'bg-panel border border-border text-mist cursor-not-allowed'
                        }`}
                    >
                      {copilotLoading ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    </button>
                  </div>
                </div>

                {/* Responses */}
                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
                  {copilotLoading && (
                    <div className="flex items-center gap-3 px-3 py-4 bg-panel border border-border rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                        <Cpu size={11} className="text-gold" />
                      </div>
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-accent/50"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-mist font-mono">Analyzing...</span>
                    </div>
                  )}

                  <AnimatePresence>
                    {copilotResponses.map((resp, i) => (
                      <CopilotCard
                        key={i}
                        response={resp}
                        onInsert={['expand', 'rephrase', 'abstract', 'outline'].includes(resp.action)
                          ? insertIntoEditor
                          : null
                        }
                        onDismiss={() => setCopilotResponses(prev => prev.filter((_, j) => j !== i))}
                      />
                    ))}
                  </AnimatePresence>

                  {copilotResponses.length === 0 && !copilotLoading && (
                    <div className="flex flex-col items-center justify-center h-32 gap-2 text-center">
                      <Sparkles size={20} className="text-mist/30" />
                      <p className="text-xs text-mist/50">
                        Click an action above or type a custom instruction
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── POLICIES TAB ──────────────────────────────────────────── */}
            {rightTab === 'policies' && (
              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Scale size={14} className="text-gold" />
                  <div>
                    <p className="text-sm font-display font-semibold text-text-primary">IEEE Policies</p>
                    <p className="text-[10px] text-mist font-mono">Research ethics & format requirements</p>
                  </div>
                </div>

                {IEEE_POLICIES_BRIEF.map((policy, i) => (
                  <div
                    key={i}
                    className="p-3 bg-panel border border-border rounded-lg space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                      <p className="text-xs font-display font-semibold text-text-primary">
                        {policy.title}
                      </p>
                    </div>
                    <p className="text-xs text-mist leading-relaxed pl-3.5">
                      {policy.text}
                    </p>
                  </div>
                ))}

                <div className="p-3 bg-ember/5 border border-ember/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={12} className="text-ember" />
                    <p className="text-xs font-semibold text-ember">Plagiarism Warning</p>
                  </div>
                  <p className="text-xs text-mist leading-relaxed">
                    IEEE uses iThenticate for plagiarism detection. Papers with &gt;20% similarity
                    to existing work are typically rejected. Always cite your sources properly.
                  </p>
                </div>

                <a
                  href="https://journals.ieeeauthorcenter.ieee.org/become-an-ieee-journal-author/publishing-ethics/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs text-accent hover:underline"
                >
                  <ExternalLink size={11} />
                  IEEE Author Ethics Guidelines
                </a>
              </div>
            )}

            {/* ── CITATION TAB ──────────────────────────────────────────── */}
            {rightTab === 'citation' && (
              <div className="flex-1 overflow-y-auto px-3 py-4">
                <div className="flex items-center gap-2 mb-4">
                  <Quote size={14} className="text-gold" />
                  <div>
                    <p className="text-sm font-display font-semibold text-text-primary">Citation Builder</p>
                    <p className="text-[10px] text-mist font-mono">IEEE, APA, MLA, Chicago</p>
                  </div>
                </div>
                <CitationBuilder onCite={handleCiteInsert} />

                {/* Research context papers */}
                {results?.papers?.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-border">
                    <p className="text-xs font-mono text-mist uppercase tracking-wider mb-3">
                      From Your Research ({results.papers.length} papers)
                    </p>
                    <div className="space-y-2">
                      {results.papers.slice(0, 6).map((paper, i) => (
                        <div key={i} className="p-2 bg-panel border border-border rounded text-xs">
                          <p className="text-text-primary font-display truncate">{paper.title}</p>
                          {paper.source && (
                            <a
                              href={paper.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent/70 hover:text-accent text-[10px] font-mono truncate flex items-center gap-1 mt-0.5"
                            >
                              <ExternalLink size={9} />
                              {paper.source.substring(0, 45)}...
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  )
}