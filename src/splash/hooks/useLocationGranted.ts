import { useEffect, useState } from "react";
import { hasLocationPermission } from "../../common/lib/userLocationManager";

export function useLocationGranted(): boolean | null {
  const [isGranted, setIsGranted] = useState<boolean | null>(null);

  useEffect(() => {
    void hasLocationPermission().then(setIsGranted);
  }, []);

  return isGranted;
}
