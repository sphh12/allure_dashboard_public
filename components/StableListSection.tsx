"use client";

import { Component, createRef, type ReactNode } from "react";

// 목록이 짧아져도 보던 화면이 밀리지 않게 잡아 주는 구역.
//
// 필터로 목록이 줄면 문서도 짧아진다. 이때 스크롤이 새 문서 끝보다 아래에 있으면 브라우저가
// 스크롤을 끌어올려서, 방금 누른 필터 버튼이 화면 아래로 내려가고 위쪽 그래프가 밀려 들어온다.
// 그래서 새 목록으로 바뀌기 직전에 "지금 스크롤을 지키는 데 필요한 만큼"만 최소 높이를 준다.
// 화면을 채우고 남는 목록이면 0 이고, 다음에 목록이 바뀔 때 다시 계산한다.
//
// 클래스 컴포넌트인 이유 — 화면이 바뀌기 "직전"에 불리는 getSnapshotBeforeUpdate 는 함수
// 컴포넌트에 없다. useLayoutEffect 는 바뀐 뒤라 이미 스크롤이 끌려 올라가 있다.
export default class StableListSection extends Component<{ className?: string; children: ReactNode }> {
  private ref = createRef<HTMLElement>();

  getSnapshotBeforeUpdate() {
    const el = this.ref.current;
    if (el) {
      const doc = document.documentElement;
      const viewport = Math.max(window.innerHeight, doc.clientHeight);
      // 스크롤을 건드리지 않고 문서가 줄어들 수 있는 여유 (1px 은 소수점 반올림 몫)
      const spare = Math.max(0, doc.scrollHeight - viewport - window.scrollY - 1);
      const keep = window.scrollY > 0 ? el.getBoundingClientRect().height - spare : 0;
      el.style.minHeight = `${Math.max(0, keep)}px`;
    }
    return null;
  }

  // getSnapshotBeforeUpdate 는 이 함수와 짝으로만 쓸 수 있다(React 규칙)
  componentDidUpdate() {}

  render() {
    return (
      <section ref={this.ref} className={this.props.className}>
        {this.props.children}
      </section>
    );
  }
}
