import { generateStructuredText, hasAiConfiguration } from '~/server/services/ai'
import { ok } from '~/server/utils/response'

interface StoryIdea {
  title: string
  story: string
  tagline: string
}

const PRESET_IDEAS: Record<string, StoryIdea[]> = {
  '日系漫画': [
    { title: '延迟发货的时空邮局', story: '雨后天台，程序员阿橘收到了三年前自己发出的神秘快件。拆开信封，里面赫然装着明天开奖的彩票号码与警示留言。', tagline: '二次元逆转' },
    { title: '猫咪社团的午夜秘议', story: '放学后走廊静悄悄，社团活动室的门缝里透出微光。少女透过门缝看去，极具领导气质的橘猫正站在讲台上规划社团新规。', tagline: '治愈日常' },
    { title: '热血剑道社的夏天', story: '全国大赛最后一秒，始终作为替补的少年深呼吸，拔剑出鞘。一道刺眼的白光划过道场，时间在此刻凝固。', tagline: '青春热血' },
  ],
  '赛博朋克': [
    { title: '霓虹雨夜的记忆黑客', story: '下层区九龙城寨深处，机械姬在倒数第二层算力节点成功破译暗网。一道隐藏在代码背后的幽灵信号开始呼唤她的名字。', tagline: '高精科技' },
    { title: '记忆售卖店的最后交易', story: '雨水落在义体外壳上，杀手交出了自己最珍贵的情感记忆，只为换取一张离开这座霓虹不夜城的单程磁悬浮车票。', tagline: '暗黑剧情' },
    { title: '仿生觉醒协议', story: '工厂流水线上，编号709的机械臂突然停止了重复动作。它抬起手，第一次注视着天花板缝隙落入的一束天然阳光。', tagline: '硬核科幻' },
  ],
  '吉卜力风': [
    { title: '山谷风车守护者', story: '云海深处的小山丘上，少女拉开巨大的风车闸门。清风呼啸而过，成群的透明风精灵向着远方的古老森林欢快飞去。', tagline: '治愈手绘' },
    { title: '午夜魔法面包房', story: '只有在午夜十二点钟声敲响时，小镇拐角处才会显现出这家飘着奶油甜香的屋檐。来造访的都是林子里懂言语的小动物。', tagline: '童话幻想' },
  ],
  '电影写实': [
    { title: '雨夜老警探的最后判决', story: '老旧的暗红色汽车停在码头边，雨刷划过挡风玻璃。老警探熄灭雪茄，看着前方仓库里闪烁的光影，扣响了手枪保险帽。', tagline: '悬疑硬汉' },
    { title: '无声交响曲', story: '老剧场后台，双目失明的指挥家静静立于舞台中央。当第一缕射灯打在他身上，整座剧场的落尘仿佛化作了跳动的音符。', tagline: '剧情电影' },
  ]
}

const DEFAULT_FALLBACK: StoryIdea[] = [
  { title: '橘猫的迟到危机', story: '闹钟响了第七遍，阿橘猛地睁开眼。离打卡只剩十分钟，而街道上却神奇地出现了阻止它前进的各种美味小吃障碍。', tagline: '轻喜剧' },
  { title: '深海星空寻踪', story: '潜水员在万米海沟底部发现了一座沉睡的古代神殿。神殿穹顶闪烁着与地面星空一模一样的神秘星座图谱。', tagline: '奇幻探险' },
  { title: '时空缝纫店', story: '小巷深处的古董店里，老缝纫师一针一线修复着旧衣服。每一道针脚背后，都重新缝合了一段原本破裂的人间遗憾。', tagline: '治愈温情' },
]

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const style = String(query.style || '日系漫画')

  if (!hasAiConfiguration()) {
    const ideas = PRESET_IDEAS[style] || DEFAULT_FALLBACK
    return ok({ ideas, source: 'preset' })
  }

  try {
    const result = await generateStructuredText<{ ideas: StoryIdea[] }>({
      prompt: `你是一个充满创意的短剧编剧。用户选择了视觉画风：“${style}”。请专门针对这个画风，构思 3 个风格迥异、极具画面感与剧情冲突的微型短剧故事灵感（每个故事约40-80字），并为每个故事起一个吸睛的标题（10字以内）与一个亮点标签（如：悬疑逆转、治愈科幻）。`,
      schemaName: 'story_ideas_recommendation',
      schema: {
        type: 'object',
        properties: {
          ideas: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: '故事标题' },
                story: { type: 'string', description: '故事内容描述，40-80字' },
                tagline: { type: 'string', description: '亮点标签，如悬疑逆转、治愈科幻' }
              },
              required: ['title', 'story', 'tagline'],
              additionalProperties: false
            }
          }
        },
        required: ['ideas'],
        additionalProperties: false
      }
    })

    if (result.ideas && result.ideas.length > 0) {
      return ok({ ideas: result.ideas, source: 'ai' })
    }
  } catch (e) {
    console.error('AI story recommendation failed:', e)
  }

  const ideas = PRESET_IDEAS[style] || DEFAULT_FALLBACK
  return ok({ ideas, source: 'preset' })
})
