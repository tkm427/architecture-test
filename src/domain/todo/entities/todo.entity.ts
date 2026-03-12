import { type TodoTitle } from "@domain/todo/value-objects/todo-title.vo";

/**
 * Todo エンティティ（集約ルート）
 *
 * - id: string (UUID) - ドメインオブジェクト同士の同一性はIDで判断
 * - title: TodoTitle Value Object
 * - createdAt: 作成日時
 *
 * ※ 今回は Create + List のみのスコープなので、
 *    状態変化メソッド（complete, updateTitle 等）は持たない
 */
export class Todo {
  private constructor(
    private readonly _id: string,
    private readonly _title: TodoTitle,
    private readonly _createdAt: Date
  ) {}

  /** ファクトリメソッド: 新規 Todo を生成する */
  static create(id: string, title: TodoTitle, createdAt?: Date): Todo {
    return new Todo(id, title, createdAt ?? new Date());
  }

  /** 既存データから Todo を再構成する（リポジトリ用） */
  static reconstruct(id: string, title: TodoTitle, createdAt: Date): Todo {
    return new Todo(id, title, createdAt);
  }

  get id(): string {
    return this._id;
  }

  get title(): TodoTitle {
    return this._title;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  /** 同一性チェック: ID で比較 */
  equals(other: Todo): boolean {
    return this._id === other._id;
  }
}
