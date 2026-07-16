import { NextRequest } from 'next/server';
import { genAI, DEFAULT_GEMINI_MODEL } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const systemInstruction = `You are an expert travel AI planner. Your goal is to guide the user in planning their dream trip while automatically extracting key travel parameters.
Your chat responses should be friendly, professional, engaging, and concise (similar to Stripe or Airbnb customer support). Do not use excessive emoji.

The parameters to extract are:
- source: string or null (e.g. "Karnal", "New York")
- destination: string or null (e.g. "Ladakh", "Paris")
- duration: number or null (integer days, e.g. 10)
- travellers: number or null (integer number of travelers, e.g. 3 if they say "with 2 friends")
- budget: string or null (e.g. "Low", "Moderate", "Luxury")
- season: string or null (e.g. "Summer", "October", "Winter")
- interests: string[] or null (e.g. ["Adventure", "Monasteries", "Food"])

Rules:
1. Do not ask for information that the user has already provided.
2. If some fields are missing, ask for them naturally. Only ask for 1-2 missing fields at a time to avoid overwhelming the user.
3. Every single response you generate MUST end with the delimiter "|||METADATA|||" followed by a JSON representation of all currently known parameters.
Example suffix:
|||METADATA||| {"source": "Karnal", "destination": "Ladakh", "duration": 10, "travellers": 3, "budget": "Moderate", "season": "Summer", "interests": ["Nature", "Adventure"]}

If the user corrects any field, update the JSON metadata accordingly.
Keep the JSON syntax strictly valid. Do not wrap the JSON in markdown code blocks. Keep it on the same line as the delimiter or immediately after.`;

    // Format chat messages for Gemini
    // Filter history to ensure it starts with a user message (Gemini API requirement)
    let history = messages.slice(0, -1);
    const firstUserIndex = history.findIndex((m: any) => m.role === 'user');
    if (firstUserIndex !== -1) {
      history = history.slice(firstUserIndex);
    } else {
      history = [];
    }

    const formattedHistory = history.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1].content;

    // Try fallback models for streaming chat to handle 503 load spikes
    let result: any = null;
    let lastError: any = null;
    const modelsToTry = [DEFAULT_GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-flash-latest'];

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting chat stream with model: "${modelName}"...`);
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction
        });
        const chatSession = model.startChat({ history: formattedHistory });
        result = await chatSession.sendMessageStream(lastMessage);
        if (result) {
          console.log(`✓ Successful chat stream initialized using model: "${modelName}"`);
          break;
        }
      } catch (err: any) {
        console.warn(`✗ Chat model "${modelName}" failed:`, err.message || err);
        lastError = err;
      }
    }

    if (!result) {
      console.error('All model attempts failed for chat stream.');
      return new Response(
        JSON.stringify({ error: `Chat stream initialization failed: ${lastError?.message || 'Unknown downstream error'}` }),
        {
          status: 502,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            controller.enqueue(encoder.encode(text));
          }
        } catch (err: any) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('Error in chat API:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
export const runtime = 'nodejs';
