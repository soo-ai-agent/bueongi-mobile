/**
 * 현재 위치 마커의 활공하는 부엉이 — 직접 그린 벡터다(이미지 파일 대신 SVG 라 어느 배율에서도
 * 또렷하고 번들이 가볍다). 몸은 오른쪽으로 활공하고 머리는 정면을 본다(부엉이 목 회전) —
 * 큰 두 눈·귀깃·갈고리 부리가 정면에 있어야 부엉이임이 한눈에 읽힌다.
 * 날개는 앞(.owl-wing)·뒤(.owl-wing-back) 두 장이고, 젓는 각도·활공은 지도 문서의 키프레임이 준다.
 */
export const OWL_MARKER_SVG: string = [
  '<svg class="owl-fly" width="60" height="44" viewBox="0 0 135 100">',
  '<g class="owl-wing-back">',
  '<path d="M68,52 C58,42 40,38 26,44 C36,54 54,58 66,57 Z" fill="#63432b"/>',
  '</g>',
  '<path d="M34,68 L12,66 L18,72 L12,80 L32,76 Z" fill="#7a5638"/>',
  '<ellipse cx="60" cy="62" rx="30" ry="20" fill="#96704f" transform="rotate(-10 60 62)"/>',
  '<ellipse cx="70" cy="66" rx="17" ry="13" fill="#f6e3c5" transform="rotate(-10 70 66)"/>',
  '<path d="M64,63 q4,4 8,0" stroke="#e2c79f" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  '<path d="M70,70 q4,4 8,0" stroke="#e2c79f" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  '<path d="M60,79 q6,4 12,0 l-2,5 q-4,3 -8,0 Z" fill="#6d4a33"/>',
  '<circle cx="98" cy="40" r="22" fill="#96704f"/>',
  '<path d="M83,25 L79,9 L94,20 Z" fill="#7a5638"/>',
  '<path d="M111,21 L118,8 L119,25 Z" fill="#7a5638"/>',
  '<circle cx="90" cy="41" r="11.5" fill="#f6e3c5"/>',
  '<circle cx="106" cy="41" r="11.5" fill="#f6e3c5"/>',
  '<circle cx="90" cy="41" r="7.7" fill="#fff"/>',
  '<circle cx="106" cy="41" r="7.7" fill="#fff"/>',
  '<circle cx="91" cy="42" r="3.9" fill="#2b2018"/>',
  '<circle cx="107" cy="42" r="3.9" fill="#2b2018"/>',
  '<circle cx="92.4" cy="40.4" r="1.4" fill="#fff"/>',
  '<circle cx="108.4" cy="40.4" r="1.4" fill="#fff"/>',
  '<path d="M98,47 L101.5,52 L98,56 L94.5,52 Z" fill="#f2a154"/>',
  '<g class="owl-wing">',
  '<path d="M64,50 C56,36 36,26 16,30 C20,40 34,50 48,55 L44,57 L54,58 L50,61 L60,60 L57,64 C63,63 66,57 66,52 Z" fill="#7a5638"/>',
  '<path d="M62,50 C54,40 38,32 24,33 C29,41 44,50 56,53 Z" fill="#c19a72"/>',
  '</g>',
  '</svg>',
].join("");
