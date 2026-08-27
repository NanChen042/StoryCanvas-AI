import OpenAI from 'openai'
import { z } from 'zod'
import { buildStoryboardPrompt, storyboardJsonSchema } from '~/server/prompts/generate-story'

type AiProvider = 'openai' | 'siliconflow'

const storyboardSchema = z.object({
  characters: z.array(z.object({ name: z.string().min(1), description: z.string().min(1), appearance: z.string().min(1) })).min(1).max(3),
  shots: z.array(z.object({
    title: z.string().min(1), description: z.string().min(1), dialogue: z.string(), subtitle: z.string(), scene: z.string(),
    shotType: z.enum(['wide', 'medium', 'close-up']), duration: z.number().int().min(2).max(8),
    motion: z.enum(['none', 'zoom-in', 'zoom-out', 'pan-left', 'pan-right']),
  })).min(4).max(12),
})

function provider(): AiProvider {
  return process.env.AI_PROVIDER?.toLowerCase() === 'siliconflow' ? 'siliconflow' : 'openai'
}

function providerConfig() {
  const currentProvider = provider()
  const apiKey = process.env.AI_API_KEY || (currentProvider === 'siliconflow' ? process.env.SILICONFLOW_API_KEY : process.env.OPENAI_API_KEY)
  const baseURL = process.env.AI_BASE_URL || (currentProvider === 'siliconflow' ? 'https://api.siliconflow.cn/v1' : undefined)
  return { provider: currentProvider, apiKey, baseURL }
}

export function aiProviderName() {
  return provider() === 'siliconflow' ? 'SiliconFlow' : 'OpenAI'
}

export function hasAiConfiguration() {
  return Boolean(providerConfig().apiKey)
}

function client() {
  const config = providerConfig()
  if (!config.apiKey) throw new Error('AI_API_KEY_MISSING')
  return new OpenAI({ apiKey: config.apiKey, baseURL: config.baseURL })
}

function textModel() {
  return process.env.AI_TEXT_MODEL || process.env.OPENAI_TEXT_MODEL || (provider() === 'siliconflow' ? 'deepseek-ai/DeepSeek-V3' : 'gpt-5.6-sol')
}

function imageModel() {
  return process.env.AI_IMAGE_MODEL || process.env.OPENAI_IMAGE_MODEL || (provider() === 'siliconflow' ? 'Kwai-Kolors/Kolors' : 'gpt-image-2')
}

function speechModel() {
  return process.env.AI_TTS_MODEL || (provider() === 'siliconflow' ? 'fishaudio/fish-speech-1.5' : 'gpt-4o-mini-tts')
}

function parseJson(text: string) {
  const normalized = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  return JSON.parse(normalized)
}

export async function generateStructuredText<T>(input: { prompt: string; schemaName: string; schema: Record<string, unknown> }) {
  if (provider() === 'openai') {
    const response = await client().responses.create({
      model: textModel(),
      input: input.prompt,
      text: { format: { type: 'json_schema', name: input.schemaName, strict: true, schema: input.schema } },
    })
    return parseJson(response.output_text) as T
  }

  const response = await client().chat.completions.create({
    model: textModel(),
    temperature: 0.25,
    messages: [
      { role: 'system', content: `Return only one valid JSON object. Do not use Markdown. It must match this JSON Schema exactly: ${JSON.stringify(input.schema)}` },
      { role: 'user', content: input.prompt },
    ],
    response_format: { type: 'json_object' },
  })
  const content = response.choices[0]?.message.content
  if (!content) throw new Error('AI_EMPTY_RESPONSE')
  return parseJson(content) as T
}

export async function generateStoryboard(input: { story: string; style: string; aspectRatio: string }) {
  const result = await generateStructuredText<unknown>({ prompt: buildStoryboardPrompt(input), schemaName: 'storyboard', schema: storyboardJsonSchema })
  return storyboardSchema.parse(result)
}

