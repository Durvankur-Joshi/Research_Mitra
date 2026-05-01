import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts'
import { clusterColor } from '../../utils/helpers'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-panel border border-border rounded px-3 py-2 text-xs font-mono">
      <p className="text-text-primary">{payload[0]?.payload?.name}</p>
      <p className="text-accent">{payload[0]?.value} papers</p>
      <p className="text-mist capitalize">{payload[0]?.payload?.status}</p>
    </div>
  )
}

export default function TrendChart({ clusters = [] }) {
  const data = clusters.map((c, i) => ({
    name: c.label ? c.label.slice(0, 18) + (c.label.length > 18 ? '…' : '') : `C${i + 1}`,
    papers: c.papers?.length || 0,
    status: c.status || 'mature',
    color: clusterColor(i),
  }))

  if (!data.length) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="card"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-display font-600 text-text-primary text-sm">Cluster Distribution</h3>
          <p className="text-xs text-mist mt-0.5">Papers per research cluster</p>
        </div>
        <span className="tag tag-mature">{data.length} clusters</span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barSize={24} margin={{ top: 4, right: 4, bottom: 4, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,61,0.6)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8899aa', fontFamily: 'JetBrains Mono' }}
            axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#8899aa', fontFamily: 'JetBrains Mono' }}
            axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,212,255,0.04)' }} />
          <Bar dataKey="papers" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} opacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}