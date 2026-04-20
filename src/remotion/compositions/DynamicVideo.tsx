'use client';

import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Img,
} from 'remotion';
import type { VideoScript, ScriptSegment } from '@/types';

// ============================================================
// Background Components
// ============================================================

const backgrounds: Record<string, React.CSSProperties> = {
  'gradient-dark': {
    background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%)',
  },
  'gradient-warm': {
    background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1810 50%, #1a1020 100%)',
  },
  'gradient-cool': {
    background: 'linear-gradient(135deg, #0a1628 0%, #0d2137 50%, #0a1a2e 100%)',
  },
  'gradient-neon': {
    background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #0a1a2e 100%)',
  },
  'solid-black': { background: '#000000' },
  'solid-white': { background: '#f5f5f5' },
};

const textColors: Record<string, string> = {
  white: '#ffffff',
  black: '#000000',
  green: '#00ff88',
  yellow: '#ffd700',
};

const fontSizes: Record<string, number> = {
  sm: 28,
  md: 42,
  lg: 56,
  xl: 72,
};

// ============================================================
// Animation Wrappers
// ============================================================

function FadeIn({ children, frame, fps }: { children: React.ReactNode; frame: number; fps: number; }) {
  const opacity = spring({ frame, fps, config: { damping: 200 } });
  const translateY = interpolate(opacity, [0, 1], [30, 0]);
  return (
    <div style={{ opacity, transform: `translateY(${translateY}px)` }}>
      {children}
    </div>
  );
}

function SlideIn({ children, frame, fps }: { children: React.ReactNode; frame: number; fps: number; }) {
  const progress = spring({ frame, fps, config: { damping: 200 } });
  const translateX = interpolate(progress, [0, 1], [-200, 0]);
  return (
    <div style={{ transform: `translateX(${translateX}px)`, opacity: progress }}>
      {children}
    </div>
  );
}

function ZoomIn({ children, frame, fps }: { children: React.ReactNode; frame: number; fps: number; }) {
  const progress = spring({ frame, fps, config: { damping: 200 } });
  const scale = interpolate(progress, [0, 1], [0.5, 1]);
  return (
    <div style={{ transform: `scale(${scale})`, opacity: progress }}>
      {children}
    </div>
  );
}

