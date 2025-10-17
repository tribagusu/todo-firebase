export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
};

export type CreateTodoInput = {
  title: string;
};

export type UpdateTodoInput = Partial<Pick<Todo, "title" | "completed">>;
