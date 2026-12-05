import type { JSX } from "react";
import { Providers } from "./src/app/Providers";
import { StartupFlow } from "./src/app/StartupFlow";

export default function App(): JSX.Element {
  return (
    <Providers>
      <StartupFlow />
    </Providers>
  );
}
