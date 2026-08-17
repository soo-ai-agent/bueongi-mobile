/**
 * 현재 위치 마커의 나는 부엉이 — 직접 그린 벡터다(이미지 파일 대신 SVG 라 어느 배율에서도 또렷하고
 * 번들이 가볍다). 머리가 큰 아기 부엉이의 옆모습 비행 자세: 오른쪽을 보고 날며, 날개 한 장
 * (.owl-wing)이 어깨에서 젓는다. 젓는 각도·활공은 지도 문서(kakaoMapHtml)의 키프레임이 준다.
 */
export const OWL_MARKER_SVG: string = [
  '<svg class="owl-fly" width="56" height="45" viewBox="0 0 125 100">',
  '<path d="M30,66 L12,62 L16,71 L10,77 L28,74 Z" fill="#8a6a4a"/>',
  '<ellipse cx="58" cy="62" rx="24" ry="21" fill="#b08a63"/>',
  '<ellipse cx="63" cy="66" rx="16" ry="14" fill="#fbeed6"/>',
  '<circle cx="82" cy="42" r="25" fill="#b08a63"/>',
  '<path d="M64,24 L60,8 L76,20 Z" fill="#8a6a4a"/>',
  '<path d="M96,21 L104,7 L106,24 Z" fill="#8a6a4a"/>',
  '<circle cx="88" cy="44" r="17" fill="#fbeed6"/>',
  '<circle cx="90" cy="41" r="10" fill="#fff"/>',
  '<circle cx="93" cy="42" r="5.2" fill="#2b2018"/>',
  '<circle cx="95" cy="40" r="1.8" fill="#fff"/>',
  '<path d="M104,48 L115,52 L104,56 Z" fill="#f6b26b"/>',
  '<g class="owl-wing">',
  '<path d="M60,48 C54,34 40,26 30,30 C30,41 40,51 52,55 C48,60 51,66 57,64 C62,60 62,52 62,49 Z" fill="#8a6a4a"/>',
  '</g>',
  '</svg>',
].join("");
