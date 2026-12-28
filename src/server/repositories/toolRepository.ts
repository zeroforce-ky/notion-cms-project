export interface ToolRepository {
  // 검증 전의 원본 값을 반환한다. 검증은 Service가 맡는다
  findPublished: () => Promise<unknown[]>;
}
