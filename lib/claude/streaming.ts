import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';
import { anthropic, MODEL } from './client';

/**
 * Creates a streaming text/plain Response from Claude.
 * Calls onComplete(fullText) after the stream finishes (e.g. to save to DB).
 */
export function createStreamingResponse(
  messages: MessageParam[],
  system: string,
  maxTokens = 2048,
  onComplete?: (fullText: string) => Promise<void>
): Response {
  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      let fullText = '';
      try {
        const stream = anthropic.messages.stream({
          model: MODEL,
          max_tokens: maxTokens,
          system,
          messages,
        });

        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            fullText += chunk.delta.text;
            controller.enqueue(encoder.encode(chunk.delta.text));
          }
        }

        if (onComplete) {
          await onComplete(fullText);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Streaming error';
        controller.enqueue(encoder.encode(`\n\n[Error: ${msg}]`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Transfer-Encoding': 'chunked',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  });
}

/**
 * Non-streaming single Claude call. Returns full text.
 */
export async function callClaude(
  messages: MessageParam[],
  system: string,
  maxTokens = 1024
): Promise<string> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  });
  return msg.content[0].type === 'text' ? msg.content[0].text : '';
}
