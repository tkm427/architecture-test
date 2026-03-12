import { ErrorBoundary } from "@ui/components/ErrorBoundary";
import { TodoList } from "@ui/components/TodoList";

/**
 * /todos ページ
 *
 * ErrorBoundary で TodoList をラップし、
 * レンダリング中の予期しないエラーをキャッチする。
 */
export default function TodosPage(): JSX.Element {
  return (
    <ErrorBoundary>
      <TodoList />
    </ErrorBoundary>
  );
}
