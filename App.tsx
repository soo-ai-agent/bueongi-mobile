import type { JSX } from "react";
import { initializeAds } from "./src/common/lib/ads/admob";
import { loadClientId } from "./src/common/lib/clientId";
import { warmUpLocation } from "./src/common/lib/userLocationManager";
import { defineBackgroundShareLocationTask } from "./src/share/api/backgroundShareLocation";
import { Providers } from "./src/app/Providers";
import { StartupFlow } from "./src/app/StartupFlow";

defineBackgroundShareLocationTask();
warmUpLocation();
initializeAds();
void loadClientId();

export default function App(): JSX.Element {
  return (
    <Providers>
      <StartupFlow />
    </Providers>
  );
}
