/**
 * 현재 위치 마커의 나는 부엉이 — 직접 그린 벡터다(이미지 파일 대신 SVG 라 어느 배율에서도 또렷하고
 * 번들이 가볍다). 옆모습 비행 자세: 오른쪽을 보고 날며, 날개 한 장(.owl-wing)이 어깨에서 젓는다.
 * 젓는 각도·활공은 지도 문서(kakaoMapHtml)의 키프레임이 준다 — 여기서는 모양만 정의한다.
 */
export const OWL_MARKER_SVG: string = [
  '<svg class="owl-fly" width="56" height="45" viewBox="0 0 125 100">',
  '<path d="M26,64 L8,56 L12,67 L6,74 L24,73 Z" fill="#7a5638"/>',
  '<ellipse cx="58" cy="60" rx="28" ry="25" fill="#96704f"/>',
  '<ellipse cx="64" cy="66" rx="19" ry="16" fill="#f6e3c5"/>',
  '<path d="M55,60 q4,4 8,0" stroke="#e2c79f" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  '<path d="M62,68 q4,4 8,0" stroke="#e2c79f" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  '<circle cx="88" cy="41" r="22" fill="#96704f"/>',
  '<path d="M73,26 L70,10 L84,21 Z" fill="#7a5638"/>',
  '<path d="M99,23 L106,10 L107,26 Z" fill="#7a5638"/>',
  '<circle cx="94" cy="43" r="15" fill="#f6e3c5"/>',
  '<circle cx="96" cy="40" r="8.5" fill="#fff"/>',
  '<circle cx="98.5" cy="41" r="4.3" fill="#2b2018"/>',
  '<circle cx="100.2" cy="39.2" r="1.5" fill="#fff"/>',
  '<path d="M107,47 L118,51 L107,55 Z" fill="#f2a154"/>',
  '<path d="M54,82 q6,5 12,0 l-2,6 q-4,3 -8,0 Z" fill="#6d4a33"/>',
  '<g class="owl-wing">',
  '<path d="M62,52 C52,32 32,20 19,25 C18,38 30,51 46,56 C41,62 45,69 52,67 C60,63 62,57 63,53 Z" fill="#7a5638"/>',
  '<path d="M60,52 C51,37 36,28 26,30 C26,39 36,49 48,53 Z" fill="#a07a58"/>',
  '</g>',
  '</svg>',
].join("");
