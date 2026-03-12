import { CreateTodoUseCase } from "@application/todo/use-cases/create-todo.use-case";
import { type ITodoRepository } from "@domain/todo/repositories/todo.repository.interface";
import { ok, err } from "@domain/shared/result";
import { TodoValidationApplicationError, TodoRepositoryApplicationError } from "@application/todo/errors/todo.application-error";
import { DomainError } from "@domain/todo/errors/todo.domain-error";

// ITodoRepository のモック（jest.fn() で各メソッドを差し替え）
const makeMockRepo = (): jest.Mocked<ITodoRepository> => ({
  findAll: jest.fn(),
  save: jest.fn(),
});

// テスト用のダミー DomainError
class TestDomainError extends DomainError {
  readonly code = "TEST_ERROR" as const;
  constructor() {
    super("テスト用エラー");
  }
}

describe("CreateTodoUseCase", () => {
  let useCase: CreateTodoUseCase;
  let mockRepo: jest.Mocked<ITodoRepository>;

  beforeEach(() => {
    mockRepo = makeMockRepo();
    useCase = new CreateTodoUseCase(mockRepo);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("成功ケース", () => {
    it("有効なタイトルで Todo が作成され DTO が返る", async () => {
      mockRepo.save.mockResolvedValue(ok(undefined));

      const result = await useCase.execute({ title: "Buy groceries" });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.title).toBe("Buy groceries");
        expect(result.value.id).toBeTruthy();
        expect(result.value.createdAt).toBeTruthy();
      }
    });

    it("save() が1回だけ呼ばれる", async () => {
      mockRepo.save.mockResolvedValue(ok(undefined));

      await useCase.execute({ title: "Test" });

      expect(mockRepo.save).toHaveBeenCalledTimes(1);
    });

    it("save() に渡された Todo のタイトルが入力と一致する", async () => {
      mockRepo.save.mockResolvedValue(ok(undefined));

      await useCase.execute({ title: "Specific title" });

      const savedTodo = mockRepo.save.mock.calls[0]?.[0];
      expect(savedTodo?.title.value).toBe("Specific title");
    });
  });

  describe("バリデーション失敗ケース", () => {
    it("空文字タイトルで TodoValidationApplicationError を返す", async () => {
      const result = await useCase.execute({ title: "" });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoValidationApplicationError);
        expect(result.error.code).toBe("TODO_VALIDATION_ERROR");
      }
      // バリデーション失敗時は save() を呼ばない
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it("101文字タイトルで TodoValidationApplicationError を返す", async () => {
      const result = await useCase.execute({ title: "a".repeat(101) });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoValidationApplicationError);
      }
      expect(mockRepo.save).not.toHaveBeenCalled();
    });
  });

  describe("リポジトリ失敗ケース", () => {
    it("save() が失敗したとき TodoRepositoryApplicationError を返す", async () => {
      mockRepo.save.mockResolvedValue(err(new TestDomainError()));

      const result = await useCase.execute({ title: "Valid title" });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoRepositoryApplicationError);
        expect(result.error.code).toBe("TODO_REPOSITORY_ERROR");
      }
    });
  });
});
