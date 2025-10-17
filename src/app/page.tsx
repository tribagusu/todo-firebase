"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TodoList } from "../components/TodoList";
import { TodoInput } from "../components/TodoInput";
import { TodoFilters } from "../components/TodoFilters";
import { todoApi } from "../lib/todoApi";
import { AuthForm } from "../components/AuthForm";
import { useAuth } from "../lib/auth-context";
import type { Todo } from "../lib/schemas";

type Filter = "all" | "active" | "completed";

export default function HomePage() {
  const { user, loading, signOut } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [todosLoading, setTodosLoading] = useState(true);

  // fetch todos whenever user ID changes

  useEffect(() => {
    // reset state when user logs out
    if (!user) {
      setTodos([]);
      setTodosLoading(true);
      return;
    }

    // fetch todos for the current user
    setTodosLoading(true);
    (async () => {
      try {
        const data = await todoApi.list();
        setTodos(data);
      } catch (e) {
        console.error(e);
      } finally {
        setTodosLoading(false);
      }
    })();
  }, [user?.uid]); //re-run when user ID changes (login/logout)

  const shown = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  const remaining = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos]
  );

  async function handleAdd(title: string) {
    const optimistic: Todo = {
      id: `tmp-${Date.now()}`,
      title,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTodos((prev) => [optimistic, ...prev]);
    try {
      const saved = await todoApi.create({ title });
      setTodos((prev) => [
        saved,
        ...prev.filter((t) => t.id !== optimistic.id),
      ]);
    } catch (e) {
      console.error(e);
      setTodos((prev) => prev.filter((t) => t.id !== optimistic.id));
      alert("Failed to add todo. Check API/Firebase.");
    }
  }

  async function handleToggle(id: string, completed: boolean) {
    const prev = todos;
    setTodos((list) =>
      list.map((t) => (t.id === id ? { ...t, completed } : t))
    );
    try {
      await todoApi.update(id, { completed });
    } catch (e) {
      console.error(e);
      setTodos(prev);
      alert("Failed to update todo.");
    }
  }

  async function handleEdit(id: string, title: string) {
    const prev = todos;
    setTodos((list) => list.map((t) => (t.id === id ? { ...t, title } : t)));
    try {
      await todoApi.update(id, { title });
    } catch (e) {
      console.error(e);
      setTodos(prev);
      alert("Failed to update todo.");
    }
  }

  async function handleRemove(id: string) {
    const prev = todos;
    setTodos((list) => list.filter((t) => t.id !== id));
    try {
      await todoApi.remove(id);
    } catch (e) {
      console.error(e);
      setTodos(prev);
      alert("Failed to delete todo.");
    }
  }

  async function handleClearCompleted() {
    const prev = todos;
    const toDelete = prev.filter((t) => t.completed).map((t) => t.id);
    setTodos((list) => list.filter((t) => !t.completed));
    try {
      await todoApi.bulkRemove(toDelete);
    } catch (e) {
      console.error(e);
      setTodos(prev);
      alert("Failed to clear completed.");
    }
  }

  // show loading while checking authentication
  if (loading) {
    return (
      <div className="container">
        <div className="card" style={{ textAlign: "center" }}>
          <p className="muted">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth form if not authenticated
  if (!user) {
    return (
      <div className="container">
        <h1 style={{ textAlign: "center" }}>Firebase Todo</h1>
        <p className="muted" style={{ textAlign: "center" }}>
          Sign in to manage your todos
        </p>
        <div className="spacer" />
        <AuthForm />
      </div>
    );
  }

  // Show todo app if authenticated
  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Firebase Todo</h1>
        <div>
          <span className="muted" style={{ marginRight: "12px" }}>
            {user.email}
          </span>
          <button className="btn secondary" onClick={signOut}>
            Sign Out
          </button>
        </div>
      </div>
      <p className="muted">Your personal todo list</p>

      <div className="spacer" />
      <div className="card">
        <TodoInput onAdd={handleAdd} />
        <div className="spacer" />
        <TodoFilters
          value={filter}
          onChange={setFilter}
          remaining={remaining}
          onClearCompleted={handleClearCompleted}
        />
      </div>

      <div className="spacer" />
      <div className="card">
        {todosLoading ? (
          <p className="muted">Loading todos...</p>
        ) : (
          <TodoList
            todos={shown}
            onToggle={handleToggle}
            onDelete={handleRemove}
            onEdit={handleEdit}
          />
        )}
      </div>
    </div>
  );
}
