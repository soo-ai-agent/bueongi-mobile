import type { ReactElement } from "react";
import { Providers } from "./src/app/Providers";
import { StartupFlow } from "./src/app/StartupFlow";

export default function App(): ReactElement {
  return (
    <Providers>
      <StartupFlow />
    </Providers>
  );
}
