export type AuthUser = {
  id: number;
  email: string;
  created_at?: string;
};

export type Note = {
  id: number;
  user_id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type ApiError = {
  ok?: boolean;
  message?: string;
  error?: string;
};
