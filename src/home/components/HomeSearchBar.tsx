import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, Text, View } from "react-native";
import { OwlSprite } from "../../common/components/OwlSprite";
import { colors } from "../../common/lib/theme";
import { styles } from "./HomeSearchBar.styles";

interface Props {
  onSearch: () => void;
}

export function HomeSearchBar({ onSearch }: Props) {
  return (
    <View style={styles.container}>
      <Pressable accessibilityRole="button" accessibilityLabel="부엉이 날갯짓" style={styles.mascot}>
        {({ pressed }) => <OwlSprite size={48} active={pressed} />}
      </Pressable>
      <Pressable
        onPress={onSearch}
        accessibilityRole="button"
        accessibilityLabel="장소 검색"
        style={({ pressed }) => [styles.search, pressed && styles.pressed]}
      >
        <View style={styles.copy}>
          <Text style={styles.brand}>안심귀가 부엉이</Text>
          <Text style={styles.title}>어디로 가시나요?</Text>
        </View>
        <View style={styles.searchIcon}>
          <Ionicons name="search-outline" size={22} color={colors.amberInk} accessible={false} />
        </View>
      </Pressable>
    </View>
  );
}
