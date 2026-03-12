import { redirect } from "next/navigation";

/**
 * ルートページ: /todos にリダイレクト
 */
export default function RootPage(): never {
  redirect("/todos");
}