export async function generateImage(prompt: string, aspectRatio: string) {
  if (provider() === 'openai') {
    const response = await client().images.generate({
      model: imageModel(), prompt, size: aspectRatio === '16:9' ? '1536x1024' : '1024x1536', quality: 'low', output_format: 'png',
    })
    const base64 = response.data?.[0]?.b64_json
    if (!base64) throw new Error('IMAGE_DATA_MISSING')
    return Buffer.from(base64, 'base64')
  }

  const config = providerConfig()
  if (!config.apiKey) throw new Error('AI_API_KEY_MISSING')
  const response = await fetch(`${config.baseURL}/images/generations`, {
    method: 'POST', headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: imageModel(), prompt, image_size: aspectRatio === '16:9' ? '1536x1024' : '1024x1536' }),
  })
  if (!response.ok) throw new Error(`SILICONFLOW_IMAGE_FAILED_${response.status}`)
  const payload = await response.json() as { images?: Array<{ url?: string; b64_json?: string }>; data?: Array<{ url?: string; b64_json?: string }> }
  const image = payload.images?.[0] || payload.data?.[0]
  if (image?.b64_json) return Buffer.from(image.b64_json, 'base64')
  if (!image?.url) throw new Error('IMAGE_DATA_MISSING')
  const file = await fetch(image.url)
  if (!file.ok) throw new Error('IMAGE_DOWNLOAD_FAILED')
  return Buffer.from(await file.arrayBuffer())
}

export async function generateSpeech(input: string) {
  const response = await client().audio.speech.create({
    model: speechModel(),
    voice: process.env.AI_TTS_VOICE || (provider() === 'siliconflow' ? 'alex' : 'coral'),
    input,
    response_format: 'mp3',
  })
  return Buffer.from(await response.arrayBuffer())
}

export async function generateVideo(imagePath: string, prompt: string, size: string) {
  const apiKey = process.env.ZHIPU_API_KEY
  if (!apiKey) throw new Error('ZHIPU_API_KEY_MISSING')

  const { readFile } = await import('node:fs/promises')
  const { join } = await import('node:path')
  const buffer = await readFile(join(process.cwd(), 'public', imagePath.replace(/^\//, '')))
  const imageUrl = `data:image/png;base64,${buffer.toString('base64')}`
  const submit = await fetch('https://open.bigmodel.cn/api/paas/v4/videos/generations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.ZHIPU_VIDEO_MODEL || 'cogvideox-3', image_url: imageUrl, prompt, size }),
  })
  if (!submit.ok) throw new Error(`ZHIPU_VIDEO_SUBMIT_FAILED_${submit.status}`)
  const task = await submit.json() as { id?: string; error?: { message?: string } }
  if (task.error?.message || !task.id) throw new Error(task.error?.message || 'ZHIPU_VIDEO_TASK_MISSING')

  for (let attempt = 0; attempt < 60; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 5000))
    const status = await fetch(`https://open.bigmodel.cn/api/paas/v4/async-result/${task.id}`, { headers: { Authorization: `Bearer ${apiKey}` } })
    if (!status.ok) throw new Error(`ZHIPU_VIDEO_STATUS_FAILED_${status.status}`)
    const result = await status.json() as { task_status?: string; video_result?: Array<{ url?: string }>; error?: { message?: string } }
    if (result.task_status === 'SUCCESS') {
      const url = result.video_result?.[0]?.url
      if (!url) throw new Error('ZHIPU_VIDEO_URL_MISSING')
      const file = await fetch(url)
      if (!file.ok) throw new Error('ZHIPU_VIDEO_DOWNLOAD_FAILED')
      return Buffer.from(await file.arrayBuffer())
    }
    if (result.task_status === 'FAIL') throw new Error(result.error?.message || 'ZHIPU_VIDEO_FAILED')
  }
  throw new Error('ZHIPU_VIDEO_TIMEOUT')
}
