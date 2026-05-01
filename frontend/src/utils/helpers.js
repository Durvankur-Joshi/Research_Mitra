import { CLUSTER_COLORS } from './constants'

export const clusterColor = (index) =>
  CLUSTER_COLORS[index % CLUSTER_COLORS.length]

export const buildGraphData = (clusters = []) => {
  const nodes = []
  const links = []

  clusters.forEach((cluster, ci) => {
    const clusterId = `cluster-${ci}`
    nodes.push({
      id: clusterId,
      label: cluster.label || `Cluster ${ci + 1}`,
      type: 'cluster',
      color: clusterColor(ci),
      size: 12 + (cluster.papers?.length || 0) * 2,
      status: cluster.status,
    })

    ;(cluster.papers || []).forEach((paper, pi) => {
      const nodeId = `paper-${ci}-${pi}`
      nodes.push({
        id: nodeId,
        label: paper.title || 'Untitled',
        type: 'paper',
        color: clusterColor(ci) + '99',
        size: 6,
        source: paper.source,
        clusterId,
      })
      links.push({ source: clusterId, target: nodeId })
    })
  })

  return { nodes, links }
}

export const sleep = (ms) => new Promise(r => setTimeout(r, ms))