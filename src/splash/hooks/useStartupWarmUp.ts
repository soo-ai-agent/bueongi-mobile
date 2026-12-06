import { useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";

export function useStartupWarmUp(): void {
  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);
}
