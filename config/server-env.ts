import { z } from "zod";

const schema = z.object({
  /** URL interna da API, com o context path (ex.: https://olimpo-back.vercel.app/api/v1). */
  API_URL: z.url(),
  /**
   * "Protection Bypass for Automation" do projeto da API no Vercel. Vai no header x-vercel-protection-bypass
   * de cada chamada repassada; vazio quando a API não tem Deployment Protection (ex.: local).
   */
  API_PROTECTION_BYPASS_SECRET: z.string(),
});

let cached: z.infer<typeof schema> | null = null;

/**
 * Só no servidor (proxy.ts): sem o prefixo NEXT_PUBLIC_, estas variáveis nunca vão para o navegador.
 * Não importe em componentes de cliente. Lidas na primeira requisição, não no build.
 */
export function serverEnv() {
  cached ??= schema.parse({
    API_URL: process.env.API_URL,
    API_PROTECTION_BYPASS_SECRET: process.env.API_PROTECTION_BYPASS_SECRET,
  });
  return cached;
}
