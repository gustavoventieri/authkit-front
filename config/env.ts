import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().positive(),
});

// Referências literais: o Next só embute no bundle do navegador variáveis NEXT_PUBLIC_ escritas assim
export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS: process.env.NEXT_PUBLIC_RESEND_COOLDOWN_SECONDS,
});
