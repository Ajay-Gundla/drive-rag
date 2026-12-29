// Any OpenAI-compatible chat API. Retries when the service is busy.
export const createLlm = ({ apiKey, baseUrl, model, delay = 2000 }) => async (system, user) => {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      signal: AbortSignal.timeout(60000),
    });
    if (res.ok) return (await res.json()).choices[0].message.content.trim();
    if (![429, 500, 503].includes(res.status) || attempt === 4)
      throw new Error(`LLM error ${res.status}: ${await res.text()}`);
    await new Promise(r => setTimeout(r, delay * 2 ** (attempt - 1)));
  }
};
