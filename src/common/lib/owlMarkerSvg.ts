/**
 * 현재 위치 마커의 나는 부엉이 — 직접 그린 벡터다(이미지 파일 대신 SVG 라 어느 배율에서도 또렷하고
 * 번들이 가볍다). 날개는 몸통 뒤 두 그룹(.owl-wing-l/.owl-wing-r)이고, 젓는 각도·활공은
 * 지도 문서(kakaoMapHtml)의 키프레임이 준다 — 여기서는 모양만 정의한다.
 */
export const OWL_MARKER_SVG: string = [
  '<svg class="owl-fly" width="52" height="48" viewBox="0 0 120 110">',
  '<g class="owl-wing-l">',
  '<path d="M46,50 C30,40 12,42 6,52 C10,61 22,66 33,64 C29,70 31,76 37,76 C44,73 48,64 49,57 Z" fill="#7a5638"/>',
  '<path d="M44,52 C32,46 18,48 13,54 C17,59 27,61 35,59 Z" fill="#a07a58"/>',
  '</g>',
  '<g class="owl-wing-r">',
  '<path d="M74,50 C90,40 108,42 114,52 C110,61 98,66 87,64 C91,70 89,76 83,76 C76,73 72,64 71,57 Z" fill="#7a5638"/>',
  '<path d="M76,52 C88,46 102,48 107,54 C103,59 93,61 85,59 Z" fill="#a07a58"/>',
  '</g>',
  '<path d="M43,34 L48,19 L56,31 Z" fill="#7a5638"/>',
  '<path d="M77,34 L72,19 L64,31 Z" fill="#7a5638"/>',
  '<ellipse cx="60" cy="59" rx="26" ry="30" fill="#96704f"/>',
  '<ellipse cx="60" cy="77" rx="15" ry="13" fill="#f6e3c5"/>',
  '<path d="M53,72 q3.5,3.5 7,0" stroke="#e2c79f" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  '<path d="M60,79 q3.5,3.5 7,0" stroke="#e2c79f" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  '<path d="M46,79 q3.5,3.5 7,0" stroke="#e2c79f" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  '<circle cx="50" cy="50" r="13" fill="#f6e3c5"/><circle cx="70" cy="50" r="13" fill="#f6e3c5"/>',
  '<circle cx="50" cy="50" r="9" fill="#fff"/><circle cx="70" cy="50" r="9" fill="#fff"/>',
  '<circle cx="51" cy="51" r="4.3" fill="#2b2018"/><circle cx="69" cy="51" r="4.3" fill="#2b2018"/>',
  '<circle cx="52.6" cy="49.2" r="1.5" fill="#fff"/><circle cx="70.6" cy="49.2" r="1.5" fill="#fff"/>',
  '<path d="M60,57 L63.5,62.5 L60,66.5 L56.5,62.5 Z" fill="#f2a154"/>',
  '<path d="M53,87 q7,6 14,0 l-2.5,6.5 q-4.5,3.5 -9,0 Z" fill="#6d4a33"/>',
  '</svg>',
].join("");
