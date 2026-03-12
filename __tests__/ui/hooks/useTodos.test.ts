/**
 * @jest-environment jsdom
 */
import { renderHook, act, waitFor } from "@testing-library/react";
import { useTodos } from "@ui/hooks/useTodos";

const sampleTodos = [
  { id: "1", title: "First", createdAt: new Date().toISOString() },
  { id: "2", title: "Second", createdAt: new Date().toISOString() },
];

// fetch のモック
const mockFetch = jest.fn();
global.fetch = mockFetch;

const mockSuccessResponse = (data: unknown, status = 200) =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  } as Response);

describe("useTodos", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  describe("初期ロード", () => {
    it("初期状態は loading: true", () => {
      mockFetch.mockReturnValue(new Promise(() => {})); // 永遠に pending
      const { result } = renderHook(() => useTodos());
      expect(result.current.loading).toBe(true);
    });

    it("GET /api/todos が成功したとき todos が設定される", async () => {
      mockFetch.mockReturnValue(mockSuccessResponse(sampleTodos));

      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.todos).toHaveLength(2);
      expect(result.current.error).toBeNull();
    });

    it("GET /api/todos が失敗したとき error が設定される", async () => {
      mockFetch.mockReturnValue(
        mockSuccessResponse({ error: { message: "サーバーエラー" } }, 500)
      );

      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe("サーバーエラー");
      expect(result.current.todos).toHaveLength(0);
    });

    it("ネットワークエラーのとき error が設定される", async () => {
      mockFetch.mockRejectedValue(new Error("Network Error"));

      const { result } = renderHook(() => useTodos());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe("Network Error");
    });
  });

  describe("createTodo()", () => {
    it("POST が成功したとき todos が再取得される", async () => {
      // 1回目の GET（初期ロード）→ 2回目の GET（createTodo 後の再取得）
      mockFetch
        .mockReturnValueOnce(mockSuccessResponse([]))
        .mockReturnValueOnce(mockSuccessResponse({ id: "new", title: "New" }))
        .mockReturnValueOnce(mockSuccessResponse(sampleTodos));

      const { result } = renderHook(() => useTodos());

      await waitFor(() => expect(result.current.loading).toBe(false));

      await act(async () => {
        await result.current.createTodo("New Todo");
      });

      expect(result.current.todos).toHaveLength(2);
    });

    it("POST が失敗したとき Error を throw する", async () => {
      mockFetch
        .mockReturnValueOnce(mockSuccessResponse([]))
        .mockReturnValueOnce(
          mockSuccessResponse({ error: { message: "バリデーション失敗" } }, 400)
        );

      const { result } = renderHook(() => useTodos());
      await waitFor(() => expect(result.current.loading).toBe(false));

      await expect(
        act(async () => {
          await result.current.createTodo("Bad");
        })
      ).rejects.toThrow("バリデーション失敗");
    });
  });
});
