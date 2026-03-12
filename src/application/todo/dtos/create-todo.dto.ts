/**
 * CreateTodoDto
 *
 * UseCase への入力データ。バリデーションロジックは持たない純粋なデータ構造。
 * バリデーションは Value Object の create() 内で行われる。
 */
export interface CreateTodoDto {
  readonly title: string;
}
