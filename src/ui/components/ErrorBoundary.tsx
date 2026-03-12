"use client";

import { Component, type ReactNode, type ErrorInfo } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

/**
 * ErrorBoundary
 *
 * React のレンダリング中に発生した予期しないエラーをキャッチし、
 * クラッシュ画面の代わりにフォールバック UI を表示する。
 *
 * ※ 関数コンポーネントでは componentDidCatch を使えないため、
 *    クラスコンポーネントで実装する。
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: unknown): State {
    const message = error instanceof Error ? error.message : "不明なエラー";
    return { hasError: true, errorMessage: message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // 本番環境では Sentry 等に送信する
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div role="alert" style={{ padding: "1rem", color: "red" }}>
            <p>エラーが発生しました: {this.state.errorMessage}</p>
            <button onClick={() => this.setState({ hasError: false, errorMessage: "" })}>
              再試行
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
