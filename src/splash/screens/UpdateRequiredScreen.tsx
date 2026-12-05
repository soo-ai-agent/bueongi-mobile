import type { ReactElement } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { OWL_STATIC_DATA_URI } from "../../common/lib/owlStaticImage";
import { UpdateMessages } from "../enums/startup";
import { openStore } from "../services/openStore";
import { styles } from "./UpdateRequiredScreen.styles";

export function UpdateRequiredScreen(): ReactElement {
  return (
    <View style={styles.root}>
      <Image source={{ uri: OWL_STATIC_DATA_URI }} style={styles.owl} />
      <Text style={styles.title}>{UpdateMessages.FORCE_TITLE}</Text>
      <Text style={styles.body}>{UpdateMessages.FORCE_BODY}</Text>
      <Pressable
        onPress={() => void openStore()}
        accessibilityRole="button"
        accessibilityLabel={UpdateMessages.GO_TO_STORE}
        style={({ pressed }) => [styles.storeButton, pressed && styles.pressed]}
      >
        <Text style={styles.storeButtonText}>{UpdateMessages.GO_TO_STORE}</Text>
      </Pressable>
    </View>
  );
}
