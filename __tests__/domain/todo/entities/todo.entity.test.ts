import { Todo } from "@domain/todo/entities/todo.entity";
import { TodoTitle } from "@domain/todo/value-objects/todo-title.vo";

const makeTitle = (raw = "Test Todo") => {
  const result = TodoTitle.create(raw);
  if (!result.ok) throw new Error("テスト用タイトル生成失敗");
  return result.value;
};

describe("Todo エンティティ", () => {
  describe("create()", () => {
    it("id, title, createdAt を持つ Todo を生成する", () => {
      const id = "test-id-1";
      const title = makeTitle("Buy groceries");
      const before = new Date();
      const todo = Todo.create(id, title);
      const after = new Date();

      expect(todo.id).toBe(id);
      expect(todo.title.equals(title)).toBe(true);
      expect(todo.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
      expect(todo.createdAt.getTime()).toBeLessThanOrEqual(after.getTime());
    });

    it("createdAt を指定できる", () => {
      const createdAt = new Date("2024-01-01T00:00:00Z");
      const todo = Todo.create("id", makeTitle(), createdAt);
      expect(todo.createdAt).toEqual(createdAt);
    });
  });

  describe("reconstruct()", () => {
    it("永続化データから Todo を再構成する", () => {
      const id = "restored-id";
      const title = makeTitle("Restored todo");
      const createdAt = new Date("2024-06-15T12:00:00Z");

      const todo = Todo.reconstruct(id, title, createdAt);

      expect(todo.id).toBe(id);
      expect(todo.title.equals(title)).toBe(true);
      expect(todo.createdAt).toEqual(createdAt);
    });
  });

  describe("equals()", () => {
    it("同じ ID の Todo は等しい", () => {
      const title = makeTitle();
      const a = Todo.create("same-id", title);
      const b = Todo.create("same-id", makeTitle("Different title"));
      expect(a.equals(b)).toBe(true);
    });

    it("異なる ID の Todo は等しくない", () => {
      const title = makeTitle();
      const a = Todo.create("id-1", title);
      const b = Todo.create("id-2", title);
      expect(a.equals(b)).toBe(false);
    });
  });
});
