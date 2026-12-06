import { useEffect } from "react";
import { syncAdPersonalization } from "../services/adTracking";

export function useAdPersonalization(): void {
  useEffect(() => {
    void syncAdPersonalization();
  }, []);
}
