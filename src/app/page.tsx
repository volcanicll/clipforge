'use client';

import React, { useState, useCallback } from 'react';
import { templates } from '@/lib/templates';
import type { VideoScript, GenerateRequest } from '@/types';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('knowledge-explainer');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [language, setLanguage] = useState<'zh' | 'en'>('zh');
  const [loading, setLoading] = useState(false);
  const [script, setScript] = useState<VideoScript | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          templateId: selectedTemplate,
          aspectRatio,
          language,
          maxDuration: 90,
        } as GenerateRequest),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setScript(data.script);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [prompt, selectedTemplate, aspectRatio, language]);

  const handleExportScript = useCallback(() => {
    if (!script) return;
    const blob = new Blob([JSON.stringify(script, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${script.title.replace(/\s+/g, '_')}_script.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [script]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎬</span>
            <h1 className="text-xl font-bold tracking-tight">
              ClipForge
              <span className="text-green-400 ml-1 text-sm font-normal">BETA</span>
            </h1>
          </div>
          <span className="text-xs text-gray-500">AI Video Generator</span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Input */}
          <div className="space-y-6">
            {/* Prompt */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                输入内容 / Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="输入一段文字、文章链接、或描述你想生成的视频内容...&#10;&#10;例如：介绍比特币减半对市场的影响，分3个要点说明"
                className="w-full h-40 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-green-400/50 resize-none"
              />
            </div>

            {/* Template Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                视频模板
              </label>
              <div className="grid grid-cols-2 gap-2">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedTemplate(t.id);
                      if (t.aspectRatio !== aspectRatio) setAspectRatio(t.aspectRatio);
                    }}
                    className={`text-left p-3 rounded-lg border transition-all ${
                      selectedTemplate === t.id
                        ? 'border-green-400 bg-green-400/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="font-medium text-sm">{t.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{t.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Options Row */}
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-400 mb-2">画幅</label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-400/50"
                >
                  <option value="16:9">16:9 横版</option>
                  <option value="9:16">9:16 竖版</option>
                  <option value="1:1">1:1 方形</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-400 mb-2">语言</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-400/50"
                >
                  <option value="zh">中文</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className={`w-full py-3 rounded-lg font-medium text-sm transition-all ${
                loading || !prompt.trim()
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-green-400 text-black hover:bg-green-300 active:scale-[0.98]'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  AI生成中...
                </span>
              ) : (
                '生成视频脚本'
              )}
            </button>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-sm text-red-400">
                {error}
              </div>
            )}
          </div>

          {/* Right: Script Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-400">脚本预览</h2>
              {script && (
                <button
                  onClick={handleExportScript}
                  className="text-xs text-green-400 hover:text-green-300"
                >
                  导出JSON ↓
                </button>
              )}
            </div>

            {script ? (
              <div className="space-y-3">
                {/* Script Header */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <h3 className="text-lg font-bold">{script.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{script.description}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-600">
                    <span>⏱ {script.totalDuration}秒</span>
                    <span>📐 {script.aspectRatio}</span>
                    <span>📝 {script.segments.length}个场景</span>
                  </div>
                </div>

                {/* Segment Timeline */}
                <div className="space-y-2">
                  {script.segments.map((seg, i) => (
                    <div
                      key={seg.id}
                      className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-green-400/30 transition-colors"
                    >
                      <div className="w-8 h-8 rounded bg-green-400/20 flex items-center justify-center text-xs font-mono text-green-400 flex-shrink-0">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-1.5 py-0.5 rounded bg-white/10 text-gray-400 uppercase">
                            {seg.type}
                          </span>
                          <span className="text-xs text-gray-600">{seg.duration}s</span>
                          <span className="text-xs text-gray-600">{seg.style.animation}</span>
                        </div>
                        <p className="text-sm text-gray-300 mt-1 truncate">{seg.content}</p>
                        {seg.items && (
                          <ul className="mt-1 text-xs text-gray-500 space-y-0.5">
                            {seg.items.map((item, j) => (
                              <li key={j}>• {item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center border border-dashed border-white/10 rounded-lg">
                <div className="text-center text-gray-600">
                  <div className="text-4xl mb-3">🎬</div>
                  <div className="text-sm">输入内容后点击生成</div>
                  <div className="text-xs mt-1">AI将自动拆分为视频脚本</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
