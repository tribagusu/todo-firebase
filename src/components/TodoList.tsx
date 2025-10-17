"use client";

import { useState } from "react";
import type { Todo } from "../lib/schemas";

export function TodoList({
  todos,
  onToggle,
  onDelete,
  onEdit,
}: {
  todos: Todo[];
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}) {
  return (
    <div className="list">
      {todos.map((t) => (
        <TodoListItem
          key={t.id}
          todo={t}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

function TodoListItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
}: {
  todo: Todo;
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  function submitEdit() {
    const trimmed = title.trim();
    if (!trimmed || trimmed === todo.title) {
      setIsEditing(false);
      setTitle(todo.title);
      return;
    }
    onEdit(todo.id, trimmed);
    setIsEditing(false);
  }

  return (
    <div className="todoItem">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={(e) => onToggle(todo.id, e.target.checked)}
        aria-label={`Mark ${todo.title} ${
          todo.completed ? "active" : "completed"
        }`}
      />
      {isEditing ? (
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={submitEdit}
          onKeyDown={(e) => e.key === "Enter" && submitEdit()}
          autoFocus
        />
      ) : (
        <div
          className={`todoTitle ${todo.completed ? "done" : ""}`}
          onDoubleClick={() => setIsEditing(true)}
        >
          {todo.title}
        </div>
      )}
      <button className="btn secondary" onClick={() => setIsEditing((s) => !s)}>
        {isEditing ? "Save" : "Edit"}
      </button>
      <button className="btn danger" onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </div>
  );
}
