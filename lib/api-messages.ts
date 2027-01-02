import { isApiError } from "@/lib/api-error";

const GENERIC = "Something went wrong. Please try again.";

/** Erro de rede (API fora do ar, CORS, sem internet) não chega como ApiError. */
export function getErrorMessage(error: unknown, fallback = GENERIC): string {
  if (isApiError(error)) {
    return error.status >= 500 ? GENERIC : error.message || fallback;
  }
  if (error instanceof TypeError) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  return fallback;
}

/**
 * Desafio de MFA que não serve mais (expirou, já foi usado ou errou códigos demais): nenhum código
 * resolve, só um novo login. É o único 400 da API com essa mensagem.
 */
export function isChallengeExpired(error: unknown): boolean {
  return isApiError(error, 400) && error.message.startsWith("MFA token is expired");
}
