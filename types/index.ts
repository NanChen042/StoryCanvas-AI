export type AspectRatio = '9:16' | '16:9' | '1:1'
export type MotionType = 'none' | 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right'
export type ShotStatus = 'draft' | 'generating' | 'completed' | 'failed'
export type ProjectStatus = 'draft' | 'generating' | 'editing' | 'exporting' | 'completed' | 'failed'

export interface Character {
  id: string; projectId: string; name: string; description: string; appearance: string
  referenceImage?: string | null; isLocked: boolean
}
export interface Shot {
  id: string; projectId: string; title: string; description: string; dialogue?: string | null
  subtitle?: string | null; scene?: string | null; shotType: 'wide' | 'medium' | 'close-up'
  imageUrl?: string | null; videoUrl?: string | null; voiceUrl?: string | null; duration: number; motion: MotionType; status: ShotStatus; order: number
}
export interface CanvasNodeData {
  id: string; projectId: string; entityId: string; entityType: 'character' | 'story' | 'shot' | 'group' | 'final'
  x: number; y: number; shotId?: string | null
}
export interface TimelineItem {
  id: string; projectId: string; shotId: string; order: number; duration: number
}
export interface CanvasEdge {
  id: string; projectId: string; source: string; target: string; sourceHandle?: string | null; targetHandle?: string | null
}
export interface Project {
  id: string; title: string; story: string; style: string; aspectRatio: AspectRatio; status: ProjectStatus
  characters: Character[]; shots: Shot[]; nodes: CanvasNodeData[]; edges: CanvasEdge[]; timeline: TimelineItem[]
  createdAt: string; updatedAt: string; musicUrl?: string | null
}
export interface ExportJob {
  id: string; projectId: string; status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number; stage: string; outputUrl?: string | null; error?: string | null
}
export type ApiSuccess<T> = { success: true; data: T }
