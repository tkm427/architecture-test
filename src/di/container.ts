import { InMemoryTodoRepository } from "@infrastructure/todo/repositories/in-memory-todo.repository";
import { CreateTodoUseCase } from "@application/todo/use-cases/create-todo.use-case";
import { ListTodosUseCase } from "@application/todo/use-cases/list-todos.use-case";

/**
 * 軽量 DI コンテナ
 *
 * 依存性逆転の原則 (DIP) を実現するための仕組み:
 *
 *   ┌─ route.ts ─────────────────────────────────────┐
 *   │  container.resolve("createTodo")  ← 具体クラスを知らない │
 *   └────────────────────────────────────────────────┘
 *                         ↓
 *   ┌─ Container (ここ) ──────────────────────────────┐
 *   │  "createTodo" → new CreateTodoUseCase(repo)    │
 *   │  "listTodos"  → new ListTodosUseCase(repo)     │
 *   │  repo         → new InMemoryTodoRepository()   │
 *   │  ※ 具体クラスを知っている唯一の場所             │
 *   └────────────────────────────────────────────────┘
 *                         ↓
 *   ┌─ UseCase ───────────────────────────────────────┐
 *   │  constructor(repo: ITodoRepository)  ← インターフェースに依存 │
 *   └────────────────────────────────────────────────┘
 *
 * InMemoryTodoRepository を本物の DB 実装に差し替える場合は
 * createContainer() 内の1行だけ変更すればよい。
 */
export class Container {
  private readonly registry = new Map<string, unknown>();

  register<T>(key: string, instance: T): void {
    this.registry.set(key, instance);
  }

  /**
   * @throws Error キーが未登録の場合
   */
  resolve<T>(key: string): T {
    const instance = this.registry.get(key);
    if (instance === undefined) {
      throw new Error(`[DI] '${key}' が未登録です`);
    }
    return instance as T;
  }

  get size(): number {
    return this.registry.size;
  }
}

/**
 * createContainer: 依存関係のバインディング
 *
 * 「インターフェース → 具体クラス」の対応を定義する唯一の場所。
 * route.ts はこの関数を呼ぶだけで、InMemoryTodoRepository 等を
 * 直接 import する必要がない。
 */
export function createContainer(): Container {
  const container = new Container();

  // Infrastructure: 具体的なリポジトリ実装を生成
  // ここを DatabaseTodoRepository に変えるだけで全層に反映される
  const todoRepository = new InMemoryTodoRepository();

  // Application: UseCase にリポジトリをコンストラクタ注入
  // UseCase 側は ITodoRepository（インターフェース）にしか依存していない
  container.register("createTodo", new CreateTodoUseCase(todoRepository));
  container.register("listTodos", new ListTodosUseCase(todoRepository));

  return container;
}
