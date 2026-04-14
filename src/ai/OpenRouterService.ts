// OpenRouter service - client for LLM inference via OpenRouter
//
// WARNING: The API key (INK_OPENROUTER_API_KEY) is embedded into the client
// bundle at build time and visible in browser DevTools. Only use a scoped,
// low-privilege, rate-limited key. For production, route calls through a
// backend proxy that holds the secret server-side.

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{ type: 'text'; text: string } | { type: 'image'; source: { type: 'url'; url: string } }>;
}

export interface JsonSchema {
  name: string;
  strict?: boolean;
  schema: Record<string, unknown>;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  /** JSON mode: 'json' for unstructured JSON, or a json_schema for structured output. */
  responseFormat?: 'json' | { type: 'json_schema'; jsonSchema: JsonSchema };
}

const DEFAULT_MODEL = 'openai/gpt-4o';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

/**
 * Send a chat completion request via OpenRouter using REST API.
 * Bypasses SDK limitations with content block arrays.
 */
export async function chatCompletion(
  messages: ChatMessage[],
  options: ChatOptions = {},
): Promise<string> {
  const apiKey = import.meta.env.INK_OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error(
      'INK_OPENROUTER_API_KEY is not set. ' +
      'Add it to your .env.local file (see .env.example).'
    );
  }

  // Convert our ChatMessage format to OpenAI-compatible format
  const convertedMessages = messages.map(msg => {
    if (typeof msg.content === 'string') {
      return {
        role: msg.role,
        content: msg.content,
      };
    }

    // Convert content array to OpenAI format
    return {
      role: msg.role,
      content: msg.content.map(block => {
        if (block.type === 'text') {
          return { type: 'text', text: block.text };
        }
        if (block.type === 'image') {
          return {
            type: 'image_url',
            image_url: { url: block.source.url },
          };
        }
        return block;
      }),
    };
  });

  // Build response format
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let responseFormatBody: any = undefined;
  if (options.responseFormat === 'json') {
    responseFormatBody = { type: 'json_object' };
  } else if (options.responseFormat && 'jsonSchema' in options.responseFormat) {
    responseFormatBody = {
      type: 'json_schema',
      json_schema: options.responseFormat.jsonSchema,
    };
  }

  const body = {
    model: options.model ?? DEFAULT_MODEL,
    messages: convertedMessages,
    stream: false,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens,
    ...(responseFormatBody && { response_format: responseFormatBody }),
  };

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': import.meta.env.INK_OPENROUTER_SITE_URL || window.location.origin,
      'X-Title': import.meta.env.INK_OPENROUTER_SITE_NAME || 'Ink Playground',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`OpenRouter API error: ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content?.toString() ?? '';
}

/**
 * Convenience: send a chat request and parse the response as JSON.
 */
export async function chatCompletionJSON<T = unknown>(
  messages: ChatMessage[],
  options: ChatOptions = {},
): Promise<T> {
  const raw = await chatCompletion(messages, {
    ...options,
    responseFormat: options.responseFormat ?? 'json',
  });
  return JSON.parse(raw) as T;
}

/**
 * Check whether the OpenRouter API key is configured.
 */
export function isOpenRouterConfigured(): boolean {
  return !!import.meta.env.INK_OPENROUTER_API_KEY;
}
