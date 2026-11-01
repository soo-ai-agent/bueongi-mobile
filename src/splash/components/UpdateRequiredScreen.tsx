import type { ReactElement } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { UpdateMessages } from "../enums/startup";
import { styles } from "./UpdateRequiredScreen.styles";

interface Props {
  onOpenStore: () => void;
}

/** 지원이 끝난 버전에서 보이는 차단 화면 — 스토어로 가는 길만 연다. */
export function UpdateRequiredScreen({ onOpenStore }: Props): ReactElement {
  return (
    <View style={styles.root}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.owl} />
      <Text style={styles.title}>{UpdateMessages.FORCE_TITLE}</Text>
      <Text style={styles.body}>{UpdateMessages.FORCE_BODY}</Text>
      <Pressable
        onPress={onOpenStore}
        accessibilityRole="button"
        accessibilityLabel={UpdateMessages.GO_TO_STORE}
        style={({ pressed }) => [styles.storeButton, pressed && styles.pressed]}
      >
        <Text style={styles.storeButtonText}>{UpdateMessages.GO_TO_STORE}</Text>
      </Pressable>
    </View>
  );
}
