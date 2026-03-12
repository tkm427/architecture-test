import { ok, err, type Result } from "@domain/shared/result";
import { Todo } from "@domain/todo/entities/todo.entity";
import { TodoTitle } from "@domain/todo/value-objects/todo-title.vo";
import { type ITodoRepository } from "@domain/todo/repositories/todo.repository.interface";
import { type CreateTodoDto } from "@application/todo/dtos/create-todo.dto";
import {
  type TodoResponseDto,
  toResponseDto,
} from "@application/todo/dtos/todo-response.dto";
import { type ApplicationError } from "@application/shared/application-error";
import {
  TodoValidationApplicationError,
  TodoRepositoryApplicationError,
} from "@application/todo/errors/todo.application-error";

/**
 * CreateTodoUseCase
 *
 * 1. DTO からタイトルの Value Object を生成（バリデーション）
 * 2. 一意な ID を付与して Todo エンティティを生成
 * 3. リポジトリに保存
 * 4. 保存した Todo の DTO を返す
 *
 * 失敗は Result 型で返し、例外を throw しない。
 */
export class CreateTodoUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(
    dto: CreateTodoDto
  ): Promise<Result<TodoResponseDto, ApplicationError>> {
    // Value Object でタイトルを検証
    const titleResult = TodoTitle.create(dto.title);
    if (!titleResult.ok) {
      return err(new TodoValidationApplicationError(titleResult.error.message));
    }

    // エンティティ生成（ID は crypto.randomUUID() で採番）
    const todo = Todo.create(crypto.randomUUID(), titleResult.value);

    // リポジトリに保存
    const saveResult = await this.todoRepository.save(todo);
    if (!saveResult.ok) {
      return err(
        new TodoRepositoryApplicationError(saveResult.error.message)
      );
    }

    return ok(toResponseDto(todo));
  }
}