function Typewriter({ text, frame, fps, fontSize, color }: { text: string; frame: number; fps: number; fontSize: number; color: string; }) {
  const charsPerFrame = 2.5;
  const visibleChars = Math.min(Math.floor(frame * charsPerFrame), text.length);
  return (
    <div style={{ fontSize, color, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
      {text.slice(0, visibleChars)}
      <span style={{ opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0, color }}>|</span>
    </div>
  );
}

function GlowTextEffect({ text, frame, fps, fontSize, color }: { text: string; frame: number; fps: number; fontSize: number; color: string; }) {
  const progress = spring({ frame, fps, config: { damping: 200 } });
  const glowIntensity = interpolate(
    Math.sin(frame * 0.05),
    [-1, 1],
    [4, 20]
  );
  return (
    <div
      style={{
        fontSize,
        color,
        fontWeight: 'bold',
        textShadow: `0 0 ${glowIntensity}px ${color}, 0 0 ${glowIntensity * 2}px ${color}40`,
        opacity: progress,
        transform: `scale(${interpolate(progress, [0, 1], [0.8, 1])})`,
      }}
    >
      {text}
    </div>
  );
}

// ============================================================
// Segment Renderers
// ============================================================

function TitleSegment({ segment, frame, fps }: { segment: ScriptSegment; frame: number; fps: number; }) {
  const { animation, background, textColor, fontSize: fontSizeKey } = segment.style;
  const bg = backgrounds[background] || backgrounds['gradient-dark'];
  const color = textColors[textColor] || textColors.white;
  const fontSize = fontSizes[fontSizeKey] || fontSizes.xl;

  return (
    <AbsoluteFill style={{ ...bg, justifyContent: 'center', alignItems: 'center', padding: 80 }}>
      {animation === 'glow' ? (
        <GlowTextEffect text={segment.content} frame={frame} fps={fps} fontSize={fontSize} color={color} />
      ) : animation === 'slide' ? (
        <SlideIn frame={frame} fps={fps}>
          <div style={{ fontSize, color, fontWeight: 'bold', textAlign: 'center' }}>{segment.content}</div>
        </SlideIn>
      ) : animation === 'typewriter' ? (
        <Typewriter text={segment.content} frame={frame} fps={fps} fontSize={fontSize} color={color} />
      ) : (
        <FadeIn frame={frame} fps={fps}>
          <div style={{ fontSize, color, fontWeight: 'bold', textAlign: 'center' }}>{segment.content}</div>
        </FadeIn>
      )}
      {segment.subtitle && (
        <FadeIn frame={frame} fps={fps}>
          <div style={{ fontSize: fontSize * 0.4, color: color + '99', marginTop: 20, textAlign: 'center' }}>
            {segment.subtitle}
          </div>
        </FadeIn>
      )}
      {/* Decorative line */}
      <div style={{
        position: 'absolute',
        bottom: '15%',
        width: '40%',
        height: 2,
        background: `linear-gradient(90deg, transparent, ${color}60, transparent)`,
      }} />
    </AbsoluteFill>
  );
}

function TextSegment({ segment, frame, fps }: { segment: ScriptSegment; frame: number; fps: number; }) {
  const { animation, background, textColor, fontSize: fontSizeKey } = segment.style;
  const bg = backgrounds[background] || backgrounds['gradient-dark'];
  const color = textColors[textColor] || textColors.white;
  const fontSize = fontSizes[fontSizeKey] || fontSizes.md;

  return (
    <AbsoluteFill style={{ ...bg, justifyContent: 'center', alignItems: 'center', padding: 100 }}>
      {animation === 'typewriter' ? (
        <Typewriter text={segment.content} frame={frame} fps={fps} fontSize={fontSize} color={color} />
      ) : animation === 'slide' ? (
        <SlideIn frame={frame} fps={fps}>
          <div style={{ fontSize, color, lineHeight: 1.6, textAlign: 'center', maxWidth: '80%' }}>{segment.content}</div>
        </SlideIn>
      ) : (
        <FadeIn frame={frame} fps={fps}>
          <div style={{ fontSize, color, lineHeight: 1.6, textAlign: 'center', maxWidth: '80%' }}>{segment.content}</div>
        </FadeIn>
      )}
    </AbsoluteFill>
  );
}

function ListSegment({ segment, frame, fps }: { segment: ScriptSegment; frame: number; fps: number; }) {
  const { animation, background, textColor, fontSize: fontSizeKey } = segment.style;
  const bg = backgrounds[background] || backgrounds['gradient-dark'];
  const color = textColors[textColor] || textColors.white;
  const fontSize = fontSizes[fontSizeKey] || fontSizes.md;
  const items = segment.items || [];

  return (
    <AbsoluteFill style={{ ...bg, justifyContent: 'center', padding: 100 }}>
      <div style={{ maxWidth: '80%', margin: '0 auto' }}>
        {segment.content && (
          <FadeIn frame={frame} fps={fps}>
            <div style={{ fontSize: fontSize * 0.6, color: color + '80', marginBottom: 30, textTransform: 'uppercase', letterSpacing: 4 }}>
              {segment.content}
            </div>
          </FadeIn>
        )}
        {items.map((item, i) => {
          const itemFrame = frame - i * 6;
          if (itemFrame < 0) return null;
          return (
            <SlideIn key={i} frame={itemFrame} fps={fps}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
                <div style={{
                  width: 8,
                  height: 8,
                  background: color,
                  transform: 'rotate(45deg)',
                  flexShrink: 0,
                }} />
                <div style={{ fontSize, color, lineHeight: 1.5 }}>{item}</div>
              </div>
            </SlideIn>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function QuoteSegment({ segment, frame, fps }: { segment: ScriptSegment; frame: number; fps: number; }) {
  const { background, textColor, fontSize: fontSizeKey } = segment.style;
  const bg = backgrounds[background] || backgrounds['gradient-warm'];
  const color = textColors[textColor] || textColors.white;
  const fontSize = fontSizes[fontSizeKey] || fontSizes.lg;

  return (
    <AbsoluteFill style={{ ...bg, justifyContent: 'center', alignItems: 'center', padding: 120 }}>
      <FadeIn frame={frame} fps={fps}>
        <div style={{ color: color + '40', fontSize: 120, lineHeight: 1, fontFamily: 'serif', position: 'absolute', top: '15%', left: '12%' }}>"</div>
        <div style={{ fontSize, color, fontStyle: 'italic', textAlign: 'center', maxWidth: '70%', lineHeight: 1.6 }}>
          {segment.content}
        </div>
        <div style={{ color: color + '40', fontSize: 120, lineHeight: 1, fontFamily: 'serif', position: 'absolute', bottom: '15%', right: '12%' }}>"</div>
      </FadeIn>
    </AbsoluteFill>
  );
}

// ============================================================
// Main DynamicVideo Composition
// ============================================================

export interface DynamicVideoProps {
  script: VideoScript;
}

export const DynamicVideo: React.FC<DynamicVideoProps> = ({ script }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate which segment we're in
  let currentFrameOffset = 0;
  let currentSegment: ScriptSegment | null = null;
  let segmentFrame = 0;

  for (const seg of script.segments) {
    const segDurationFrames = Math.round(seg.duration * fps);
    if (frame >= currentFrameOffset && frame < currentFrameOffset + segDurationFrames) {
      currentSegment = seg;
      segmentFrame = frame - currentFrameOffset;
      break;
    }
    currentFrameOffset += segDurationFrames;
  }

  if (!currentSegment) return null;

  // Progress bar at bottom
  const totalFrames = script.segments.reduce((sum, s) => sum + Math.round(s.duration * fps), 0);
  const progress = frame / totalFrames;

  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {/* Render current segment */}
      {currentSegment.type === 'title' && (
        <TitleSegment segment={currentSegment} frame={segmentFrame} fps={fps} />
      )}
      {currentSegment.type === 'text' && (
        <TextSegment segment={currentSegment} frame={segmentFrame} fps={fps} />
      )}
      {currentSegment.type === 'list' && (
        <ListSegment segment={currentSegment} frame={segmentFrame} fps={fps} />
      )}
      {currentSegment.type === 'quote' && (
        <QuoteSegment segment={currentSegment} frame={segmentFrame} fps={fps} />
      )}
      {(currentSegment.type === 'code' || currentSegment.type === 'chart' || currentSegment.type === 'image') && (
        <TextSegment segment={currentSegment} frame={segmentFrame} fps={fps} />
      )}

      {/* Progress bar */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        height: 3,
        width: `${progress * 100}%`,
        background: 'linear-gradient(90deg, #00ff88, #3b82f6)',
      }} />
    </AbsoluteFill>
  );
};
