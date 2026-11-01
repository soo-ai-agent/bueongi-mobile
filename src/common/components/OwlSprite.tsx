import { useEffect, useState } from "react";
import { Image, View, type StyleProp, type ViewStyle } from "react-native";

import { OWL_FLIGHT_SPRITE_DATA_URI } from "../lib/owlFlightSprite";

const FRAME_COUNT = 8;
const FRAME_DURATION_MS = 90;

type Props = {
  size: number;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function OwlSprite({ size, active = true, style }: Props) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setFrame((currentFrame) => (currentFrame + 1) % FRAME_COUNT);
    }, FRAME_DURATION_MS);

    return () => clearInterval(timer);
  }, [active]);

  const displayedFrame: number = active ? frame : 0;

  return (
    <View style={[{ width: size, height: size, overflow: "hidden" }, style]} pointerEvents="none">
      <Image
        source={{ uri: OWL_FLIGHT_SPRITE_DATA_URI }}
        resizeMode="stretch"
        accessible={false}
        style={{
          width: size * FRAME_COUNT,
          height: size,
          transform: [{ translateX: -displayedFrame * size }]
        }}
      />
    </View>
  );
}
