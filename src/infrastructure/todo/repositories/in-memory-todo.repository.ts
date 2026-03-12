import { ok, type Result } from "@domain/shared/result";
import { type Todo } from "@domain/todo/entities/todo.entity";
import { type DomainError } from "@domain/todo/errors/todo.domain-error";
import { type ITodoRepository } from "@domain/todo/repositories/todo.repository.interface";

/**
 * InMemoryTodoRepository
 *
 * ITodoRepository のモック実装。
 * Map<string, Todo> をストアとして使い、メモリ上で CRUD を行う。
 *
 * - テスト・開発環境での利用を想定
 * - 実際の DB 実装と差し替えても UseCase は一切変更不要（依存性逆転の原則）
 */
export class InMemoryTodoRepository implements ITodoRepository {
  private readonly store = new Map<string, Todo>();

  async findAll(): Promise<Result<readonly Todo[], DomainError>> {
    return ok([...this.store.values()]);
  }

  async save(todo: Todo): Promise<Result<void, DomainError>> {
    this.store.set(todo.id, todo);
    return ok(undefined);
  }

  /** テスト用: ストアをリセットする */
  clear(): void {
    this.store.clear();
  }

  /** テスト用: 現在のストアのサイズを返す */
  size(): number {
    return this.store.size;
  }
}
