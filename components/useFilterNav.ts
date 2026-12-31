"use client";

// 필터를 주소(URL)에 반영하는 공용 훅 — 검색칸·드롭다운·통계 카드·도넛이 함께 쓴다.
//
// 주소는 서버 응답이 온 뒤에야 바뀐다. 그래서 useSearchParams() 만 보고 다음 주소를 만들면
// 응답을 기다리는 사이에 고른 필터가 빠지고, 늦게 도착한 옛 검색 결과가 입력 중인 글자를 덮는다.
// 아직 주소에 없는 값 두 가지를 여기 한 곳에 두고, 모든 컴포넌트가 같은 값을 보게 한다.

import { useEffect, useMemo, useSyncExternalStore, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { clearParams, nextQuery } from "@/lib/filterParams";

let requested: string | null = null; // 이동을 요청했지만 아직 주소에 반영되지 않은 쿼리
let typed: string | null = null; // 입력칸에 쳤지만 아직 검색하지 않은 글자
let timer: ReturnType<typeof setTimeout> | undefined;

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const store = (nextRequested: string | null, nextTyped: string | null) => {
  requested = nextRequested;
  typed = nextTyped;
  listeners.forEach((listener) => listener());
};
// 뒤로/앞으로 가거나 화면을 떠나면 기다리던 것을 모두 버린다
const reset = () => {
  clearTimeout(timer);
  store(null, null);
};

export function useFilterNav() {
  const router = useRouter();
  const landed = useSearchParams().toString(); // 화면에 반영된 쿼리
  const [, startTransition] = useTransition();
  const waiting = useSyncExternalStore(subscribe, () => requested, () => null);
  const query = waiting ?? landed;
  // 지금 고른 필터 — 응답을 기다리는 중이면 요청한 값이라, 누르자마자 표시가 바뀐다
  const params = useMemo(() => new URLSearchParams(query), [query]);

  // 요청한 쿼리가 화면에 반영됐으면 그만 기다린다
  useEffect(() => {
    if (requested === landed) store(null, typed);
  }, [landed, waiting]);

  useEffect(() => {
    window.addEventListener("popstate", reset);
    return () => {
      window.removeEventListener("popstate", reset);
      reset();
    };
  }, []);

  // 필터를 바꿔 이동한다. 아직 검색하지 않은 글자도 함께 보낸다
  const push = (edit?: (params: URLSearchParams) => void) => {
    clearTimeout(timer);
    const next = nextQuery(requested ?? window.location.search, typed, edit);
    store(next, null);
    startTransition(() => router.push(next ? "?" + next : "/", { scroll: false }));
  };

  // 입력칸 글자가 바뀔 때마다 부른다 — 0.3초 멈추면 검색한다.
  // 한글 조합 중에도 미루지 않는다. 마지막 글자는 다음 키를 누를 때까지 계속 "조합 중"이라,
  // 끝나기를 기다리면 "로그인"까지 치고 손을 떼도 검색이 되지 않는다.
  const type = (value: string) => {
    clearTimeout(timer);
    store(requested, value);
    timer = setTimeout(push, 300);
  };

  return { params, push, type, clear: () => push(clearParams) };
}

// 입력칸에 보여 줄, 아직 검색하지 않은 글자(없으면 null).
// useFilterNav 와 나눈 이유 — 합치면 글자를 칠 때마다 그래프까지 다시 그린다.
export const useTypedQuery = () => useSyncExternalStore(subscribe, () => typed, () => null);
