import { auth } from "./firebase";
import type { CreateTodoInput, Todo, UpdateTodoInput } from "./schemas";

// These are API client to manage

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // get the currently authenticated Firebase user (or null if not logged in)
  const user = auth.currentUser;
  const token = user ? await user.getIdToken() : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...init,
    headers: {
      ...headers,
      ...init?.headers,
    },
    body: init?.body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return (await res.json()) as T;
}

export const todoApi = {
  async list(): Promise<Todo[]> {
    return request<Todo[]>("/api/todos");
  },
  async create(input: CreateTodoInput): Promise<Todo> {
    return request<Todo>("/api/todos", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async update(id: string, input: UpdateTodoInput): Promise<Todo> {
    return request<Todo>(`/api/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  async remove(id: string): Promise<{ id: string }> {
    return request<{ id: string }>(`/api/todos/${id}`, { method: "DELETE" });
  },
  async bulkRemove(ids: string[]): Promise<{ ids: string[] }> {
    return request<{ ids: string[] }>("/api/todos", {
      method: "DELETE",
      body: JSON.stringify({ ids }),
    });
  },
};
