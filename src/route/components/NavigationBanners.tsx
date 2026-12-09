import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { Icon } from "../../common/components/Icon";
import { IconName } from "../../common/enums/icon";
import type { NavigationBanner } from "../types/navigation";
import { BANNER_ICON_SIZE, BANNER_STYLES, styles } from "./NavigationBanners.styles";

interface Props {
  banners: NavigationBanner[];
}

export function NavigationBanners({ banners }: Props): ReactElement {
  const bannerViews: ReactElement[] = [];
  for (const banner of banners) {
    bannerViews.push(
      <View key={banner.text} style={styles.banner}>
        <View style={BANNER_STYLES[banner.tone].iconWrap}>
          <Icon name={IconName.WARNING} size={BANNER_ICON_SIZE} color={BANNER_STYLES[banner.tone].iconColor} />
        </View>
        <Text style={styles.bannerText}>{banner.text}</Text>
      </View>,
    );
  }

  return <>{bannerViews}</>;
}
