import OpenAI from 'openai';
import type { VideoScript, ScriptSegment, GenerateRequest } from '@/types';
import { getTemplate, getStyleForSegment } from './templates';

const SYSTEM_PROMPT = `You are a professional video script writer. Given a topic or text, you create a structured video script optimized for short-form video (30-120 seconds).

RULES:
1. Output valid JSON only, no markdown fences
2. Each segment must have: id, type, content, duration (seconds), items (if list)
3. Segment types: "title" (1 per script, first segment), "text", "list", "quote", "code"
4. Total duration must be between 30-120 seconds
5. Use Chinese for content if the language is "zh", English if "en"
6. Keep text concise — each segment should be readable in its duration
7. For "list" type, include 3-5 items max
8. Title segment: max 8 words, duration 3-4 seconds
9. Text segments: max 30 words each, duration 4-8 seconds
10. List segments: 3-5 items, duration 8-15 seconds
11. Quote segments: inspirational/catchy, duration 4-6 seconds

OUTPUT FORMAT:
{
  "title": "Video Title",
  "description": "One line description",
  "segments": [
    {
      "id": "seg_1",
      "type": "title",
      "content": "Main Title",
      "duration": 4
    },
    {
      "id": "seg_2", 
      "type": "text",
      "content": "Descriptive text here",
      "duration": 6
    },
    {
      "id": "seg_3",
      "type": "list",
      "content": "Key Points",
      "items": ["Point 1", "Point 2", "Point 3"],
      "duration": 10
    }
  ]
}`;

export async function generateScript(request: GenerateRequest): Promise<VideoScript> {
  const templateId = request.templateId || 'knowledge-explainer';
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Template not found: ${templateId}`);

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not set');
  }

  const userPrompt = `Create a video script about: "${request.prompt}"

Language: ${request.language || 'zh'}
Max duration: ${request.maxDuration || 60} seconds
Style: ${template.category}

Generate the script JSON now.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('Empty AI response');

  const parsed = JSON.parse(content);

  // Map segments to full ScriptSegment with styles
  const segments: ScriptSegment[] = parsed.segments.map((seg: any, i: number) => {
    const style = getStyleForSegment(template, seg.type);
    return {
      id: seg.id || `seg_${i + 1}`,
      type: seg.type || 'text',
      content: seg.content,
      subtitle: seg.subtitle,
      items: seg.items,
      duration: seg.duration || 5,
      style,
    };
  });

  const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);

  return {
    title: parsed.title,
    description: parsed.description,
    templateId,
    aspectRatio: request.aspectRatio || template.aspectRatio,
    fps: 30,
    segments,
    totalDuration,
  };
}

/** 本地fallback：不用AI，直接从文本拆分 */
export function generateScriptLocal(text: string, templateId = 'knowledge-explainer'): VideoScript {
  const template = getTemplate(templateId);
  if (!template) throw new Error(`Template not found: ${templateId}`);

  const lines = text.split('\n').filter(l => l.trim());
  const segments: ScriptSegment[] = [];

  // First line as title
  if (lines.length > 0) {
    segments.push({
      id: 'seg_1',
      type: 'title',
      content: lines[0].replace(/^#\s*/, '').trim(),
      duration: 4,
      style: getStyleForSegment(template, 'title'),
    });
  }

  // Rest as text segments
  let segIndex = 2;
  for (let i = 1; i < lines.length && segIndex <= 10; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const isList = line.match(/^[-*•]\s/);
    if (isList) {
      // Collect consecutive list items
      const items: string[] = [];
      let j = i;
      while (j < lines.length && lines[j].trim().match(/^[-*•]\s/)) {
        items.push(lines[j].trim().replace(/^[-*•]\s/, ''));
        j++;
      }
      segments.push({
        id: `seg_${segIndex++}`,
        type: 'list',
        content: '要点',
        items,
        duration: Math.min(items.length * 2.5, 12),
        style: getStyleForSegment(template, 'list'),
      });
      i = j - 1;
    } else {
      segments.push({
        id: `seg_${segIndex++}`,
        type: 'text',
        content: line,
        duration: Math.max(4, Math.min(line.length * 0.15, 8)),
        style: getStyleForSegment(template, 'text'),
      });
    }
  }

  const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);

  return {
    title: segments[0]?.content || 'Untitled',
    description: text.slice(0, 100),
    templateId,
    aspectRatio: template.aspectRatio,
    fps: 30,
    segments,
    totalDuration,
  };
}
