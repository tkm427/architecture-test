import { ListTodosUseCase } from "@application/todo/use-cases/list-todos.use-case";
import { type ITodoRepository } from "@domain/todo/repositories/todo.repository.interface";
import { ok, err } from "@domain/shared/result";
import { Todo } from "@domain/todo/entities/todo.entity";
import { TodoTitle } from "@domain/todo/value-objects/todo-title.vo";
import { TodoRepositoryApplicationError } from "@application/todo/errors/todo.application-error";
import { DomainError } from "@domain/todo/errors/todo.domain-error";

// テスト用の Todo ファクトリ
const makeTodo = (id: string, title: string, createdAt: Date): Todo => {
  const titleResult = TodoTitle.create(title);
  if (!titleResult.ok) throw new Error("タイトル生成失敗");
  return Todo.reconstruct(id, titleResult.value, createdAt);
};

class TestDomainError extends DomainError {
  readonly code = "TEST_ERROR" as const;
  constructor() { super("テスト用エラー"); }
}

const makeMockRepo = (): jest.Mocked<ITodoRepository> => ({
  findAll: jest.fn(),
  save: jest.fn(),
});

describe("ListTodosUseCase", () => {
  let useCase: ListTodosUseCase;
  let mockRepo: jest.Mocked<ITodoRepository>;

  beforeEach(() => {
    mockRepo = makeMockRepo();
    useCase = new ListTodosUseCase(mockRepo);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("成功ケース", () => {
    it("空のリストを返す", async () => {
      mockRepo.findAll.mockResolvedValue(ok([]));

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(0);
      }
    });

    it("Todo のリストを DTO に変換して返す", async () => {
      const todos = [
        makeTodo("1", "First", new Date("2024-01-01")),
        makeTodo("2", "Second", new Date("2024-01-02")),
      ];
      mockRepo.findAll.mockResolvedValue(ok(todos));

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(2);
        expect(result.value[0]?.title).toBe("First");
        expect(result.value[1]?.title).toBe("Second");
      }
    });

    it("作成日時の昇順（古い順）でソートされる", async () => {
      // 意図的に新しい順で登録
      const todos = [
        makeTodo("3", "Third", new Date("2024-01-03")),
        makeTodo("1", "First", new Date("2024-01-01")),
        makeTodo("2", "Second", new Date("2024-01-02")),
      ];
      mockRepo.findAll.mockResolvedValue(ok(todos));

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value[0]?.title).toBe("First");
        expect(result.value[1]?.title).toBe("Second");
        expect(result.value[2]?.title).toBe("Third");
      }
    });

    it("DTO に id, title, createdAt が含まれる", async () => {
      const date = new Date("2024-06-15T09:00:00Z");
      const todos = [makeTodo("abc", "My Todo", date)];
      mockRepo.findAll.mockResolvedValue(ok(todos));

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        const dto = result.value[0];
        expect(dto?.id).toBe("abc");
        expect(dto?.title).toBe("My Todo");
        expect(dto?.createdAt).toBe(date.toISOString());
      }
    });
  });

  describe("リポジトリ失敗ケース", () => {
    it("findAll() が失敗したとき TodoRepositoryApplicationError を返す", async () => {
      mockRepo.findAll.mockResolvedValue(err(new TestDomainError()));

      const result = await useCase.execute();

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoRepositoryApplicationError);
        expect(result.error.code).toBe("TODO_REPOSITORY_ERROR");
      }
    });
  });
});
