import React from 'react';
import { Composition } from 'remotion';
import { DynamicVideo } from './compositions/DynamicVideo';
import type { VideoScript } from '@/types';

// Default demo script for Remotion Studio preview
const demoScript: VideoScript = {
  title: 'ClipForge Demo',
  description: 'AI-powered video generation',
  templateId: 'knowledge-explainer',
  aspectRatio: '16:9',
  fps: 30,
  totalDuration: 42,
  segments: [
    {
      id: 'seg_1',
      type: 'title',
      content: 'AI驱动的视频革命',
      subtitle: 'ClipForge',
      duration: 4,
      style: { animation: 'glow', background: 'gradient-neon', textColor: 'white', fontSize: 'xl' },
    },
    {
      id: 'seg_2',
      type: 'text',
      content: '输入一段文字，AI自动拆分为专业视频脚本，添加动画、配音和字幕。',
      duration: 6,
      style: { animation: 'fade', background: 'gradient-dark', textColor: 'white', fontSize: 'md' },
    },
    {
      id: 'seg_3',
      type: 'list',
      content: '核心能力',
      items: [
        '智能脚本生成 — AI拆分内容为视频场景',
        '多种模板 — 新闻播报/产品发布/知识科普',
        '自动动画 — 渐变/滑动/打字机/发光效果',
        '多格式输出 — 16:9 / 9:16 / 1:1',
      ],
      duration: 14,
      style: { animation: 'slide', background: 'gradient-dark', textColor: 'green', fontSize: 'md' },
    },
    {
      id: 'seg_4',
      type: 'quote',
      content: '让每个人都能在30秒内创建专业视频',
      duration: 5,
      style: { animation: 'fade', background: 'gradient-warm', textColor: 'white', fontSize: 'lg' },
    },
    {
      id: 'seg_5',
      type: 'text',
      content: '从文案到成品，只需一次对话。ClipForge，视频创作的未来。',
      duration: 7,
      style: { animation: 'fade', background: 'gradient-cool', textColor: 'white', fontSize: 'md' },
    },
    {
      id: 'seg_6',
      type: 'title',
      content: 'clipforge.ai',
      subtitle: 'Coming Soon',
      duration: 6,
      style: { animation: 'glow', background: 'gradient-neon', textColor: 'white', fontSize: 'xl' },
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DynamicVideo"
        component={DynamicVideo as React.FC<any>}
        schema={null as any}
        defaultProps={{ script: demoScript }}
        durationInFrames={demoScript.totalDuration * demoScript.fps}
        fps={demoScript.fps}
        width={1920}
        height={1080}
      />
      {/* Vertical format */}
      <Composition
        id="DynamicVideoVertical"
        component={DynamicVideo as React.FC<any>}
        schema={null as any}
        defaultProps={{ script: demoScript }}
        durationInFrames={demoScript.totalDuration * demoScript.fps}
        fps={demoScript.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
