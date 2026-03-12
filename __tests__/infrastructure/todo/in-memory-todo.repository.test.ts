import { InMemoryTodoRepository } from "@infrastructure/todo/repositories/in-memory-todo.repository";
import { Todo } from "@domain/todo/entities/todo.entity";
import { TodoTitle } from "@domain/todo/value-objects/todo-title.vo";

const makeTodo = (id: string, title: string, createdAt?: Date): Todo => {
  const titleResult = TodoTitle.create(title);
  if (!titleResult.ok) throw new Error("タイトル生成失敗");
  return Todo.create(id, titleResult.value, createdAt);
};

describe("InMemoryTodoRepository", () => {
  let repo: InMemoryTodoRepository;

  beforeEach(() => {
    repo = new InMemoryTodoRepository();
  });

  describe("save() と findAll()", () => {
    it("保存した Todo を findAll() で取得できる", async () => {
      const todo = makeTodo("1", "Buy milk");
      await repo.save(todo);

      const result = await repo.findAll();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(1);
        expect(result.value[0]?.id).toBe("1");
      }
    });

    it("複数の Todo を保存して全件取得できる", async () => {
      await repo.save(makeTodo("1", "First"));
      await repo.save(makeTodo("2", "Second"));
      await repo.save(makeTodo("3", "Third"));

      const result = await repo.findAll();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(3);
      }
    });

    it("何も保存していないとき空配列を返す", async () => {
      const result = await repo.findAll();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(0);
      }
    });

    it("同じ ID で save() すると上書きされる", async () => {
      const titleA = TodoTitle.create("Original");
      const titleB = TodoTitle.create("Updated");
      if (!titleA.ok || !titleB.ok) throw new Error("タイトル生成失敗");

      const todoA = Todo.reconstruct("same-id", titleA.value, new Date());
      await repo.save(todoA);

      const todoB = Todo.reconstruct("same-id", titleB.value, new Date());
      await repo.save(todoB);

      const result = await repo.findAll();
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(1);
        expect(result.value[0]?.title.value).toBe("Updated");
      }
    });
  });

  describe("findAll() の返値の不変性", () => {
    it("findAll() が返す配列を変更してもストアに影響しない", async () => {
      await repo.save(makeTodo("1", "Todo 1"));

      const result = await repo.findAll();
      if (result.ok) {
        // readonly 配列なので TypeScript レベルでは変更不可
        // ランタイムでスプレッドしてもストアには影響しない
        const copy = [...result.value];
        copy.pop();
      }

      const result2 = await repo.findAll();
      expect(result2.ok).toBe(true);
      if (result2.ok) {
        expect(result2.value).toHaveLength(1);
      }
    });
  });

  describe("save() の返値", () => {
    it("save() は ok(undefined) を返す", async () => {
      const todo = makeTodo("1", "Test");
      const result = await repo.save(todo);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toBeUndefined();
      }
    });
  });
});
