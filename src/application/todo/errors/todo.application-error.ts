import { ApplicationError } from "@application/shared/application-error";

/** タイトルなどのバリデーション違反 */
export class TodoValidationApplicationError extends ApplicationError {
  readonly code = "TODO_VALIDATION_ERROR" as const;

  constructor(reason: string) {
    super(`Todo のバリデーションに失敗しました: ${reason}`);
  }
}

/** リポジトリ操作中の予期しない失敗 */
export class TodoRepositoryApplicationError extends ApplicationError {
  readonly code = "TODO_REPOSITORY_ERROR" as const;

  constructor(reason: string) {
    super(`データストアの操作に失敗しました: ${reason}`);
  }
}
