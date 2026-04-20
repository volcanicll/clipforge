import type { VideoTemplate, SegmentStyle } from '@/types';

const defaultDark: SegmentStyle = {
  animation: 'fade',
  background: 'gradient-dark',
  textColor: 'white',
  fontSize: 'md',
};

export const templates: VideoTemplate[] = [
  {
    id: 'news-broadcast',
    name: '新闻播报',
    description: '专业新闻播报风格，适合资讯类内容。深色背景+醒目标题+要点列表。',
    category: 'news',
    aspectRatio: '16:9',
    defaultSegmentStyle: defaultDark,
    segmentTypeMapping: {
      title: { animation: 'glow', background: 'gradient-neon', textColor: 'white', fontSize: 'xl' },
      text: { animation: 'fade', background: 'gradient-dark', textColor: 'white', fontSize: 'md' },
      list: { animation: 'slide', background: 'gradient-dark', textColor: 'white', fontSize: 'md' },
      quote: { animation: 'typewriter', background: 'gradient-warm', textColor: 'white', fontSize: 'lg' },
    },
    preview: '/templates/news.png',
  },
  {
    id: 'knowledge-explainer',
    name: '知识科普',
    description: '轻松知识解说风格，适合技术/金融/科普内容。渐变背景+清晰排版。',
    category: 'explainer',
    aspectRatio: '16:9',
    defaultSegmentStyle: defaultDark,
    segmentTypeMapping: {
      title: { animation: 'slide', background: 'gradient-cool', textColor: 'white', fontSize: 'xl' },
      text: { animation: 'fade', background: 'gradient-dark', textColor: 'white', fontSize: 'md' },
      list: { animation: 'slide', background: 'gradient-dark', textColor: 'green', fontSize: 'md' },
      code: { animation: 'typewriter', background: 'solid-black', textColor: 'green', fontSize: 'sm' },
    },
    preview: '/templates/explainer.png',
  },
  {
    id: 'product-launch',
    name: '产品发布',
    description: '震撼产品发布风格，适合产品介绍、功能展示。霓虹+暗色调。',
    category: 'product',
    aspectRatio: '16:9',
    defaultSegmentStyle: {
      animation: 'zoom',
      background: 'gradient-neon',
      textColor: 'white',
      fontSize: 'lg',
    },
    segmentTypeMapping: {
      title: { animation: 'glow', background: 'gradient-neon', textColor: 'white', fontSize: 'xl' },
      text: { animation: 'fade', background: 'gradient-dark', textColor: 'white', fontSize: 'md' },
      list: { animation: 'slide', background: 'gradient-dark', textColor: 'yellow', fontSize: 'md' },
    },
    preview: '/templates/product.png',
  },
  {
    id: 'shorts-vertical',
    name: '竖版短视频',
    description: '9:16竖版格式，适合抖音/TikTok/Shorts。大字+快节奏。',
    category: 'social',
    aspectRatio: '9:16',
    defaultSegmentStyle: {
      animation: 'slide',
      background: 'gradient-dark',
      textColor: 'white',
      fontSize: 'lg',
    },
    segmentTypeMapping: {
      title: { animation: 'glow', background: 'gradient-neon', textColor: 'white', fontSize: 'xl' },
      text: { animation: 'typewriter', background: 'gradient-dark', textColor: 'white', fontSize: 'lg' },
      list: { animation: 'slide', background: 'gradient-dark', textColor: 'yellow', fontSize: 'lg' },
    },
    preview: '/templates/shorts.png',
  },
];

export function getTemplate(id: string): VideoTemplate | undefined {
  return templates.find(t => t.id === id);
}

export function getStyleForSegment(
  template: VideoTemplate,
  segmentType: string
): SegmentStyle {
  return template.segmentTypeMapping[segmentType] || template.defaultSegmentStyle;
}
