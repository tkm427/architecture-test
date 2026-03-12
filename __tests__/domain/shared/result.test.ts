import { ok, err, isOk, isErr, type Result } from "@domain/shared/result";

describe("Result", () => {
  describe("ok()", () => {
    it("ok フラグが true になる", () => {
      const result = ok(42);
      expect(result.ok).toBe(true);
    });

    it("value が保持される", () => {
      const result = ok("hello");
      if (result.ok) {
        expect(result.value).toBe("hello");
      }
    });

    it("オブジェクトも保持できる", () => {
      const data = { id: "1", name: "test" };
      const result = ok(data);
      if (result.ok) {
        expect(result.value).toEqual(data);
      }
    });
  });

  describe("err()", () => {
    it("ok フラグが false になる", () => {
      const result = err(new Error("失敗"));
      expect(result.ok).toBe(false);
    });

    it("error が保持される", () => {
      const error = new Error("テストエラー");
      const result = err(error);
      if (!result.ok) {
        expect(result.error).toBe(error);
        expect(result.error.message).toBe("テストエラー");
      }
    });
  });

  describe("isOk()", () => {
    it("成功の Result に対して true を返す", () => {
      const result: Result<number, Error> = ok(1);
      expect(isOk(result)).toBe(true);
    });

    it("失敗の Result に対して false を返す", () => {
      const result: Result<number, Error> = err(new Error("失敗"));
      expect(isOk(result)).toBe(false);
    });

    it("型ガードとして機能する", () => {
      const result: Result<string, Error> = ok("value");
      if (isOk(result)) {
        // TypeScript がこのブロック内で result.value: string と推論できる
        const value: string = result.value;
        expect(value).toBe("value");
      }
    });
  });

  describe("isErr()", () => {
    it("失敗の Result に対して true を返す", () => {
      const result: Result<number, Error> = err(new Error("失敗"));
      expect(isErr(result)).toBe(true);
    });

    it("成功の Result に対して false を返す", () => {
      const result: Result<number, Error> = ok(1);
      expect(isErr(result)).toBe(false);
    });

    it("型ガードとして機能する", () => {
      const error = new Error("テストエラー");
      const result: Result<string, Error> = err(error);
      if (isErr(result)) {
        // TypeScript がこのブロック内で result.error: Error と推論できる
        const e: Error = result.error;
        expect(e.message).toBe("テストエラー");
      }
    });
  });
});
