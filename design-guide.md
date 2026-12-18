# 마커(MARKER) 디자인 가이드

> **중요한 건 짚어주고, 정답만 정확히 찍다**

## 브랜드와 UX 원칙

- **인지 부하 최소화:** 화면은 문제 풀이에 필요한 정보와 행동을 우선한다. 장식적인 움직임과 뻔한 AI 그라데이션은 사용하지 않는다.
- **숫자 안정성:** 타이머, 점수, 문항 번호처럼 자주 변하는 숫자에는 `font-variant-numeric: tabular-nums`를 적용해 폭 변화로 인한 흔들림을 방지한다.
- **키보드 우선, 입력 안전:** 단축키는 화면에 명시하고, `input`, `textarea`, `select`, `contenteditable` 요소에 포커스가 있거나 IME 조합 중일 때는 전역 단축키를 실행하지 않는다. 브라우저/운영체제 예약 조합을 가로채지 않는다. 단축키가 입력창의 정상 입력과 충돌하지 않게 한다.
- **명확한 상태:** 선택·소거·북마크·저장 상태를 색만으로 구분하지 않고 텍스트나 아이콘 등 보조 표시도 함께 제공한다.
- **접근 가능한 대비:** 일반 텍스트는 배경과 최소 4.5:1, 큰 텍스트와 UI 경계·아이콘은 최소 3:1 대비를 목표로 한다(WCAG 2.2 AA). 대비가 부족한 형광펜 색은 본문 텍스트 색으로 사용하지 말고, 강조 배경으로 쓸 때는 충분한 대비의 전경색을 지정한다. 실제 구현 시 각 상태의 조합을 다시 측정한다.

## 테마 토큰

테마는 루트 요소의 `data-theme` 값으로 선택한다. 아래 핵심 토큰은 모든 테마에서 CSS 변수로 제공한다. `--color-muted`, `--color-border`, `--color-focus` 등 파생 토큰을 추가할 때도 동일한 대비 원칙을 지킨다.

```css
:root,
[data-theme="original"] {
  color-scheme: light;
  --color-background: #F7F5F0;
  --color-card: #FFFFFF;
  --color-text: #141413;
  --color-primary: #1D4ED8;
  --color-highlight: #F59E0B;
}

[data-theme="forest"] {
  color-scheme: light;
  --color-background: #F2F5F1;
  --color-card: #FFFFFF;
  --color-text: #111C15;
  --color-primary: #15803D;
  --color-highlight: #65A30D;
}

[data-theme="mono"] {
  color-scheme: light;
  --color-background: #FAFAFA;
  --color-card: #FFFFFF;
  --color-text: #09090B;
  --color-primary: #18181B;
  --color-highlight: #E11D48;
}

[data-theme="dark"] {
  color-scheme: dark;
  --color-background: #0F1115;
  --color-card: #171A21;
  --color-text: #F3F4F6;
  --color-primary: #60A5FA;
  --color-highlight: #FBBF24;
}
```

| 테마 ID | 이름 | 배경 | 카드 | 텍스트 | 포인트 | 형광펜 |
| --- | --- | --- | --- | --- | --- | --- |
| `original` | 마커 오리지널 | `#F7F5F0` | `#FFFFFF` | `#141413` | `#1D4ED8` | `#F59E0B` |
| `forest` | 독서실 포레스트 | `#F2F5F1` | `#FFFFFF` | `#111C15` | `#15803D` | `#65A30D` |
| `mono` | 스튜디오 모노 | `#FAFAFA` | `#FFFFFF` | `#09090B` | `#18181B` | `#E11D48` |
| `dark` | 야간 집중 다크 | `#0F1115` | `#171A21` | `#F3F4F6` | `#60A5FA` | `#FBBF24` |

형광펜은 기본적으로 텍스트 위 반투명 강조에 사용한다. 단색 강조 배경으로 표시할 경우 배경색 위에 기본 텍스트를 그대로 얹지 말고, 대비가 확인된 텍스트 색을 사용한다. 포인트 색도 작은 텍스트나 아이콘에 사용할 때 실제 테마 배경과의 대비를 확인한다.

## 마커 필기 규칙

- **풀이 모드 / 마커 모드 분리:** 풀이 모드에서는 문제와 선택지의 클릭·텍스트 선택을 보장한다. 마커 모드에서만 필기 캔버스 입력을 받는다. 오버레이는 비활성 상태에서 `pointer-events: none`, 활성 상태에서만 `pointer-events: auto`로 전환한다.
- **도구 3종:** 형광펜(`highlighter`), 볼펜(`pen`), 화이트 암기 테이프(`whiteout`). 도구별 색과 굵기를 보존한다.
- **획 단위 지우개:** 지우개는 픽셀을 문지르는 방식이 아니라 선택한 획 전체를 제거한다.
- **화이트 엿보기 토글:** 화이트 테이프를 잠시 숨겨 가려진 내용을 확인하고 다시 덮을 수 있게 한다. 토글은 원본 획 데이터를 파괴하지 않는다.
- **창 크기 대응:** 획 좌표는 캔버스 크기에 대한 `0~1` 정규화 좌표로 저장하고, 그릴 때 현재 크기로 환산한다.
