"use client";

import { useTodos } from "@ui/hooks/useTodos";
import { TodoForm } from "@ui/components/TodoForm";

/**
 * TodoList
 *
 * useTodos フックからデータを取得し、一覧と作成フォームを描画する。
 * ローディング・エラー状態のハンドリングもここで行う。
 */
export function TodoList(): JSX.Element {
  const { todos, loading, error, createTodo } = useTodos();

  return (
    <div>
      <h1>Todo リスト</h1>

      <TodoForm onSubmit={createTodo} />

      {loading && (
        <p role="status" aria-live="polite">
          読み込み中...
        </p>
      )}

      {error !== null && !loading && (
        <p role="alert" style={{ color: "red" }}>
          エラー: {error}
        </p>
      )}

      {!loading && error === null && (
        <ul aria-label="Todo一覧">
          {todos.length === 0 ? (
            <li>Todo がまだありません。追加してみましょう！</li>
          ) : (
            todos.map((todo) => (
              <li key={todo.id}>
                <span>{todo.title}</span>
                <time dateTime={todo.createdAt}>
                  {new Date(todo.createdAt).toLocaleString("ja-JP")}
                </time>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
