// ============================================================
// ClipForge Types
// ============================================================

/** 视频脚本中的一个段落/场景 */
export interface ScriptSegment {
  id: string;
  type: 'title' | 'text' | 'list' | 'quote' | 'image' | 'code' | 'chart';
  content: string;
  subtitle?: string;
  items?: string[];       // for type=list
  duration: number;       // 秒
  style: SegmentStyle;
}

export interface SegmentStyle {
  animation: 'fade' | 'slide' | 'typewriter' | 'glow' | 'zoom' | 'none';
  background: 'gradient-dark' | 'gradient-warm' | 'gradient-cool' | 'gradient-neon' | 'solid-black' | 'solid-white';
  textColor: 'white' | 'black' | 'green' | 'yellow';
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
}

/** AI生成的完整视频脚本 */
export interface VideoScript {
  title: string;
  description: string;
  templateId: string;
  aspectRatio: '16:9' | '9:16' | '1:1';
  fps: number;
  segments: ScriptSegment[];
  totalDuration: number; // 秒
}

/** 视频模板定义 */
export interface VideoTemplate {
  id: string;
  name: string;
  description: string;
  category: 'news' | 'tutorial' | 'product' | 'explainer' | 'social';
  aspectRatio: '16:9' | '9:16' | '1:1';
  defaultSegmentStyle: SegmentStyle;
  segmentTypeMapping: Record<string, SegmentStyle>;
  preview: string; // thumbnail URL
}

/** 渲染任务 */
export interface RenderJob {
  id: string;
  script: VideoScript;
  status: 'pending' | 'rendering' | 'completed' | 'failed';
  progress: number;
  outputUrl?: string;
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}

/** 用户输入 */
export interface GenerateRequest {
  prompt: string;
  templateId?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  language?: 'zh' | 'en';
  maxDuration?: number; // 秒, 最大120
}
