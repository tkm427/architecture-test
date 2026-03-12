/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import { TodoList } from "@ui/components/TodoList";
import { useTodos } from "@ui/hooks/useTodos";

// useTodos フックをモック
jest.mock("@ui/hooks/useTodos");
const mockUseTodos = useTodos as jest.MockedFunction<typeof useTodos>;

const makeUseTodosReturn = (overrides: Partial<ReturnType<typeof useTodos>> = {}): ReturnType<typeof useTodos> => ({
  todos: [],
  loading: false,
  error: null,
  createTodo: jest.fn(),
  refresh: jest.fn(),
  ...overrides,
});

describe("TodoList", () => {
  beforeEach(() => {
    mockUseTodos.mockReset();
  });

  it("ローディング中は読み込み中メッセージを表示する", () => {
    mockUseTodos.mockReturnValue(makeUseTodosReturn({ loading: true }));

    render(<TodoList />);

    expect(screen.getByRole("status")).toHaveTextContent("読み込み中...");
  });

  it("エラーがあるときエラーメッセージを表示する", () => {
    mockUseTodos.mockReturnValue(
      makeUseTodosReturn({ error: "取得に失敗しました", loading: false })
    );

    render(<TodoList />);

    expect(screen.getByRole("alert")).toHaveTextContent("エラー: 取得に失敗しました");
  });

  it("Todo が空のとき空状態のメッセージを表示する", () => {
    mockUseTodos.mockReturnValue(makeUseTodosReturn({ todos: [] }));

    render(<TodoList />);

    expect(screen.getByText("Todo がまだありません。追加してみましょう！")).toBeInTheDocument();
  });

  it("Todo のリストを表示する", () => {
    mockUseTodos.mockReturnValue(
      makeUseTodosReturn({
        todos: [
          { id: "1", title: "Buy milk", createdAt: new Date().toISOString() },
          { id: "2", title: "Read book", createdAt: new Date().toISOString() },
        ],
      })
    );

    render(<TodoList />);

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getByText("Read book")).toBeInTheDocument();
  });

  it("Todo の数だけリストアイテムが表示される", () => {
    mockUseTodos.mockReturnValue(
      makeUseTodosReturn({
        todos: [
          { id: "1", title: "Todo 1", createdAt: new Date().toISOString() },
          { id: "2", title: "Todo 2", createdAt: new Date().toISOString() },
          { id: "3", title: "Todo 3", createdAt: new Date().toISOString() },
        ],
      })
    );

    render(<TodoList />);

    const listItems = screen.getAllByRole("listitem");
    expect(listItems).toHaveLength(3);
  });

  it("タイトルと作成フォームが表示される", () => {
    mockUseTodos.mockReturnValue(makeUseTodosReturn());

    render(<TodoList />);

    expect(screen.getByRole("heading", { name: "Todo リスト" })).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
  });
});
