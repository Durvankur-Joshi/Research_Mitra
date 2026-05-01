import { ExternalLink } from 'lucide-react'
import { domainFromUrl } from '../../utils/formatters'

export default function SourceCard({ url, index }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-border rounded hover:border-accent/40 hover:text-accent transition-all text-xs font-mono text-mist group"
    >
      <span className="text-accent/50 group-hover:text-accent">[{index + 1}]</span>
      <span className="truncate max-w-[120px]">{domainFromUrl(url)}</span>
      <ExternalLink size={10} />
    </a>
  )
}