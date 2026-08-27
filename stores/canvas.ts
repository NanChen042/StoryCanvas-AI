import { defineStore } from 'pinia'
import type { Edge, Node } from '@vue-flow/core'
import type { ApiSuccess, CanvasNodeData, Project } from '~/types'

function makeEdge(id: string, source: string, target: string, sourceHandle?: string | null, targetHandle?: string | null): Edge {
  return {
    id,
    source,
    target,
    sourceHandle: sourceHandle || undefined,
    targetHandle: targetHandle || undefined,
    type: 'default',
    animated: true,
    style: { stroke: '#475569', strokeWidth: 2.5 }
  } as Edge
}

export const useCanvasStore = defineStore('canvas', () => {
  const nodes = ref<Node[]>([])
  const edges = ref<Edge[]>([])
  const selectedNodeIds = ref<string[]>([])

  function hydrate(project: Project) {
    nodes.value = project.nodes.map(node => ({
      id: node.id,
      type: node.entityType,
      position: { x: node.x, y: node.y },
      data: { shotId: node.shotId, entityId: node.entityId }
    })) as unknown as Node[]

    const mappedEdges: Edge[] = project.edges?.map(edge => makeEdge(edge.id, edge.source, edge.target, edge.sourceHandle, edge.targetHandle)) || []

    // Self-healing: if edges are missing but nodes exist, automatically reconstruct the flow edges
    if (mappedEdges.length === 0 && project.nodes?.length > 1) {
      const storyNode = project.nodes.find(n => n.entityType === 'story')
      const charNodes = project.nodes.filter(n => n.entityType === 'character')
      const shotNodes = project.nodes
        .filter(n => n.entityType === 'shot')
        .sort((a, b) => {
          const shotA = project.shots.find(s => s.id === a.shotId)
          const shotB = project.shots.find(s => s.id === b.shotId)
          return (shotA?.order ?? 0) - (shotB?.order ?? 0)
        })
      const finalNode = project.nodes.find(n => n.entityType === 'final')

      if (shotNodes.length > 0) {
        if (storyNode) {
          mappedEdges.push(makeEdge(`edge-${storyNode.id}-${shotNodes[0].id}`, storyNode.id, shotNodes[0].id))
        }
        for (const cNode of charNodes) {
          mappedEdges.push(makeEdge(`edge-${cNode.id}-${shotNodes[0].id}`, cNode.id, shotNodes[0].id))
        }
        for (let i = 0; i < shotNodes.length - 1; i++) {
          mappedEdges.push(makeEdge(`edge-${shotNodes[i].id}-${shotNodes[i + 1].id}`, shotNodes[i].id, shotNodes[i + 1].id))
        }
        if (finalNode) {
          mappedEdges.push(makeEdge(`edge-${shotNodes[shotNodes.length - 1].id}-${finalNode.id}`, shotNodes[shotNodes.length - 1].id, finalNode.id))
        }

        if (mappedEdges.length > 0) {
          void $fetch(`/api/projects/${project.id}/edges`, {
            method: 'PATCH',
            body: { edges: mappedEdges.map(e => ({ source: e.source, target: e.target })) }
          }).catch(() => {})
        }
      }
    }

    edges.value = mappedEdges
  }

  async function savePositions(projectId: string) {
    const payload = (toRaw(nodes.value) as unknown as Array<{ id: string; position: { x: number; y: number } }>).map(node => ({ id: node.id, x: node.position.x, y: node.position.y }))
    await $fetch(`/api/projects/${projectId}/nodes`, { method: 'PATCH', body: { nodes: payload } })
  }

  function addConnection(source: string, target: string, sourceHandle?: string | null, targetHandle?: string | null) {
    const edge = makeEdge(`edge-${source}-${target}-${Date.now()}`, source, target, sourceHandle, targetHandle)
    const current = toRaw(edges.value) as unknown as Edge[]
    // Avoid duplicate edge
    const exists = current.some(e => e.source === source && e.target === target)
    if (!exists) {
      edges.value = [...current, edge]
    }
  }

  async function saveEdges(projectId: string) {
    await $fetch(`/api/projects/${projectId}/edges`, {
      method: 'PATCH',
      body: {
        edges: toRaw(edges.value).map(edge => ({
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle || null,
          targetHandle: edge.targetHandle || null
        }))
      }
    })
  }

  function autoLayout() {
    const canvasNodes = nodes.value
    const charNodes = canvasNodes.filter(node => node.type === 'character')
    const storyNode = canvasNodes.find(node => node.type === 'story')
    const shotNodes = canvasNodes.filter(node => node.type === 'shot')
    const finalNode = canvasNodes.find(node => node.type === 'final')

    charNodes.forEach((node, index) => {
      node.position = { x: -220, y: 140 + index * 250 }
    })
    if (storyNode) {
      storyNode.position = { x: 120, y: -150 }
    }
    shotNodes.forEach((node, index) => {
      node.position = { x: 120 + (index % 3) * 300, y: 110 + Math.floor(index / 3) * 275 }
    })
    if (finalNode) {
      const maxCol = Math.min(shotNodes.length, 3)
      const colX = 120 + maxCol * 300
      finalNode.position = { x: Math.max(colX, 1050), y: 250 }
    }

    // Connect edges if missing
    if (edges.value.length === 0 && shotNodes.length > 0) {
      const newEdges: Edge[] = []
      if (storyNode) {
        newEdges.push(makeEdge(`edge-${storyNode.id}-${shotNodes[0].id}`, storyNode.id, shotNodes[0].id))
      }
      for (const cNode of charNodes) {
        newEdges.push(makeEdge(`edge-${cNode.id}-${shotNodes[0].id}`, cNode.id, shotNodes[0].id))
      }
      for (let i = 0; i < shotNodes.length - 1; i++) {
        newEdges.push(makeEdge(`edge-${shotNodes[i].id}-${shotNodes[i + 1].id}`, shotNodes[i].id, shotNodes[i + 1].id))
      }
      if (finalNode) {
        newEdges.push(makeEdge(`edge-${shotNodes[shotNodes.length - 1].id}-${finalNode.id}`, shotNodes[shotNodes.length - 1].id, finalNode.id))
      }
      edges.value = newEdges
    }
  }

  function select(ids: string[]) { selectedNodeIds.value = ids }
  return { nodes, edges, selectedNodeIds, hydrate, savePositions, saveEdges, addConnection, autoLayout, select }
})
