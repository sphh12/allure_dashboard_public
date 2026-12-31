// lib/runScope.ts 단위 테스트 — tsx로 실행(npm test), 실패 시 throw
import assert from "node:assert";
import { filterByStatus, searchMasked } from "./runScope";

const runs = ["pass", "fail", "broken", "pass", "fail", "broken", "pass"].map((status, id) => ({ id, status }));

// 추이 · Pass Rate by Date 는 상태 필터만 적용한다
assert.strictEqual(filterByStatus(runs, undefined), runs, "상태를 안 고르면 같은 배열");
assert.strictEqual(filterByStatus(runs, ""), runs, "빈 값도 같은 배열");
assert.deepStrictEqual(filterByStatus(runs, "fail").map((r) => r.id), [1, 4], "고른 상태만");
assert.deepStrictEqual(filterByStatus(runs, "pass,broken").map((r) => r.id), [0, 2, 3, 5, 6], "쉼표로 여러 상태");
assert.deepStrictEqual(filterByStatus(runs, "skip"), [], "없는 상태면 빈 배열");

// 공개 모드 검색은 마스킹한 값에서만 찾는다
const masked = [
  { timestamp: "20260301_070000", gitBranch: "main", gitCommit: "ab12****", deviceName: "Android Device" },
  { timestamp: "20260302_070000", gitBranch: "main", gitCommit: null, deviceName: "iOS Device" },
];
assert.deepStrictEqual(searchMasked(masked, "android").map((r) => r.timestamp), ["20260301_070000"], "가린 뒤의 이름 · 대소문자 무시");
assert.deepStrictEqual(searchMasked(masked, "20260302").length, 1, "실행 시각");
assert.deepStrictEqual(searchMasked(masked, "pixel"), [], "원본 이름으로는 안 나온다");

console.log("PASS: lib/runScope");
