// lib/filterParams.ts 단위 테스트 — tsx로 실행(npm test), 실패 시 throw
import assert from "node:assert";
import { clearParams, nextQuery, setParam, toggleParam, formatDateInput } from "./filterParams";

const eq = (actual: string, expected: string, name: string) =>
  assert.strictEqual(decodeURIComponent(actual), expected, name);

// 1) 켜고 끄기 — 다른 필터는 그대로 둔다
eq(nextQuery("", null, (p) => toggleParam(p, "status", "fail")), "status=fail", "켜기");
eq(nextQuery("status=fail&platform=ios", null, (p) => toggleParam(p, "status", "broken")), "status=fail,broken&platform=ios", "하나 더 켜기");
eq(nextQuery("status=fail,broken", null, (p) => toggleParam(p, "status", "fail")), "status=broken", "하나 끄기");
eq(nextQuery("status=fail&q=a", null, (p) => toggleParam(p, "status", "fail")), "q=a", "마지막 하나를 끄면 키도 없앤다");

// 2) 아직 검색하지 않은 글자는 다른 필터를 눌러도 함께 간다
eq(nextQuery("q=pix", "pixel_6", (p) => toggleParam(p, "status", "fail")), "q=pixel_6&status=fail", "친 글자 + 상태 칩");
eq(nextQuery("status=fail&q=pix", ""), "status=fail", "글자를 다 지우면 q 만 빠진다");
eq(nextQuery("q=pix", null, (p) => setParam(p, "from", "2026-03-01")), "q=pix&from=2026-03-01", "친 글자가 없으면 원래 검색어 유지");

// 3) 모두 지우기 — 친 글자까지 지운다
eq(nextQuery("status=fail&platform=ios&from=2026-03-01", "pixel", clearParams), "", "하나도 남지 않는다");
eq(nextQuery("", "pixel", clearParams), "", "검색하기 전에 지워도 되살아나지 않는다");

// 4) 날짜 칸
eq(formatDateInput("20260301"), "2026-03-01", "숫자만 쳐도 형식을 맞춘다");
eq(formatDateInput("2026-"), "2026", "지우는 중에 - 가 다시 붙지 않는다");
eq(formatDateInput("2026-03-0199"), "2026-03-01", "넘치는 숫자는 버린다");
eq(formatDateInput("2026-1-01", 6), "2026-1-01", "가운데를 고치는 중에는 뒤 숫자를 당겨 오지 않는다");

console.log("PASS: lib/filterParams");
