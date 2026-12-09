import type { ReactElement } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BackButton } from "../../common/components/BackButton";
import { Button } from "../../common/components/Button";
import { BackIconSize } from "../../common/enums/backButton";
import { BASIC_BUTTON } from "../../common/lib/basicButton";
import { ConsentCheckbox } from "../components/ConsentCheckbox";
import { ConsentItemRow } from "../components/ConsentItemRow";
import { ConsentLabel } from "../enums/consent";
import { useConsentForm, type ConsentForm } from "../hooks/useConsentForm";
import { CONSENT_ITEMS, type ConsentItem } from "../lib/consentItems";
import { styles } from "./ConsentScreen.styles";

function getBackButton(canGoBack: boolean, onBack: () => void): ReactElement {
  if (!canGoBack) {
    return <View style={styles.backSpacer} />;
  }
  return (
    <View style={styles.backWrap}>
      <BackButton onPress={onBack} iconSize={BackIconSize.PLAIN} />
    </View>
  );
}

interface Props {
  canGoBack: boolean;
  onBack: () => void;
  onAgree: () => void;
  onViewTerms: () => void;
}

export function ConsentScreen({ canGoBack, onBack, onAgree, onViewTerms }: Props): ReactElement {
  const { checkedKeys, isAllChecked, canAgree, switchOne, switchAll, agree }: ConsentForm = useConsentForm(onAgree);
  const backButton: ReactElement = getBackButton(canGoBack, onBack);

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      {backButton}

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{ConsentLabel.TITLE}</Text>
          <Text style={styles.description}>{ConsentLabel.DESCRIPTION}</Text>
        </View>

        <Pressable
          onPress={switchAll}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isAllChecked }}
          accessibilityLabel={ConsentLabel.ALL}
          style={styles.all}
        >
          <ConsentCheckbox isChecked={isAllChecked} />
          <View>
            <Text style={styles.allTitle}>{ConsentLabel.ALL}</Text>
            <Text style={styles.allSubtitle}>{ConsentLabel.ALL_SUBTITLE}</Text>
          </View>
        </Pressable>

        <View style={styles.items}>
          {CONSENT_ITEMS.map((item: ConsentItem) => (
            <ConsentItemRow
              key={item.key}
              item={item}
              isChecked={checkedKeys.includes(item.key)}
              onToggle={switchOne}
              onView={onViewTerms}
            />
          ))}
        </View>
      </ScrollView>

      <Button {...BASIC_BUTTON} label={ConsentLabel.AGREE} onPress={agree} disabled={!canAgree} />
    </SafeAreaView>
  );
}
