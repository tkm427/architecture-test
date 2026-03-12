/**
 * Application エラー基底クラス
 *
 * UseCase が返す失敗値はすべてこのクラスのサブクラス。
 * Domain エラーを受け取り、Application 層の言葉に変換して伝播させる。
 */
export abstract class ApplicationError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
