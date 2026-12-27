import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url(),
});

// Referências literais: o Next só embute no bundle do navegador variáveis NEXT_PUBLIC_ escritas assim
export const env = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
