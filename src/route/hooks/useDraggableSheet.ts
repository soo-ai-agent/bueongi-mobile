import { useEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { Animated, PanResponder, type LayoutChangeEvent, type PanResponderInstance } from "react-native";
import { shouldDismissSheet } from "../lib/sheetDismiss";

const DRAG_START_DISTANCE: number = 6;
const CLOSE_DURATION_MS: number = 180;
const FALLBACK_SHEET_HEIGHT: number = 480;
const BACKDROP_FADE_DISTANCE: number = 260;

export interface DraggableSheet {
  translateY: Animated.Value;
  backdropOpacity: Animated.AnimatedInterpolation<number>;
  panHandlers: PanResponderInstance["panHandlers"];
  measureSheet: (event: LayoutChangeEvent) => void;
  closeWithAnimation: () => void;
}

export function useDraggableSheet(isOpen: boolean, onClose: () => void): DraggableSheet {
  const translateY: Animated.Value = useRef<Animated.Value>(new Animated.Value(FALLBACK_SHEET_HEIGHT)).current;
  const sheetHeightRef: RefObject<number> = useRef<number>(FALLBACK_SHEET_HEIGHT);

  const onCloseRef: RefObject<() => void> = useRef<() => void>(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const closeWithAnimation: () => void = useRef<() => void>((): void => {
    Animated.timing(translateY, {
      toValue: sheetHeightRef.current, duration: CLOSE_DURATION_MS, useNativeDriver: true
    }).start(() => onCloseRef.current());
  }).current;

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    translateY.setValue(sheetHeightRef.current);
    Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
  }, [isOpen, translateY]);

  const panResponder: PanResponderInstance = useMemo<PanResponderInstance>(
    (): PanResponderInstance =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_event, gesture) => {
          const isDraggingDown: boolean = gesture.dy > DRAG_START_DISTANCE;
          const isMostlyVertical: boolean = Math.abs(gesture.dy) > Math.abs(gesture.dx);
          return isDraggingDown && isMostlyVertical;
        },
        onPanResponderMove: (_event, gesture) => {
          translateY.setValue(Math.max(0, gesture.dy));
        },
        onPanResponderRelease: (_event, gesture) => {
          if (shouldDismissSheet(gesture.dy, gesture.vy)) {
            closeWithAnimation();
            return;
          }
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
        },
      }),
    [translateY, closeWithAnimation],
  );

  const measureSheet = (event: LayoutChangeEvent): void => {
    sheetHeightRef.current = Math.round(event.nativeEvent.layout.height);
  };

  const backdropOpacity: Animated.AnimatedInterpolation<number> = translateY.interpolate({
    inputRange: [0, BACKDROP_FADE_DISTANCE], outputRange: [1, 0], extrapolate: "clamp"
  });

  return { translateY, backdropOpacity, panHandlers: panResponder.panHandlers, measureSheet, closeWithAnimation };
}
