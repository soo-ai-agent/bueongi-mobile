import { spacing } from "../../common/lib/theme";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KakaoMapView } from "../../common/components/map/KakaoMapView";
import { EmergencySheet } from "../components/EmergencySheet";
import { Confirm112Modal } from "../components/Confirm112Modal";
import { styles } from "./NavigationScreen.styles";
import { useNavigationScreen } from "../hooks/useNavigationScreen";
import { useNavigationExit } from "../hooks/useNavigationExit";
import { ShareStatus } from "../../share/hooks/useShareSession";
import { ShareBannerMessages } from "../../share/enums/share";
import type { RootStackParamList } from "../../common/types/navigationTypes";

type Props = NativeStackScreenProps<RootStackParamList, "Navigation">;

export function NavigationScreen({ navigation, route }: Props) {
  const insets: EdgeInsets = useSafeAreaInsets();
  const {
    livePosition,
    heading,
    mapCenter,
    mapMarkers,
    displayPath,
    minutesLeft,
    distanceText,
    guideText,
    guideDistanceText,
    checkInOpen,
    closeCheckIn,
    poiCardHeight,
    changePoiCardHeight,
    isGuardianWatching,
    shareStatus,
    primaryContact,
    hasPrimaryContact,
    emergencyOpen,
    openEmergency,
    closeEmergency,
    is112ConfirmOpen,
    open112Confirm,
    close112Confirm,
    confirmArrived,
    handleExit,
    handleCall112,
    handleCallGuardian,
    handleRegisterContact,
    handleShareLink,
    handleCheckInNotify,
  } = useNavigationScreen(route.params, {
    goToArrived: (destinationName) => navigation.replace("Arrived", { destinationName }),
    goToEmergencyContacts: () => navigation.navigate("EmergencyContacts"),
    // 안내를 끝내면 홈으로 — 중간 화면(경로 상세)으로 되돌아가면 끝낸 안내가 다시 보인다.
    leave: () => navigation.reset({ index: 0, routes: [{ name: "Home" }] }),
  });
  const { confirmExit } = useNavigationExit(handleExit);

  return (
    <View style={styles.root}>
      {/* 안내 중에는 늘 날갯짓한다(currentLocationMoving) — 신호 대기로 잠깐 멈춰도 안내가 살아 있음이 보여야 한다. */}
      <KakaoMapView
        center={mapCenter}
        level={2}
        markers={mapMarkers}
        path={displayPath}
        currentLocation={livePosition}
        currentLocationMoving
        showHeadingIndicator
        heading={heading}
        showLocationControls
        poiCardTopInset={insets.top + spacing(3)}
        onPoiCardHeightChange={changePoiCardHeight}
        style={styles.map}
      />
      <SafeAreaView pointerEvents="box-none" style={styles.topSafe} edges={["top"]}>
        {poiCardHeight === 0 && (
          <View pointerEvents="box-none" style={styles.topRow}>
            <Pressable
              onPress={confirmExit}
              accessibilityRole="button"
              accessibilityLabel="길 안내 종료"
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>‹</Text>
            </Pressable>
          </View>
        )}

        {/* 시설 팝업이 열려 있으면 그 높이만큼 내려 배너가 팝업을 덮지 않게 한다. */}
        <View
          pointerEvents="box-none"
          style={poiCardHeight > 0 && { marginTop: poiCardHeight + spacing(5) }}
        >
          {isGuardianWatching && (
            <View style={styles.watchingBanner}>
              <Text style={styles.watchingText}>
                🦉 부엉이 동행 중 · 보호자가 위치를 보고 있어요
              </Text>
            </View>
          )}

          {shareStatus === ShareStatus.EXPIRED && (
            <View style={styles.shareExpiredBanner}>
              <Text style={styles.shareExpiredText}>{ShareBannerMessages.EXPIRED}</Text>
            </View>
          )}

          {shareStatus === ShareStatus.RENEWED && (
            <View style={styles.shareDelayedBanner}>
              <Text style={styles.shareDelayedText}>{ShareBannerMessages.RENEWED}</Text>
            </View>
          )}

          {shareStatus === ShareStatus.FAILED && (
            <View style={styles.shareExpiredBanner}>
              <Text style={styles.shareExpiredText}>{ShareBannerMessages.FAILED}</Text>
            </View>
          )}

          {shareStatus === ShareStatus.DELAYED && (
            <View style={styles.shareDelayedBanner}>
              <Text style={styles.shareDelayedText}>{ShareBannerMessages.DELAYED}</Text>
            </View>
          )}

          {checkInOpen && (
            <View style={styles.checkInCard}>
              <Text style={styles.checkInTitle}>도착 예정 시간이 지났어요</Text>
              <Text style={styles.checkInDesc}>
                아직 이동 중이라면 보호자에게 상황을 알려 주세요.
              </Text>
              <View style={styles.checkInActions}>
                <Pressable
                  onPress={handleCheckInNotify}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.checkInNotify, pressed && styles.checkInPressed]}
                >
                  <Text style={styles.checkInNotifyText}>↗ 보호자에게 알리기</Text>
                </Pressable>
                <Pressable
                  onPress={closeCheckIn}
                  accessibilityRole="button"
                  accessibilityLabel="알림 닫기"
                  style={({ pressed }) => [styles.checkInClose, pressed && styles.checkInPressed]}
                >
                  <Text style={styles.checkInCloseText}>닫기</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
      <View pointerEvents="box-none" style={styles.bottomSafe}>
        {/* 긴급 도움 — 하단 바 위에 띄워 겹치지 않게 한다(웹 플로팅 버튼과 같은 위치·역할). */}
        <Pressable
          onPress={openEmergency}
          accessibilityRole="button"
          accessibilityLabel="긴급 도움"
          style={({ pressed }) => [styles.emergencyButton, pressed && styles.emergencyPressed]}
        >
          <Text style={styles.emergencyButtonText}>!</Text>
        </Pressable>
        {guideText !== "" && (
          <View style={styles.guideCard}>
            <Text style={styles.guideDistance}>{guideDistanceText}</Text>
            <Text style={styles.guideText} numberOfLines={2}>
              {guideText}
            </Text>
          </View>
        )}
        <View style={[styles.bottomBar, { paddingBottom: spacing(6) + insets.bottom }]}>
          <View style={styles.remainingRow}>
            {minutesLeft > 0 ? (
              <>
                <Text style={styles.minutes}>
                  {minutesLeft}
                  <Text style={styles.minutesUnit}>분</Text>
                </Text>
                <Text style={styles.remainingMeta}>남음 ({distanceText})</Text>
              </>
            ) : (
              <>
                <Text style={styles.almost}>거의 다 왔어요</Text>
                <Text style={styles.remainingMeta}>({distanceText})</Text>
              </>
            )}
          </View>

          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleShareLink}
              accessibilityRole="button"
              accessibilityLabel="보호자에게 위치 링크 공유"
              style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}
            >
              <Text style={styles.shareButtonText}>↗ 공유</Text>
            </Pressable>
            <Pressable
              onPress={confirmArrived}
              accessibilityRole="button"
              style={({ pressed }) => [styles.arriveButton, pressed && styles.pressed]}
            >
              <Text style={styles.arriveButtonText}>⌂ 귀가 완료</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <EmergencySheet
        open={emergencyOpen}
        onClose={closeEmergency}
        primaryContact={primaryContact}
        hasPrimaryContact={hasPrimaryContact}
        onCall112={open112Confirm}
        onCallGuardian={handleCallGuardian}
        onRegisterContact={handleRegisterContact}
      />
      <Confirm112Modal open={is112ConfirmOpen} onCancel={close112Confirm} onCall={handleCall112} />
    </View>
  );
}
