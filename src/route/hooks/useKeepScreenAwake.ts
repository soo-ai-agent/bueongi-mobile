import { useEffect } from "react";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

/**
 * 화면이 떠 있는 동안 기기 화면이 꺼지지 않게 합니다.
 */
export function useKeepScreenAwake(): void {
  useEffect(() => {
    void activateKeepAwakeAsync();
    return () => {
      void deactivateKeepAwake();
    };
  }, []);
}
