"use client";

import { useState, useEffect, useCallback } from "react";
import { type TodoResponseDto } from "@application/todo/dtos/todo-response.dto";

interface UseTodosState {
  todos: readonly TodoResponseDto[];
  loading: boolean;
  error: string | null;
}

interface UseTodosReturn extends UseTodosState {
  createTodo: (title: string) => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * useTodos フック
 *
 * - 初回マウント時に GET /api/todos を実行して一覧を取得
 * - createTodo() で POST /api/todos を実行し、成功後に一覧を再取得
 * - エラーは error ステートに文字列として保持し、UI で表示できるようにする
 */
export function useTodos(): UseTodosReturn {
  const [state, setState] = useState<UseTodosState>({
    todos: [],
    loading: true,
    error: null,
  });

  const fetchTodos = useCallback(async (): Promise<void> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const res = await fetch("/api/todos");
      if (!res.ok) {
        const body = await res.json() as { error?: { message?: string } };
        throw new Error(body.error?.message ?? `HTTP ${res.status}`);
      }
      const todos = await res.json() as TodoResponseDto[];
      setState({ todos, loading: false, error: null });
    } catch (e) {
      const message = e instanceof Error ? e.message : "不明なエラーが発生しました";
      setState((prev) => ({ ...prev, loading: false, error: message }));
    }
  }, []);

  const createTodo = useCallback(async (title: string): Promise<void> => {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      const body = await res.json() as { error?: { message?: string } };
      throw new Error(body.error?.message ?? `HTTP ${res.status}`);
    }

    // 作成成功後に一覧を再取得
    await fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    void fetchTodos();
  }, [fetchTodos]);

  return {
    ...state,
    createTodo,
    refresh: fetchTodos,
  };
}
