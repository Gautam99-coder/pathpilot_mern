const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
const RETIRED_GROQ_MODELS = new Set(['llama-3.3-70b-versatile']);

export const getGroqModel = () => {
  const configuredModel = process.env.GROQ_MODEL?.trim();
  if (!configuredModel || RETIRED_GROQ_MODELS.has(configuredModel)) return DEFAULT_GROQ_MODEL;
  return configuredModel;
};

export const callGroqChat = async ({
  messages,
  temperature = 0.4,
  maxTokens = 2048,
  jsonMode = false,
  timeoutMs = 30000
}) => {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    const error = new Error('GROQ_API_KEY is not configured on the server. Add it to backend/.env and restart the backend.');
    error.status = 503;
    error.code = 'GROQ_NOT_CONFIGURED';
    throw error;
  }

  const model = getGroqModel();
  const payload = {
    model,
    temperature,
    max_tokens: maxTokens,
    messages
  };
  if (model.startsWith('openai/gpt-oss-')) {
    payload.reasoning_effort = 'low';
    payload.include_reasoning = false;
  }
  if (jsonMode) {
    payload.response_format = { type: 'json_object' };
  }

  let response;
  try {
    response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (cause) {
    const error = new Error(
      cause?.name === 'TimeoutError'
        ? 'AI service timed out. Please try again with fewer items.'
        : 'Could not reach the Groq AI service.'
    );
    error.status = 504;
    error.code = 'GROQ_NETWORK_ERROR';
    throw error;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error?.message || `Groq API request failed (HTTP ${response.status}).`);
    error.status = response.status >= 400 && response.status < 600 ? response.status : 502;
    error.code = 'GROQ_API_ERROR';
    throw error;
  }

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    const error = new Error('Groq returned an empty response.');
    error.status = 502;
    error.code = 'GROQ_EMPTY_RESPONSE';
    throw error;
  }

  return { content, model, usage: data?.usage || null };
};

export const callGroqJson = async (options) => {
  const result = await callGroqChat({ ...options, jsonMode: true });
  try {
    const parsed = JSON.parse(result.content);
    return { data: parsed, model: result.model, usage: result.usage };
  } catch {
    const error = new Error('Groq returned malformed JSON. Please retry generation.');
    error.status = 502;
    error.code = 'GROQ_MALFORMED_JSON';
    throw error;
  }
};
