import { useEffect, useMemo, useRef } from "react";
import { Animated, PanResponder, type LayoutChangeEvent, type PanResponderInstance } from "react-native";

const DISMISS_DISTANCE: number = 90;
const DISMISS_VELOCITY_PX_PER_MS: number = 0.7;
const CLOSE_DURATION_MS: number = 180;
const FALLBACK_SHEET_HEIGHT: number = 480;
/** 이만큼 끌어내리면 뒤 배경이 완전히 걷힌다 — 손을 따라 어두움이 옅어져야 시트만 내려간 느낌이 난다. */
const BACKDROP_FADE_DISTANCE: number = 260;

export function shouldDismissSheet(draggedDownPx: number, velocityDownPxPerMs: number): boolean {
  return draggedDownPx > DISMISS_DISTANCE || velocityDownPxPerMs > DISMISS_VELOCITY_PX_PER_MS;
}

export interface DraggableSheet {
  translateY: Animated.Value;
  /** 뒤 배경(어두움)은 제자리에 있고 옅어지기만 한다 — 시트와 함께 내려가면 화면째 밀린 것처럼 보인다. */
  backdropOpacity: Animated.AnimatedInterpolation<number>;
  panHandlers: PanResponderInstance["panHandlers"];
  measureSheet: (event: LayoutChangeEvent) => void;
  closeWithAnimation: () => void;
}

export function useDraggableSheet(open: boolean, onClose: () => void): DraggableSheet {
  const translateY = useRef(new Animated.Value(FALLBACK_SHEET_HEIGHT)).current;
  const sheetHeightRef = useRef(FALLBACK_SHEET_HEIGHT);

  // PanResponder 를 한 번만 만들므로 최신 콜백을 ref 로 읽는다.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const closeWithAnimation = useRef(function slideDownThenClose(): void {
    Animated.timing(translateY, {
      toValue: sheetHeightRef.current, duration: CLOSE_DURATION_MS, useNativeDriver: true
    }).start(function afterSlide(): void {
      // 제자리로 되돌리지 않는다 — 닫히기 전 한 프레임 동안 시트가 도로 올라와 보인다.
      onCloseRef.current();
    });
  }).current;

  // 열릴 때마다 아래에서 올라온다(닫을 때 내려간 자리에서 시작하므로 매번 되돌려 준다).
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

  const backdropOpacity = translateY.interpolate({
    inputRange: [0, BACKDROP_FADE_DISTANCE], outputRange: [1, 0], extrapolate: "clamp"
  });

  return {
    translateY, backdropOpacity, panHandlers: panResponder.panHandlers, measureSheet,
    closeWithAnimation
  };
}
