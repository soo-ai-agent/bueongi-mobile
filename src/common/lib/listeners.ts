export interface Listeners<T> {
  add: (listener: T) => void;
  remove: (listener: T) => void;
  has: () => boolean;
  callEach: (call: (listener: T) => void) => void;
}

export function makeListeners<T>(): Listeners<T> {
  const set: Set<T> = new Set<T>();
  return {
    add: (listener: T): void => {
      set.add(listener);
    },
    remove: (listener: T): void => {
      set.delete(listener);
    },
    has: (): boolean => set.size > 0,
    callEach: (call: (listener: T) => void): void => set.forEach(call),
  };
}
