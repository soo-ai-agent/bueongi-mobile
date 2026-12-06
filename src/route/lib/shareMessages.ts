const MESSAGE_HEADER: string = "[부엉이 안심귀가]";
const UNNAMED_DESTINATION: string = "목적지";

export function composeLateArrivalMessage(destinationName: string, shareUrl: string): string {
  const where: string = destinationName.trim() || UNNAMED_DESTINATION;
  const text: string =
    `${MESSAGE_HEADER} ${where} 도착 예정 시간이 지났어요. 아직 이동 중이니 위치를 확인해 주세요.`;
  const url: string = shareUrl.trim();
  if (!url) {
    return text;
  }
  return `${text}\n${url}`;
}

export function composeArrivalMessage(destinationName: string): string {
  const where: string = destinationName.trim() || UNNAMED_DESTINATION;
  return `${MESSAGE_HEADER} ${where}에 안전하게 도착했습니다.`;
}
