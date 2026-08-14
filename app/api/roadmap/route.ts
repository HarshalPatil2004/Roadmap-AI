import { generateObject } from 'ai';
import { sarvam } from 'sarvam-ai-sdk';
import { z } from 'zod';

export const maxDuration = 60;

const roadmapSchema = z.object({
  technology: z.string(),
  explanation: z.string().max(400),
  roadmapMilestones: z.array(z.object({
    phaseName: z.string(),
    estimatedWeeks: z.number(),
    description: z.string().max(180),
  })).max(5),
  syllabus: z.array(z.object({
    module: z.string(),
    moduleDescription: z.string().max(150),
    topics: z.array(z.object({
      topicName: z.string(),
      detail: z.string().max(140),
    })).max(4),
  })).max(5),
  youtubeResources: z.array(z.object({
    channelName: z.string(),
    recommendedSearchQuery: z.string(),
    reason: z.string().max(120),
  })).max(3),
});

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();

    const result = await generateObject({
      model: sarvam('sarvam-105b'),
      system: `You are an expert curriculum designer. Generate detailed but concise learning roadmaps. Return ONLY valid JSON—no text, no markdown.`,
      prompt: `Create a comprehensive learning roadmap for: ${topic}

Requirements:
- Clear explanation of the technology
- 5-6 learning phases with duration
- 6-7 modules, each with 4-5 focused topics
- Detailed descriptions covering concepts and practices
- 4 YouTube channels with search queries and reasons

Be thorough but efficient. Focus on essential content.`,
      schema: roadmapSchema,
      temperature: 0.7,
    });

    if (!result.object) {
      throw new Error('Failed to generate valid roadmap. Please try again.');
    }

    return Response.json(result.object);
  } catch (error: any) {
    console.error("Roadmap generation error:", error);
    
    const errorMessage = error.message?.includes('JSON')
      ? 'The AI model generated an incomplete response. Please try again with a different topic.'
      : error.message || 'Failed to generate roadmap. Please try again.';
    
    return Response.json({ error: errorMessage }, { status: 500 });
  }
}