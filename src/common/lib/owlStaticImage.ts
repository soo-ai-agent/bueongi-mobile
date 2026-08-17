/**
 * 날갯짓할 때 쓰는 정지 부엉이 — 같은 Noto 애니메이션의 첫 프레임(정면·눈 뜬 상태)을 128px 로 뽑았다(3KB).
 *
 * 왜 정지 프레임인가: 애니메이션 부엉이는 제 몸이 계속 움직여서, 그 위에 얹은 날개가 따로 노는 것처럼
 * 보였다. 날갯짓 중에는 몸을 고정해 두고 날개만 젓는다 — 그래야 한 마리로 읽힌다.
 * 멈춰 있을 때는 원래 애니메이션(눈 깜빡임·고갯짓)을 그대로 쓴다.
 */
export const OWL_STATIC_DATA_URI: string =
  "data:image/webp;base64," +
  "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";
