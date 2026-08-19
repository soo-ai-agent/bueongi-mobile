import { useMemo, useRef } from "react";
import { Animated, PanResponder, type LayoutChangeEvent, type PanResponderInstance } from "react-native";

/** 이만큼 끌어내리면 닫는다 — 손이 미끄러진 정도로는 닫히지 않게. */
const DISMISS_DISTANCE: number = 90;
/** 짧게 튕겨도 닫는다(px/ms) — 위 거리에 못 미쳐도 아래로 던진 손짓이면 닫는 게 자연스럽다. */
const DISMISS_VELOCITY: number = 0.7;
const CLOSE_DURATION_MS: number = 180;
/** 시트 높이를 아직 못 쟀을 때 내려보낼 거리 — 화면 밖으로 나가기만 하면 된다. */
const FALLBACK_SHEET_HEIGHT: number = 480;

/** 손을 뗀 순간 닫을지 — 충분히 내렸거나, 덜 내렸어도 아래로 튕겼으면 닫는다. */
export function shouldDismissSheet(draggedDownPx: number, velocityDownPxPerMs: number): boolean {
  return draggedDownPx > DISMISS_DISTANCE || velocityDownPxPerMs > DISMISS_VELOCITY;
}

export interface DraggableSheet {
  translateY: Animated.Value;
  panHandlers: PanResponderInstance["panHandlers"];
  measureSheet: (event: LayoutChangeEvent) => void;
  /** 배경 탭·버튼처럼 드래그가 아닌 닫기 — 내려가는 애니메이션을 거쳐 닫는다. */
  closeWithAnimation: () => void;
}

/**
 * 아래로 끌어 내려 닫는 하단 시트. 손을 따라 내려가다 문턱을 넘으면 마저 내려간 뒤 닫고,
 * 못 미치면 제자리로 돌아온다. 다시 열릴 때를 위해 닫힘 직후 0 으로 되돌린다.
 */
export function useDraggableSheet(onClose: () => void): DraggableSheet {
  const translateY = useRef(new Animated.Value(0)).current;
  const sheetHeightRef = useRef(FALLBACK_SHEET_HEIGHT);

  // 닫기 콜백은 렌더마다 새로 올 수 있다 — PanResponder 는 한 번만 만들므로 ref 로 최신 것을 읽는다.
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
        // 시트 빈 곳의 터치를 받아 둔다 — 안 받으면 뒤 배경이 받아 시트가 즉시 닫힌다.
        // 버튼 위 터치는 자식이 먼저 가져가므로(RN 책임자 협상) 이 값이 버튼을 막지 않는다.
        onStartShouldSetPanResponder: () => true,
        // 아래로 끄는 손짓만 가져간다 — 위·옆으로 움직이면 시트 안 버튼이 그대로 눌린다.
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
