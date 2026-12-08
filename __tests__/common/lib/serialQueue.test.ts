import { createSerialQueue, type SerialQueue } from "../../../src/common/lib/serialQueue";

describe("createSerialQueue", () => {
  it("먼저 넣은 작업이 끝난 뒤에 다음 작업을 시작한다", async () => {
    const inOrder: SerialQueue = createSerialQueue();
    const log: string[] = [];
    const slow: Promise<void> = inOrder(async (): Promise<void> => {
      await new Promise<void>((resolve: (value: void | PromiseLike<void>) => void) => setTimeout(resolve, 10));
      log.push("slow");
    });
    const fast: Promise<void> = inOrder(async (): Promise<void> => {
      log.push("fast");
    });

    await Promise.all([slow, fast]);

    expect(log).toEqual(["slow", "fast"]);
  });

  it("앞 작업이 실패해도 다음 작업은 실행한다", async () => {
    const inOrder: SerialQueue = createSerialQueue();
    const failed: Promise<void> = inOrder((): Promise<void> => Promise.reject(new Error("fail")));

    await expect(failed).rejects.toThrow("fail");
    await expect(inOrder((): Promise<number> => Promise.resolve(1))).resolves.toBe(1);
  });
});
