import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/lib/api-error";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Erros 4xx são respostas definitivas da API: repetir não muda o resultado
        retry: (failureCount, error) => !(isApiError(error) && error.status < 500) && failureCount < 2,
      },
    },
  });
}
