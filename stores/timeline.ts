import { defineStore } from 'pinia'
import type { Project, Shot, TimelineItem } from '~/types'

export const useTimelineStore = defineStore('timeline', () => {
  const items = ref<TimelineItem[]>([])
  const isSubtitleEnabled = ref(true)
  const isVoiceEnabled = ref(false)
  const music = ref('无背景音乐')
  const transition = ref('fade')
  const currentTime = ref(0)
  const isPlaying = ref(false)

  function hydrate(project: Project) { items.value = [...project.timeline].sort((a, b) => a.order - b.order) }
  async function add(projectId: string, shot: Shot) {
    if (items.value.some(item => item.shotId === shot.id)) return
    const response = await $fetch<{ success: true; data: TimelineItem }>(`/api/projects/${projectId}/timeline`, { method: 'POST', body: { shotId: shot.id } })
    items.value.push(response.data)
  }
  async function remove(projectId: string, itemId: string) {
    await $fetch(`/api/projects/${projectId}/timeline/${itemId}`, { method: 'DELETE' })
    items.value = items.value.filter(item => item.id !== itemId).map((item, order) => ({ ...item, order }))
  }
  async function reorder(projectId: string, orderedIds: string[]) {
    const byId = new Map(items.value.map(item => [item.id, item]))
    items.value = orderedIds.map((id, order) => ({ ...byId.get(id)!, order }))
    await $fetch(`/api/projects/${projectId}/timeline`, { method: 'PATCH', body: { orderedIds } })
  }
  async function setDuration(projectId: string, itemId: string, duration: number) {
    const item = items.value.find(value => value.id === itemId); if (item) item.duration = duration
    await $fetch(`/api/projects/${projectId}/timeline/${itemId}`, { method: 'PATCH', body: { duration } })
  }
  return { items, isSubtitleEnabled, isVoiceEnabled, music, transition, currentTime, isPlaying, hydrate, add, remove, reorder, setDuration }
})
