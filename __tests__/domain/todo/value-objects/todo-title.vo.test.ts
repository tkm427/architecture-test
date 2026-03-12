import { TodoTitle } from "@domain/todo/value-objects/todo-title.vo";
import { TodoTitleInvalidError } from "@domain/todo/errors/todo.domain-error";

describe("TodoTitle", () => {
  describe("create()", () => {
    it("有効なタイトルで成功する", () => {
      const result = TodoTitle.create("Buy groceries");
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.value).toBe("Buy groceries");
      }
    });

    it("1文字のタイトルで成功する（境界値）", () => {
      const result = TodoTitle.create("a");
      expect(result.ok).toBe(true);
    });

    it("100文字のタイトルで成功する（境界値）", () => {
      const result = TodoTitle.create("a".repeat(100));
      expect(result.ok).toBe(true);
    });

    it("空文字列で失敗する", () => {
      const result = TodoTitle.create("");
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoTitleInvalidError);
        expect(result.error.code).toBe("TODO_TITLE_INVALID");
      }
    });

    it("101文字で失敗する（境界値）", () => {
      const result = TodoTitle.create("a".repeat(101));
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(TodoTitleInvalidError);
      }
    });
  });

  describe("equals()", () => {
    it("同じ文字列の TodoTitle は等しい", () => {
      const a = TodoTitle.create("test");
      const b = TodoTitle.create("test");
      if (a.ok && b.ok) {
        expect(a.value.equals(b.value)).toBe(true);
      }
    });

    it("異なる文字列の TodoTitle は等しくない", () => {
      const a = TodoTitle.create("test1");
      const b = TodoTitle.create("test2");
      if (a.ok && b.ok) {
        expect(a.value.equals(b.value)).toBe(false);
      }
    });
  });

  describe("value ゲッター", () => {
    it("生の文字列値を返す", () => {
      const result = TodoTitle.create("Hello World");
      if (result.ok) {
        expect(result.value.value).toBe("Hello World");
      }
    });
  });
});
