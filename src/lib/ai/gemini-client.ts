import { GEMINI_CONFIG, getGeminiApiKey } from "@/lib/ai/gemini-config";

export type GeminiErrorCode =
  | "API_KEY_MISSING"
  | "RATE_LIMIT_OR_QUOTA"
  | "INVALID_API_KEY"
  | "TIMEOUT"
  | "INVALID_RESPONSE"
  | "API_ERROR";

export type GeminiCallResult<T> =
  | { ok: true; data: T; modelUsed: string }
  | {
      ok: false;
      code: GeminiErrorCode;
      message: string;
      retryable: boolean;
    };

interface GeminiApiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
    finishReason?: string;
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

function classifyHttpError(status: number, rawMessage: string): {
  code: GeminiErrorCode;
  message: string;
  retryable: boolean;
} {
  const lower = rawMessage.toLowerCase();
  if (
    status === 429 ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return {
      code: "RATE_LIMIT_OR_QUOTA",
      message:
        "Kuota atau batas permintaan Gemini API (Free Tier) sementara tercapai. Silakan tunggu beberapa saat sebelum mencoba lagi.",
      retryable: false,
    };
  }

  if (status === 401 || status === 403 || lower.includes("api key")) {
    return {
      code: "INVALID_API_KEY",
      message:
        "Konfigurasi GEMINI_API_KEY tidak valid atau belum memiliki akses ke model yang dipilih.",
      retryable: false,
    };
  }

  return {
    code: "API_ERROR",
    message: "Layanan Gemini AI sedang mengalami gangguan sementara. Silakan coba lagi nanti.",
    retryable: status >= 500,
  };
}

async function executeGeminiRequest(params: {
  model: string;
  body: Record<string, unknown>;
}): Promise<GeminiCallResult<string>> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      ok: false,
      code: "API_KEY_MISSING",
      message:
        "GEMINI_API_KEY belum dikonfigurasi pada environment server (.env.local / Secrets).",
      retryable: false,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_CONFIG.timeoutMs);

  try {
    const endpoint = `${GEMINI_CONFIG.apiBaseUrl}/${encodeURIComponent(params.model)}:generateContent`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(params.body),
      signal: controller.signal,
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as GeminiApiResponse | null;

    if (!response.ok) {
      const errMsg = payload?.error?.message ?? `HTTP ${response.status}`;
      const classified = classifyHttpError(response.status, errMsg);
      return { ok: false, ...classified };
    }

    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return {
        ok: false,
        code: "INVALID_RESPONSE",
        message: "Gemini tidak mengembalikan respons teks yang valid.",
        retryable: true,
      };
    }

    return { ok: true, data: text, modelUsed: params.model };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        code: "TIMEOUT",
        message: "Permintaan ke Gemini AI melebihi batas waktu tunggu.",
        retryable: true,
      };
    }
    return {
      ok: false,
      code: "API_ERROR",
      message: "Gagal terhubung ke layanan Gemini AI.",
      retryable: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function generateGeminiStructuredJson<T>(params: {
  model?: string;
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Record<string, unknown>;
  parse: (raw: unknown) => T;
}): Promise<GeminiCallResult<T>> {
  const model = params.model ?? GEMINI_CONFIG.models.riskAnalysis;
  const result = await executeGeminiRequest({
    model,
    body: {
      systemInstruction: {
        parts: [{ text: params.systemInstruction }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: params.userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: GEMINI_CONFIG.tokenLimits.riskAnalysisMaxOutputTokens,
        responseMimeType: "application/json",
        responseSchema: params.responseSchema,
      },
    },
  });

  if (!result.ok) {
    return result;
  }

  try {
    const parsedJson = JSON.parse(result.data) as unknown;
    const validated = params.parse(parsedJson);
    return { ok: true, data: validated, modelUsed: result.modelUsed };
  } catch {
    return {
      ok: false,
      code: "INVALID_RESPONSE",
      message: "Format JSON hasil analisis Gemini tidak sesuai skema yang diharapkan.",
      retryable: true,
    };
  }
}

export async function generateGeminiChatReply(params: {
  model?: string;
  systemInstruction: string;
  history: Array<{ role: "user" | "model"; text: string }>;
  userMessage: string;
}): Promise<GeminiCallResult<string>> {
  const model = params.model ?? GEMINI_CONFIG.models.projectChat;
  const contents = [
    ...params.history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: "user",
      parts: [{ text: params.userMessage }],
    },
  ];

  return executeGeminiRequest({
    model,
    body: {
      systemInstruction: {
        parts: [{ text: params.systemInstruction }],
      },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: GEMINI_CONFIG.tokenLimits.projectChatMaxOutputTokens,
      },
    },
  });
}
