import { type Result } from "@domain/shared/result";
import { type Todo } from "@domain/todo/entities/todo.entity";
import { type DomainError } from "@domain/todo/errors/todo.domain-error";

/**
 * ITodoRepository インターフェース
 *
 * - Domain 層に定義し、Infrastructure 層が実装する (依存性逆転の原則)
 * - すべての操作は Promise<Result<...>> を返す
 *   → 非同期 I/O に対応しつつ、エラーを型で表現する
 */
export interface ITodoRepository {
  /** 全 Todo を取得する */
  findAll(): Promise<Result<readonly Todo[], DomainError>>;

  /** Todo を保存する（新規作成） */
  save(todo: Todo): Promise<Result<void, DomainError>>;
}
