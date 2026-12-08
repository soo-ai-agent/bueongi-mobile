export type SerialQueue = <T>(task: () => Promise<T>) => Promise<T>;

function skipResult(): void {}

export function makeSerialQueue(): SerialQueue {
  let lastTaskEnd: Promise<void> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const taskResult: Promise<T> = lastTaskEnd.then(task);
    lastTaskEnd = taskResult.then(skipResult, skipResult);
    return taskResult;
  };
}
