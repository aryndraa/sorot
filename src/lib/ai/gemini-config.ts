/**
 * Centralized Google Gemini API configuration for SOROT.
 * Models and token budgets are separated from implementation so they can be
 * updated via environment variables without modifying service code.
 */
export const GEMINI_CONFIG = {
  apiBaseUrl: "https://generativelanguage.googleapis.com/v1beta/models",
  models: {
    // Active Google AI Studio Free Tier Flash-Lite model (low latency & token efficient)
    riskAnalysis: process.env.GEMINI_RISK_MODEL?.trim() || "gemini-3.5-flash-lite",
    projectChat: process.env.GEMINI_CHAT_MODEL?.trim() || "gemini-3.5-flash-lite",
  },
  promptVersions: {
    riskAnalysis: "risk-v1.0",
    projectChat: "chat-v1.0",
  },
  timeoutMs: 20_000,
  tokenLimits: {
    riskAnalysisMaxOutputTokens: 900,
    projectChatMaxOutputTokens: 550,
  },
  batchLimits: {
    defaultBatchSize: 2,
    maxBatchSize: 3,
  },
} as const;

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}
