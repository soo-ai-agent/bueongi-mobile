import type { ReactElement } from "react";
import { Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../common/components/Button";
import { Icon } from "../../common/components/Icon";
import { ButtonKind } from "../../common/enums/button";
import { IconName } from "../../common/enums/icon";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { colors } from "../../common/lib/theme";
import { HomeSetupLabel } from "../enums/homeSetup";
import { ADDRESS_ICON_SIZE, styles } from "./HomeSetupSheet.styles";

interface Props {
  address: string;
  addressHint: string;
  detail: string;
  canSave: boolean;
  canDelete: boolean;
  onChangeDetail: (detail: string) => void;
  onSave: () => void;
  onDelete: () => void;
}

export function HomeSetupSheet({
  address, addressHint, detail, canSave, canDelete, onChangeDetail, onSave, onDelete
}: Props): ReactElement {
  return (
    <SafeAreaView style={styles.sheet} edges={["bottom"]}>
      <Text style={styles.title} accessibilityRole="header">{HomeSetupLabel.TITLE}</Text>
      <View style={styles.addressRow}>
        <View style={styles.addressIcon}>
          <Icon name={IconName.PIN} size={ADDRESS_ICON_SIZE} color={colors.primary} />
        </View>
        <View style={styles.addressBody}>
          <Text style={styles.address}>{address}</Text>
          <Text style={styles.addressHint}>{addressHint}</Text>
        </View>
      </View>
      <View style={styles.detailField}>
        <Text style={styles.detailLabel}>{HomeSetupLabel.DETAIL}</Text>
        <TextInput
          value={detail}
          onChangeText={onChangeDetail}
          placeholder={HomeSetupLabel.DETAIL_PLACEHOLDER}
          placeholderTextColor={colors.textDim}
          accessibilityLabel={HomeSetupLabel.DETAIL}
          style={styles.detailInput}
        />
      </View>
      <Button {...BASIC_BUTTON} label={HomeSetupLabel.SAVE} onPress={onSave} disabled={!canSave} />
      {canDelete ? (
        <Button {...BASIC_BUTTON} label={HomeSetupLabel.DELETE} kind={ButtonKind.TEXT} onPress={onDelete} />
      ) : <></>}
    </SafeAreaView>
  );
}
