export type SerialQueue = <T>(task: () => Promise<T>) => Promise<T>;

function ignoreResult(): void {}

export function createSerialQueue(): SerialQueue {
  let lastTaskEnd: Promise<void> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const taskResult: Promise<T> = lastTaskEnd.then(task);
    lastTaskEnd = taskResult.then(ignoreResult, ignoreResult);
    return taskResult;
  };
}
