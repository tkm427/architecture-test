import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createContainer } from "@di/container";
import { type CreateTodoUseCase } from "@application/todo/use-cases/create-todo.use-case";
import { type ListTodosUseCase } from "@application/todo/use-cases/list-todos.use-case";
import { TodoValidationApplicationError } from "@application/todo/errors/todo.application-error";

// ── DI ────────────────────────────────────────────────
// route.ts は具体クラス（InMemoryTodoRepository 等）を知らない。
// createContainer() が「インターフェース → 具体クラス」の解決を担う。
const container = createContainer();

// ── バリデーションスキーマ ────────────────────────────
const createTodoSchema = z.object({
  title: z
    .string({ required_error: "title は必須です" })
    .min(1, "title は1文字以上必要です")
    .max(100, "title は100文字以内にしてください"),
});

// ── エラーレスポンスヘルパー ─────────────────────────
const errorJson = (code: string, message: string, status: number): Response =>
  NextResponse.json({ error: { code, message } }, { status });

// ── Route Handlers ────────────────────────────────────

export async function GET(_request: NextRequest): Promise<Response> {
  const useCase = container.resolve<ListTodosUseCase>("listTodos");
  const result = await useCase.execute();

  if (!result.ok) {
    return errorJson("INTERNAL_ERROR", "予期しないエラーが発生しました", 500);
  }

  return NextResponse.json(result.value, { status: 200 });
}

export async function POST(request: NextRequest): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  const parsed = createTodoSchema.safeParse(body);

  if (!parsed.success) {
    const message = parsed.error.errors.map((e) => e.message).join(", ");
    return errorJson("VALIDATION_ERROR", message, 400);
  }

  const useCase = container.resolve<CreateTodoUseCase>("createTodo");
  const result = await useCase.execute({ title: parsed.data.title });

  if (!result.ok) {
    if (result.error instanceof TodoValidationApplicationError) {
      return errorJson("VALIDATION_ERROR", result.error.message, 400);
    }
    return errorJson("INTERNAL_ERROR", "予期しないエラーが発生しました", 500);
  }

  return NextResponse.json(result.value, { status: 201 });
}
