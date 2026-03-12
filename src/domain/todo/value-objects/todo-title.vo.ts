import { z } from "zod";
import { ok, err, type Result } from "@domain/shared/result";
import { TodoTitleInvalidError } from "@domain/todo/errors/todo.domain-error";

const titleSchema = z
  .string()
  .min(1, "タイトルは1文字以上必要です")
  .max(100, "タイトルは100文字以内にしてください");

/**
 * TodoTitle Value Object
 *
 * - コンストラクタは private: 必ず create() ファクトリを経由する
 * - Zod で不変条件 (invariant) を検証し、違反なら err() を返す
 * - イミュータブル: 一度生成した値は変更できない
 */
export class TodoTitle {
  private constructor(private readonly _value: string) {}

  static create(raw: string): Result<TodoTitle, TodoTitleInvalidError> {
    const parsed = titleSchema.safeParse(raw);
    if (!parsed.success) {
      const reason = parsed.error.errors.map((e) => e.message).join(", ");
      return err(new TodoTitleInvalidError(reason));
    }
    return ok(new TodoTitle(parsed.data));
  }

  get value(): string {
    return this._value;
  }

  equals(other: TodoTitle): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
