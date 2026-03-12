import { ok, err, type Result } from "@domain/shared/result";
import { type ITodoRepository } from "@domain/todo/repositories/todo.repository.interface";
import {
  type TodoResponseDto,
  toResponseDto,
} from "@application/todo/dtos/todo-response.dto";
import { type ApplicationError } from "@application/shared/application-error";
import { TodoRepositoryApplicationError } from "@application/todo/errors/todo.application-error";

/**
 * ListTodosUseCase
 *
 * 全 Todo を取得し、DTO の配列として返す。
 * 作成日時の昇順（古い順）でソートする。
 */
export class ListTodosUseCase {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(): Promise<Result<readonly TodoResponseDto[], ApplicationError>> {
    const findResult = await this.todoRepository.findAll();
    if (!findResult.ok) {
      return err(
        new TodoRepositoryApplicationError(findResult.error.message)
      );
    }

    const dtos = findResult.value
      .slice() // readonly 配列をソートするためコピー
      .sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
      )
      .map(toResponseDto);

    return ok(dtos);
  }
}
