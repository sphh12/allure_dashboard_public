// 필터 주소(쿼리)를 만드는 순수 함수. 화면에서는 components/useFilterNav.ts 가 쓴다.

// 값이 있으면 넣고, 비었으면 뺀다
export function setParam(params: URLSearchParams, key: string, value: string) {
  if (value) params.set(key, value);
  else params.delete(key);
}

// 콤마로 여러 개 고르는 필터(status·platform)에서 하나를 켜거나 끈다
export function toggleParam(params: URLSearchParams, key: string, value: string) {
  const cur = (params.get(key) ?? "").split(",").filter(Boolean);
  setParam(params, key, (cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]).join(","));
}

// 필터를 모두 지운다
export function clearParams(params: URLSearchParams) {
  for (const key of [...params.keys()]) params.delete(key);
}

// 다음 주소의 쿼리를 만든다.
//  - base: 마지막으로 요청한 쿼리. 화면에 반영된 주소가 아니다 — 응답이 늦으면 둘이 다르다
//  - typed: 입력칸에 쳤지만 아직 검색하지 않은 글자(없으면 null). 함께 실어야 다른 필터를 눌러도 안 사라진다
export function nextQuery(base: string, typed: string | null, edit?: (params: URLSearchParams) => void): string {
  const params = new URLSearchParams(base);
  if (typed !== null) setParam(params, "q", typed);
  edit?.(params);
  return params.toString();
}
