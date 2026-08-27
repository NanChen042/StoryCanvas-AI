export function buildStoryboardPrompt(input: { story: string; style: string; aspectRatio: string }) {
  return `你是一位顶级好莱坞分镜导演与视听语言专家。请将以下短剧故事拆解为富有电影感、动作流畅、景别递进的连续分镜画面（建议 6 到 12 个镜头）。

故事原文：${input.story}
画风设定：${input.style}
画面比例：${input.aspectRatio}

【核心拆解原则 - 解决剧情跨度过大与断层僵硬感】：
1. 拒绝“流水账大纲摘要”：严禁在一个镜头里概括大段剧情！请聚焦故事的“核心微观场景”，采用真实的电影视听语言展开细腻镜头组（如：环境远景铺垫 -> 中景主体动作 -> 手部/道具特写制造悬念 -> 脸部近景情绪爆发）。
2. 镜头动作连贯（Shot-to-Shot Continuity）：相邻镜头之间必须有视觉与物理动作上的顺畅递进（如前一镜头伸手拿物体，后一镜头特写抓握物体），严禁瞬间跨越时空的剧情跳跃。
3. 景别节奏交替（Shot Types）：合理交替 wide（远景/建立镜头）、medium（中景/动作交互）、close-up（近景与特写/面部表情与道具），打造大片级别的视觉起伏。
4. 画面描述极具视听细节：明确写出画面主体姿态、相机视角（仰拍/俯拍/特写）、光影氛围与场景细节，杜绝抽象概括词。
5. 角色外观格式稳定：准确输出具体的发型/毛色、服装款式与色彩、标志性配饰，确保生成画面一致性。
6. 严格简体中文输出：所有角色的 name、description、appearance，以及所有分镜镜头的 title、description、dialogue、subtitle、scene 必须全部统一使用【简体中文】表达！绝对不允许输出英文标题或英文说明！`
}

export const storyboardJsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['characters', 'shots'],
  properties: {
    characters: {
      type: 'array', minItems: 1, maxItems: 3,
      items: {
        type: 'object', additionalProperties: false,
        required: ['name', 'description', 'appearance'],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          appearance: { type: 'string' },
        },
      },
    },
    shots: {
      type: 'array', minItems: 4, maxItems: 12,
      items: {
        type: 'object', additionalProperties: false,
        required: ['title', 'description', 'dialogue', 'subtitle', 'scene', 'shotType', 'duration', 'motion'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          dialogue: { type: 'string' },
          subtitle: { type: 'string' },
          scene: { type: 'string' },
          shotType: { type: 'string', enum: ['wide', 'medium', 'close-up'] },
          duration: { type: 'integer', minimum: 2, maximum: 8 },
          motion: { type: 'string', enum: ['none', 'zoom-in', 'zoom-out', 'pan-left', 'pan-right'] },
        },
      },
    },
  },
}
