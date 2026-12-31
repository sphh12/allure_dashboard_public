// 메인 대시보드 그래프가 어떤 run 을 대상으로 하는지 정하는 순수 함수.
//
// 규칙: 통계 카드·Status·Platform 그래프는 전체 run 을 보고, 추이·날짜별 그래프는 여기에 상태 필터만 더한다.
// 검색어·날짜·platform 필터는 아래 목록에만 적용한다.

// status 는 URL 값 그대로(쉼표로 여러 개) 받는다. 고른 상태가 없으면 같은 배열을 그대로 돌려준다.
export function filterByStatus<T extends { status: string }>(rows: T[], status: string | undefined): T[] {
  const statuses = status?.split(",").filter(Boolean) ?? [];
  return statuses.length === 0 ? rows : rows.filter((r) => statuses.includes(r.status));
}

// 공개 모드 검색 — 마스킹한 뒤의 값에서 찾는다.
// DB(원본 값)로 찾으면 결과가 나오는지만 봐도 가린 기기 · 브랜치 이름을 맞혀 볼 수 있다.
export function searchMasked<
  T extends { timestamp: string; gitBranch: string | null; gitCommit: string | null; deviceName: string | null },
>(maskedRows: T[], q: string): T[] {
  const word = q.toLowerCase();
  return maskedRows.filter((r) =>
    [r.timestamp, r.gitBranch, r.gitCommit, r.deviceName].some((v) => v?.toLowerCase().includes(word))
  );
}
