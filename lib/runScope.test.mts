// lib/runScope.ts 단위 테스트 — tsx로 실행(npm test), 실패 시 throw
import assert from "node:assert";
import { filterByStatus } from "./runScope";

const runs = ["pass", "fail", "broken", "pass", "fail", "broken", "pass"].map((status, id) => ({ id, status }));

// 추이 · Pass Rate by Date 는 상태 필터만 적용한다
assert.strictEqual(filterByStatus(runs, undefined), runs, "상태를 안 고르면 같은 배열");
assert.strictEqual(filterByStatus(runs, ""), runs, "빈 값도 같은 배열");
assert.deepStrictEqual(filterByStatus(runs, "fail").map((r) => r.id), [1, 4], "고른 상태만");
assert.deepStrictEqual(filterByStatus(runs, "pass,broken").map((r) => r.id), [0, 2, 3, 5, 6], "쉼표로 여러 상태");
assert.deepStrictEqual(filterByStatus(runs, "skip"), [], "없는 상태면 빈 배열");

console.log("PASS: lib/runScope");
