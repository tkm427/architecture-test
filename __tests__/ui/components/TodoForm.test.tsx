/**
 * @jest-environment jsdom
 */
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoForm } from "@ui/components/TodoForm";

describe("TodoForm", () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockReset();
  });

  it("入力フィールドと送信ボタンが表示される", () => {
    render(<TodoForm onSubmit={mockOnSubmit} />);

    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
  });

  it("タイトルを入力して送信すると onSubmit が呼ばれる", async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByRole("textbox"), "Buy groceries");
    await user.click(screen.getByRole("button", { name: "追加" }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith("Buy groceries");
    });
  });

  it("送信後にテキストフィールドがクリアされる", async () => {
    mockOnSubmit.mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "Some todo");
    await user.click(screen.getByRole("button", { name: "追加" }));

    await waitFor(() => {
      expect(input).toHaveValue("");
    });
  });

  it("空のタイトルで送信したとき onSubmit は呼ばれない", async () => {
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("空のタイトルで送信したときエラーメッセージが表示される", async () => {
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(screen.getByRole("alert")).toHaveTextContent("タイトルを入力してください");
  });

  it("onSubmit が失敗したときエラーメッセージが表示される", async () => {
    mockOnSubmit.mockRejectedValue(new Error("サーバーエラー"));
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByRole("textbox"), "Valid title");
    await user.click(screen.getByRole("button", { name: "追加" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("サーバーエラー");
    });
  });

  it("送信中はボタンが disabled になる", async () => {
    // resolve しない Promise で送信中状態を維持
    mockOnSubmit.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();

    render(<TodoForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByRole("textbox"), "Some todo");
    await user.click(screen.getByRole("button", { name: "追加" }));

    await waitFor(() => {
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });
});
