import { makeQueue, type Queue } from "../../../src/common/lib/queue";

describe("makeQueue", () => {
  it("먼저 넣은 작업이 끝난 뒤에 다음 작업을 시작한다", async () => {
    const inOrder: Queue = makeQueue();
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
    const inOrder: Queue = makeQueue();
    const failed: Promise<void> = inOrder((): Promise<void> => Promise.reject(new Error("fail")));

    await expect(failed).rejects.toThrow("fail");
    await expect(inOrder((): Promise<number> => Promise.resolve(1))).resolves.toBe(1);
  });
});
