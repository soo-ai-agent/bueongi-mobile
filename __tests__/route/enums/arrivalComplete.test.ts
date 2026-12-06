import { LOADING_GUARDIAN, NO_GUARDIAN, toPrimaryGuardian } from "../../../src/emergency/lib/primaryGuardian";
import type { PrimaryGuardian } from "../../../src/emergency/types/emergency";
import { ArrivalLabel, arrivalSubtitleOf } from "../../../src/route/enums/arrivalComplete";

test("보호자를 읽는 동안에는 부제목을 비우고, 읽은 뒤에 보호자 유무에 맞는 문구를 준다", () => {
  expect(arrivalSubtitleOf(LOADING_GUARDIAN)).toBe("");
  expect(arrivalSubtitleOf(NO_GUARDIAN)).toBe(ArrivalLabel.NO_GUARDIAN_SUBTITLE);
  const registered: PrimaryGuardian = toPrimaryGuardian([{ id: 1, name: "엄마", phone: "010-1234-5678" }]);
  expect(arrivalSubtitleOf(registered)).toBe("위치 공유도 함께 끝냈어요.\n엄마 보호자에게 도착을 알려 보세요.");
});
