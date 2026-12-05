import { JSX, useState } from "react";
import { Router } from "./Router";
import { SplashScreen } from "../splash/screens/SplashScreen";
import type { StartupResult } from "../splash/types/startup";

export function StartupFlow(): JSX.Element {
  const [startup, setStartup] = useState<StartupResult | null>(null);

  if (startup === null) {
    return <SplashScreen onReady={setStartup} />;
  }

  return <Router startup={startup} />;
}
