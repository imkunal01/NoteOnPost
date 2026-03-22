import type { AuthUser, Note } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || data?.error || "Request failed");
  }

  return data as T;
}

export async function registerUser(email: string, password: string) {
  return request<{ ok: boolean; message: string; user: AuthUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function loginUser(email: string, password: string) {
  return request<{ ok: boolean; message: string; token: string; user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchNotes(token: string, q = "") {
  const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return request<{ ok: boolean; count: number; notes: Note[] }>(`/api/notes${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function createNote(token: string, title: string, content: string) {
  return request<{ ok: boolean; note: Note }>("/api/notes", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title, content }),
  });
}

export async function updateNote(token: string, id: number, title: string, content: string) {
  return request<{ ok: boolean; note: Note }>(`/api/notes/${id}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title, content }),
  });
}

export async function deleteNote(token: string, id: number) {
  return request<{ ok: boolean; message: string }>(`/api/notes/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}
