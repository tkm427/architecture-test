"use client";

import { useState, type FormEvent } from "react";

interface TodoFormProps {
  onSubmit: (title: string) => Promise<void>;
}

/**
 * TodoForm
 *
 * 新規 Todo を作成するフォームコンポーネント。
 * - クライアントサイドで簡易バリデーション（空文字チェック）
 * - 送信中は ボタンを disabled にして二重送信を防ぐ
 * - エラーはコンポーネント内部の state で管理し、フォームに表示
 */
export function TodoForm({ onSubmit }: TodoFormProps): JSX.Element {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      setError("タイトルを入力してください");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(trimmed);
      setTitle("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "作成に失敗しました";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="新しい Todo を入力..."
        disabled={submitting}
        aria-label="Todoのタイトル"
        maxLength={100}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "追加中..." : "追加"}
      </button>
      {error !== null && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}
    </form>
  );
}
