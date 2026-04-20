import { templates } from '@/lib/templates';
import type { GenerateRequest, VideoScript } from '@/types';

export async function POST(request: Request) {
  try {
    const body: GenerateRequest = await request.json();

    if (!body.prompt?.trim()) {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Dynamic import to avoid bundling OpenAI in client
    const { generateScript, generateScriptLocal } = await import('@/lib/script-generator');

    let script: VideoScript;

    if (process.env.OPENAI_API_KEY) {
      script = await generateScript(body);
    } else {
      // Fallback: local script generation without AI
      script = generateScriptLocal(body.prompt, body.templateId);
    }

    return Response.json({ script });
  } catch (error: any) {
    console.error('Generate error:', error);
    return Response.json(
      { error: error.message || 'Failed to generate script' },
      { status: 500 }
    );
  }
}
