/**
 * Domain エラー階層
 *
 * DomainError (abstract)
 *   └── TodoTitleInvalidError  - タイトルのバリデーション違反
 */

export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    // V8 以外でもスタックトレースを正しく保持するため
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class TodoTitleInvalidError extends DomainError {
  readonly code = "TODO_TITLE_INVALID" as const;

  constructor(reason: string) {
    super(`タイトルが不正です: ${reason}`);
  }
}
