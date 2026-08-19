import { useMemo, useRef } from "react";
import { Animated, PanResponder, type LayoutChangeEvent, type PanResponderInstance } from "react-native";

const DISMISS_DISTANCE: number = 90;
const DISMISS_VELOCITY_PX_PER_MS: number = 0.7;
const CLOSE_DURATION_MS: number = 180;
const FALLBACK_SHEET_HEIGHT: number = 480;

export function shouldDismissSheet(draggedDownPx: number, velocityDownPxPerMs: number): boolean {
  return draggedDownPx > DISMISS_DISTANCE || velocityDownPxPerMs > DISMISS_VELOCITY_PX_PER_MS;
}

export interface DraggableSheet {
  translateY: Animated.Value;
  panHandlers: PanResponderInstance["panHandlers"];
  measureSheet: (event: LayoutChangeEvent) => void;
  closeWithAnimation: () => void;
}

export function useDraggableSheet(onClose: () => void): DraggableSheet {
  const translateY = useRef(new Animated.Value(0)).current;
  const sheetHeightRef = useRef(FALLBACK_SHEET_HEIGHT);

  // PanResponder 를 한 번만 만들므로 최신 콜백을 ref 로 읽는다.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const closeWithAnimation = useRef(function slideDownThenClose(): void {
    Animated.timing(translateY, {
      toValue: sheetHeightRef.current, duration: CLOSE_DURATION_MS, useNativeDriver: true
    }).start(function afterSlide(): void {
      translateY.setValue(0);
      onCloseRef.current();
    });
  }).current;

  const panResponder: PanResponderInstance = useMemo(
    function createSheetPanResponder(): PanResponderInstance {
      return PanResponder.create({
        // 안 받으면 뒤 배경이 받아 시트가 즉시 닫힌다(버튼 위 터치는 자식이 먼저 가져간다).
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

  return {
    translateY, panHandlers: panResponder.panHandlers, measureSheet, closeWithAnimation
  };
}
