import type { ReactElement } from "react";
import { Pressable, Text, View, type TextStyle } from "react-native";
import { ConsentLabel, type ConsentItemKey } from "../enums/consent";
import type { ConsentItem } from "../lib/consentItems";
import { getConsentTag } from "../services/consent";
import { ConsentCheckbox } from "./ConsentCheckbox";
import { styles } from "./ConsentItemRow.styles";

interface Props {
  item: ConsentItem;
  isChecked: boolean;
  onToggle: (key: ConsentItemKey) => void;
  onView: () => void;
}

function getTagStyle(isRequired: boolean): TextStyle {
  if (isRequired) {
    return styles.tagRequired;
  }
  return styles.tagOptional;
}

export function ConsentItemRow({ item, isChecked, onToggle, onView }: Props): ReactElement {
  const tag: string = getConsentTag(item);
  const tagStyle: TextStyle = getTagStyle(item.isRequired);

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => onToggle(item.key)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked }}
        accessibilityLabel={`${tag} ${item.label}`}
        style={styles.check}
      >
        <ConsentCheckbox isChecked={isChecked} />
        <View style={styles.texts}>
          <Text style={styles.label}>
            <Text style={tagStyle}>{tag}</Text> {item.label}
          </Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </Pressable>
      <Pressable
        onPress={onView}
        accessibilityRole="link"
        accessibilityLabel={`${item.label} ${ConsentLabel.VIEW}`}
        style={styles.view}
      >
        <Text style={styles.viewText}>{ConsentLabel.VIEW}</Text>
      </Pressable>
    </View>
  );
}
