import { clusterColor } from '../../utils/helpers'

export default function ClusterLegend({ clusters = [] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {clusters.map((c, i) => (
        <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 bg-panel border border-border rounded text-xs font-mono">
          <span className="w-2 h-2 rounded-full" style={{ background: clusterColor(i) }} />
          <span className="text-mist truncate max-w-[100px]">{c.label || `Cluster ${i + 1}`}</span>
        </div>
      ))}
    </div>
  )
}