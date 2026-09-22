import { useEffect, useMemo, useRef } from "react";
import { Animated, PanResponder, type LayoutChangeEvent, type PanResponderInstance } from "react-native";

const DISMISS_DISTANCE: number = 90;
const DISMISS_VELOCITY_PX_PER_MS: number = 0.7;
const CLOSE_DURATION_MS: number = 180;
const FALLBACK_SHEET_HEIGHT: number = 480;
const BACKDROP_FADE_DISTANCE: number = 260;

export function shouldDismissSheet(draggedDownPx: number, velocityDownPxPerMs: number): boolean {
  return draggedDownPx > DISMISS_DISTANCE || velocityDownPxPerMs > DISMISS_VELOCITY_PX_PER_MS;
}

export interface DraggableSheet {
  translateY: Animated.Value;
  backdropOpacity: Animated.AnimatedInterpolation<number>;
  panHandlers: PanResponderInstance["panHandlers"];
  measureSheet: (event: LayoutChangeEvent) => void;
  closeWithAnimation: () => void;
}

export function useDraggableSheet(open: boolean, onClose: () => void): DraggableSheet {
  const translateY = useRef(new Animated.Value(FALLBACK_SHEET_HEIGHT)).current;
  const sheetHeightRef = useRef(FALLBACK_SHEET_HEIGHT);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const closeWithAnimation = useRef(function slideDownThenClose(): void {
    Animated.timing(translateY, {
      toValue: sheetHeightRef.current, duration: CLOSE_DURATION_MS, useNativeDriver: true
    }).start(function afterSlide(): void {
      onCloseRef.current();
    });
  }).current;

  useEffect(() => {
    if (!open) {
      return;
    }
    translateY.setValue(sheetHeightRef.current);
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
  }, [open, translateY]);

  const panResponder: PanResponderInstance = useMemo(
    function createSheetPanResponder(): PanResponderInstance {
      return PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gesture) =>
          gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderMove: (_event, gesture) => {
          translateY.setValue(Math.max(0, gesture.dy));
        },
        onPanResponderRelease: (_event, gesture) => {
          if (shouldDismissSheet(gesture.dy, gesture.vy)) {
            closeWithAnimation();
            return;
          }
          Animated.spring(translateY, {
            toValue: 0, useNativeDriver: true, bounciness: 0
          }).start();
        },
      });
    },
    [translateY, closeWithAnimation],
  );

  const measureSheet = (event: LayoutChangeEvent): void => {
    sheetHeightRef.current = Math.round(event.nativeEvent.layout.height);
  };

  const backdropOpacity = translateY.interpolate({
    inputRange: [0, BACKDROP_FADE_DISTANCE], outputRange: [1, 0], extrapolate: "clamp"
  });

  return {
    translateY, backdropOpacity, panHandlers: panResponder.panHandlers, measureSheet,
    closeWithAnimation
  };
}
