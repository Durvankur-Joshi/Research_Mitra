import { useRef, useState, useCallback, useEffect } from 'react'
import ForceGraph2D from 'react-force-graph-2d'
import { motion } from 'framer-motion'
import { ZoomIn, ZoomOut, Maximize2, RefreshCw, Network } from 'lucide-react'
import ClusterLegend from './ClusterLegend'
import GraphNodeModal from './GraphNodeModal'

/**
 * KnowledgeGraph
 *
 * Props:
 *   graphData  — { nodes: [], links: [] }  (from buildGraphData in helpers.js)
 *   clusters   — raw clusters array (for ClusterLegend)
 *   className  — extra wrapper classes (optional)
 */
export default function KnowledgeGraph({ graphData, clusters = [], className = '' }) {
  const fgRef = useRef(null)
  const containerRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width: 600, height: 480 })
  const [selectedNode, setSelectedNode] = useState(null)
  const [hoverNode, setHoverNode] = useState(null)

  /* ── Responsive sizing ─────────────────────────────────────────────── */
  useEffect(() => {
    const observe = () => {
      if (!containerRef.current) return
      const { width, height } = containerRef.current.getBoundingClientRect()
      setDimensions({ width: Math.max(width, 300), height: Math.max(height, 320) })
    }
    observe()
    const ro = new ResizeObserver(observe)
    if (containerRef.current) ro.observe(containerRef.current)
    return () => ro.disconnect()
  }, [])

  /* ── Controls ──────────────────────────────────────────────────────── */
  const handleZoomIn = () => fgRef.current?.zoom(fgRef.current.zoom() * 1.4, 300)
  const handleZoomOut = () => fgRef.current?.zoom(fgRef.current.zoom() / 1.4, 300)
  const handleFit = () => fgRef.current?.zoomToFit(400, 40)
  const handleReheat = () => fgRef.current?.d3ReheatSimulation()

  /* ── Node painting ─────────────────────────────────────────────────── */
  const paintNode = useCallback((node, ctx, globalScale) => {
    const isCluster = node.type === 'cluster'
    const isHovered = hoverNode?.id === node.id
    const isSelected = selectedNode?.id === node.id
    const r = node.size ?? (isCluster ? 12 : 6)
    const { x, y, color = '#00d4ff' } = node

    ctx.save()

    // Glow for hovered / selected
    if (isHovered || isSelected) {
      ctx.shadowColor = color
      ctx.shadowBlur = isCluster ? 18 : 10
    }

    // Outer ring for clusters
    if (isCluster) {
      ctx.beginPath()
      ctx.arc(x, y, r + 3, 0, 2 * Math.PI)
      ctx.strokeStyle = color + '55'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    // Main circle
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fillStyle = isCluster ? color + 'cc' : color
    ctx.fill()

    // Border
    ctx.strokeStyle = isSelected ? '#ffffff' : color
    ctx.lineWidth = isCluster ? 1.5 : 0.8
    ctx.stroke()

    ctx.restore()

    // Label (only when zoom is reasonable or node is prominent)
    if (isCluster || isHovered || globalScale > 1.8) {
      const label = node.label ?? ''
      const fontSize = isCluster ? 5 / globalScale : 4 / globalScale
      ctx.font = `${fontSize}px JetBrains Mono, monospace`
      ctx.fillStyle = isCluster ? '#f3f4f6' : color + 'cc'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const labelY = y + r + fontSize + 1.5
      ctx.fillText(label.length > 20 ? label.slice(0, 18) + '…' : label, x, labelY)
    }
  }, [hoverNode, selectedNode])

  /* ── Link styling ──────────────────────────────────────────────────── */
  const linkColor = useCallback((link) => {
    const isActive =
      hoverNode &&
      (link.source?.id === hoverNode.id || link.target?.id === hoverNode.id)
    return isActive ? 'rgba(0,212,255,0.5)' : 'rgba(30,45,61,0.7)'
  }, [hoverNode])

  const linkWidth = useCallback((link) => {
    const isActive =
      hoverNode &&
      (link.source?.id === hoverNode.id || link.target?.id === hoverNode.id)
    return isActive ? 1.5 : 0.6
  }, [hoverNode])

  /* ── Empty state ───────────────────────────────────────────────────── */
  if (!graphData?.nodes?.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex flex-col items-center justify-center gap-4 py-20 ${className}`}
      >
        <div className="w-14 h-14 rounded-xl bg-panel border border-border flex items-center justify-center opacity-50">
          <Network size={24} className="text-mist" />
        </div>
        <div className="text-center">
          <h3 className="font-display font-600 text-text-primary">No Graph Data</h3>
          <p className="text-sm text-mist mt-1 max-w-xs">
            Analyse a research topic to generate the knowledge graph.
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex flex-col gap-4 ${className}`}
    >
      {/* Legend */}
      {clusters.length > 0 && (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <ClusterLegend clusters={clusters} />

          {/* Controls */}
          <div className="flex items-center gap-1">
            {[
              { icon: ZoomIn,    label: 'Zoom in',  onClick: handleZoomIn },
              { icon: ZoomOut,   label: 'Zoom out', onClick: handleZoomOut },
              { icon: Maximize2, label: 'Fit',      onClick: handleFit },
              { icon: RefreshCw, label: 'Reheat',   onClick: handleReheat },
            ].map(({ icon: Icon, label, onClick }) => (
              <button
                key={label}
                title={label}
                onClick={onClick}
                className="w-8 h-8 rounded flex items-center justify-center bg-panel border border-border text-mist
                           hover:border-accent/40 hover:text-accent transition-all duration-200"
              >
                <Icon size={13} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Graph canvas */}
      <div
        ref={containerRef}
        className="relative w-full rounded-xl overflow-hidden border border-border bg-void"
        style={{ height: 480 }}
      >
        <ForceGraph2D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          /* Node rendering */
          nodeCanvasObject={paintNode}
          nodeCanvasObjectMode={() => 'replace'}
          nodeVal={node => node.size ?? 6}
          /* Link rendering */
          linkColor={linkColor}
          linkWidth={linkWidth}
          linkDirectionalParticles={2}
          linkDirectionalParticleWidth={link => {
            const active =
              hoverNode &&
              (link.source?.id === hoverNode.id || link.target?.id === hoverNode.id)
            return active ? 1.5 : 0
          }}
          linkDirectionalParticleColor={() => 'rgba(0,212,255,0.6)'}
          /* Force config */
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          cooldownTicks={120}
          onEngineStop={handleFit}
          /* Interaction */
          onNodeClick={node => setSelectedNode(prev => prev?.id === node.id ? null : node)}
          onNodeHover={setHoverNode}
          onBackgroundClick={() => setSelectedNode(null)}
          /* Misc */
          backgroundColor="transparent"
        />

        {/* Node detail modal */}
        {selectedNode && (
          <GraphNodeModal
            node={selectedNode}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {/* Hover tooltip for paper nodes */}
        {hoverNode && hoverNode.type === 'paper' && !selectedNode && (
          <div className="absolute top-3 left-3 pointer-events-none z-20
                          px-3 py-2 bg-panel/90 border border-border rounded text-xs font-mono text-mist
                          backdrop-blur max-w-[240px]">
            <p className="text-text-primary font-display font-600 line-clamp-2">
              {hoverNode.label}
            </p>
            {hoverNode.source && (
              <p className="text-accent/70 truncate mt-0.5">{hoverNode.source}</p>
            )}
          </div>
        )}

        {/* Stats badge */}
        <div className="absolute bottom-3 right-3 flex items-center gap-2 pointer-events-none">
          <span className="px-2 py-1 bg-panel/80 border border-border rounded text-xs font-mono text-mist backdrop-blur">
            {graphData.nodes.length} nodes · {graphData.links.length} edges
          </span>
        </div>
      </div>
    </motion.div>
  )
}