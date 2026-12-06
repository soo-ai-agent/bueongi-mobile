export type SerialQueue = <T>(task: () => Promise<T>) => Promise<T>;

export function createSerialQueue(): SerialQueue {
  let last: Promise<void> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run: Promise<T> = last.then(task);
    last = run.then((): void => {}, (): void => {});
    return run;
  };
}
