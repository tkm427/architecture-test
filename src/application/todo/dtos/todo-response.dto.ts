import { type Todo } from "@domain/todo/entities/todo.entity";

/**
 * TodoResponseDto
 *
 * UseCase の出力データ。Domain エンティティをシリアライズ可能な形に変換する。
 * UI 層や API ハンドラはこの DTO を受け取り、直接 JSON として返すことができる。
 */
export interface TodoResponseDto {
  readonly id: string;
  readonly title: string;
  readonly createdAt: string; // ISO 8601 文字列
}

/** Todo エンティティを TodoResponseDto に変換するマッパー */
export function toResponseDto(todo: Todo): TodoResponseDto {
  return {
    id: todo.id,
    title: todo.title.value,
    createdAt: todo.createdAt.toISOString(),
  };
}
