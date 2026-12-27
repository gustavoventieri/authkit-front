export type ApiResponse<T> = {
  message: string;
  data: T;
};

export type ApiErrorBody = {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
};
