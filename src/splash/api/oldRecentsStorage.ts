import { removeStored } from "../../common/api/deviceStorage";

const OLD_RECENTS_KEY: string = "bueongi-recent-destinations-v1";

// TODO: 최근 목적지가 있던 버전을 쓰는 사람이 없어지면 이 파일과 부르는 곳을 지운다
export async function removeOldRecents(): Promise<void> {
  try {
    await removeStored(OLD_RECENTS_KEY);
  } catch {
    return;
  }
}
