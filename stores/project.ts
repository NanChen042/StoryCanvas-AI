import { defineStore } from 'pinia'
import type { ApiSuccess, AspectRatio, Character, Project, Shot } from '~/types'

function messageFrom(error: unknown, fallback: string) {
  const value = error as { data?: { data?: { error?: { message?: string } }; error?: { message?: string } } }
  return value?.data?.data?.error?.message || value?.data?.error?.message || fallback
}

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([])
  const currentProject = ref<Project | null>(null)
  const isLoading = ref(false)
  const saveState = ref<'unsaved' | 'saving' | 'saved' | 'failed'>('saved')
  const errorMessage = ref('')
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  async function loadProjects() {
    isLoading.value = true
    try {
      const response = await $fetch<ApiSuccess<Project[]>>('/api/projects')
      projects.value = response.data
    } finally { isLoading.value = false }
  }
  async function loadProject(id: string) {
    isLoading.value = true; errorMessage.value = ''
    try {
      const response = await $fetch<ApiSuccess<Project>>(`/api/projects/${id}`)
      currentProject.value = response.data
      return response.data
    } catch (error) {
      errorMessage.value = messageFrom(error, '项目加载失败。')
      return null
    } finally { isLoading.value = false }
  }
  async function createProject(input: { title: string; story: string; style: string; aspectRatio: AspectRatio; referenceFile?: File }) {
    const { referenceFile: _referenceFile, ...projectInput } = input
    const response = await $fetch<ApiSuccess<Project>>('/api/projects', { method: 'POST', body: projectInput })
    projects.value.unshift(response.data)
    currentProject.value = response.data
    return response.data
  }
  async function deleteProject(id: string) {
    await $fetch<ApiSuccess<{ id: string }>>(`/api/projects/${id}`, { method: 'DELETE' })
    projects.value = projects.value.filter(project => project.id !== id)
  }
  async function generateStoryboard(id: string) {
    isLoading.value = true; errorMessage.value = ''
    try {
      const response = await $fetch<ApiSuccess<Project>>(`/api/projects/${id}/generate`, { method: 'POST' })
      currentProject.value = response.data
      return true
    } catch (error) {
      errorMessage.value = messageFrom(error, '故事拆解失败。')
      await loadProject(id)
      return false
    } finally { isLoading.value = false }
  }
  async function uploadReference(id: string, file: File) {
    const data = new FormData(); data.append('file', file)
    await $fetch(`/api/projects/${id}/characters/upload`, { method: 'POST', body: data })
    await loadProject(id)
  }
  async function generateShot(id: string, shotId: string) {
    const shot = currentProject.value?.shots.find(item => item.id === shotId)
    if (shot) shot.status = 'generating'
    try {
      const response = await $fetch<ApiSuccess<Shot>>(`/api/projects/${id}/shots/${shotId}/generate`, { method: 'POST' })
      if (shot) Object.assign(shot, response.data)
      return true
    } catch (error) {
      if (shot) shot.status = 'failed'
      errorMessage.value = messageFrom(error, '分镜图片生成失败。')
      return false
    }
  }
  async function generateAllShots(id: string) {
    for (const shot of currentProject.value?.shots || []) {
      if (!shot.imageUrl) await generateShot(id, shot.id)
    }
  }
  function updateShotLocal(shotId: string, patch: Partial<Shot>) {
    const shot = currentProject.value?.shots.find(item => item.id === shotId)
    if (!shot) return
    Object.assign(shot, patch); saveState.value = 'unsaved'
    clearTimeout(saveTimer)
    saveTimer = setTimeout(async () => {
      saveState.value = 'saving'
      try {
        await $fetch(`/api/projects/${currentProject.value?.id}/shots/${shotId}`, { method: 'PATCH', body: patch })
        saveState.value = 'saved'
      } catch { saveState.value = 'failed' }
    }, 1000)
  }
  function updateCharacterLocal(characterId: string, patch: Partial<Character>) {
    const char = currentProject.value?.characters.find(item => item.id === characterId)
    if (!char) return
    Object.assign(char, patch); saveState.value = 'unsaved'
    clearTimeout(saveTimer)
    saveTimer = setTimeout(async () => {
      saveState.value = 'saving'
      try {
        await $fetch(`/api/projects/${currentProject.value?.id}/characters/${characterId}`, { method: 'PUT', body: patch })
        saveState.value = 'saved'
      } catch { saveState.value = 'failed' }
    }, 1000)
  }
  async function generateAvatar(id: string, characterId: string) {
    isLoading.value = true
    try {
      await $fetch(`/api/projects/${id}/characters/${characterId}/generate-avatar`, { method: 'POST' })
      await loadProject(id)
      return true
    } catch (error) {
      errorMessage.value = messageFrom(error, '生成头像失败。')
      return false
    } finally { isLoading.value = false }
  }

  return { projects, currentProject, isLoading, saveState, errorMessage, loadProjects, loadProject, createProject, deleteProject, generateStoryboard, uploadReference, generateShot, generateAllShots, updateShotLocal, updateCharacterLocal, generateAvatar }
})
