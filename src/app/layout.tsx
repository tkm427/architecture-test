import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Todo App - レイヤードアーキテクチャ サンプル",
  description:
    "Next.js + TypeScript + レイヤードアーキテクチャ + DI コンテナ + Result 型 の模範例",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="ja">
      <body style={{ fontFamily: "system-ui, sans-serif", maxWidth: "640px", margin: "2rem auto", padding: "0 1rem" }}>
        {children}
      </body>
    </html>
  );
}
