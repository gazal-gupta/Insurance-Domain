import { z } from "zod";

// UC4 runs against a local model by default (no paid API dependency) and
// switches to Gemini for "live" testing via LLM_PROVIDER=gemini. Both paths
// return the same shape so lib/underwriting-workbench/agents/run.ts doesn't
// need to know which one is active.
export const LLM_PROVIDER = process.env.UC4_LLM_PROVIDER ?? "ollama";

export const OLLAMA_HOST = process.env.OLLAMA_HOST ?? "http://localhost:11434";
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "llama3.1:8b";
// Scanned survey pages need a vision model; llama3.1 is text-only.
export const OLLAMA_VISION_MODEL = process.env.OLLAMA_VISION_MODEL ?? "llava:latest";

export interface LlmCallResult {
  text: string;
  totalTokens: number;
}

async function callOllama(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>
): Promise<LlmCallResult> {
  const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput },
      ],
      // Ollama enforces this JSON schema on the output directly — same
      // guarantee Gemini's responseJsonSchema gives us.
      format: z.toJSONSchema(schema),
      options: { temperature: 0 },
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return {
    text: data.message?.content ?? "",
    totalTokens: (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0),
  };
}

async function callGemini(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  modelIndex: number
): Promise<LlmCallResult> {
  const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
  const model = GEMINI_MODEL_CHAIN[Math.min(modelIndex, GEMINI_MODEL_CHAIN.length - 1)];
  const response = await gemini.models.generateContent({
    model,
    contents: [{ role: "user", parts: [{ text: userInput }] }],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(schema),
      temperature: 0,
    },
  });
  return {
    text: response.text ?? "",
    totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
  };
}

export function isTransientLlmError(err: unknown): boolean {
  return /\b(429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|ECONNREFUSED|fetch failed)\b/i.test(
    String(err)
  );
}

// modelIndex only applies to Gemini — lets run.ts advance through
// GEMINI_MODEL_CHAIN on transient 429/503s instead of retrying the same
// overloaded model, mirroring UC1's fallback behavior.
export async function callLlm(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  modelIndex = 0
): Promise<LlmCallResult> {
  if (LLM_PROVIDER === "gemini") {
    return callGemini(systemPrompt, userInput, schema, modelIndex);
  }
  return callOllama(systemPrompt, userInput, schema);
}

/**
 * callLlm with transient-error retry that advances through the Gemini model
 * chain (each model has its own free-tier bucket) rather than hammering an
 * exhausted or overloaded one. Callers that write their own audit rows —
 * notably agents/run.ts — implement this inline instead; this helper is for
 * call sites outside the agent runner, such as the survey analyser.
 */
export async function callLlmWithRetry(
  systemPrompt: string,
  userInput: string,
  schema: z.ZodType<unknown>,
  maxAttempts = 5
): Promise<LlmCallResult> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await callLlm(systemPrompt, userInput, schema, attempt);
    } catch (err) {
      lastError = err;
      if (!isTransientLlmError(err)) throw err;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw lastError;
}

/**
 * Text-from-image call used for scanned survey pages, where there is no
 * extractable text layer to chunk. Returns the transcribed page text; the
 * normal chunking/extraction/citation path then runs over that transcript
 * exactly as it would for a digital PDF.
 */
export async function callLlmVision(prompt: string, imagesBase64: string[]): Promise<string> {
  if (LLM_PROVIDER === "gemini") {
    const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL_CHAIN[0],
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            ...imagesBase64.map((data) => ({ inlineData: { data, mimeType: "image/png" } })),
          ],
        },
      ],
      config: { temperature: 0 },
    });
    return response.text ?? "";
  }

  const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_VISION_MODEL,
      messages: [{ role: "user", content: prompt, images: imagesBase64 }],
      options: { temperature: 0 },
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Ollama vision ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

// Unstructured chat reply (no JSON schema enforcement) for the underwriter
// copilot — plain conversational text, not a validated agent output.
// modelIndex advances through the Gemini chain; see callLlmChatWithRetry.
export async function callLlmChat(
  systemPrompt: string,
  history: ChatTurn[],
  modelIndex = 0
): Promise<string> {
  if (LLM_PROVIDER === "gemini") {
    const { gemini, GEMINI_MODEL_CHAIN } = await import("@/lib/gemini");
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL_CHAIN[Math.min(modelIndex, GEMINI_MODEL_CHAIN.length - 1)],
      contents: history.map((t) => ({
        role: t.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: t.content }],
      })),
      config: { systemInstruction: systemPrompt, temperature: 0.2 },
    });
    return response.text ?? "";
  }

  const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        ...history.map((t) => ({ role: t.role, content: t.content })),
      ],
      options: { temperature: 0.2 },
      stream: false,
    }),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

/**
 * callLlmChat with the same model-chain fallback as callLlmWithRetry. Without
 * it a single exhausted Gemini model takes the copilots down even though the
 * chain has other models with their own quota buckets.
 */
export async function callLlmChatWithRetry(
  systemPrompt: string,
  history: ChatTurn[],
  maxAttempts = 5
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const reply = await callLlmChat(systemPrompt, history, attempt);
      if (reply) return reply;
    } catch (err) {
      lastError = err;
      if (!isTransientLlmError(err)) throw err;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (lastError) throw lastError;
  return "";
}
