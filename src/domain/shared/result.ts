/**
 * Result 型: 成功 (ok) または失敗 (err) を型安全に表現する。
 * 例外を throw せず、失敗を戻り値として扱うことで
 * エラーパスをコンパイル時に強制させる。
 */

export type Result<T, E extends Error = Error> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

/** 成功を生成するファクトリ関数 */
export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

/** 失敗を生成するファクトリ関数 */
export function err<E extends Error>(error: E): Result<never, E> {
  return { ok: false, error };
}

/** Result が成功かどうかを型ガードで判定 */
export function isOk<T, E extends Error>(
  result: Result<T, E>
): result is { readonly ok: true; readonly value: T } {
  return result.ok;
}

/** Result が失敗かどうかを型ガードで判定 */
export function isErr<T, E extends Error>(
  result: Result<T, E>
): result is { readonly ok: false; readonly error: E } {
  return !result.ok;
}
