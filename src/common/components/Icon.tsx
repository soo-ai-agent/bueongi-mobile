import type { ComponentProps, ReactElement } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import type { IconName } from "../enums/icon";

type IoniconName = ComponentProps<typeof Ionicons>["name"];
type CommunityIconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

interface Props {
  name: IconName;
  size: number;
  color: string;
}

const COMMUNITY_PREFIX: string = "mci:";

// https://docs.expo.dev/guides/icons/#expovector-icons
export function Icon({ name, size, color }: Props): ReactElement {
  if (name.startsWith(COMMUNITY_PREFIX)) {
    const communityName: CommunityIconName = name.slice(COMMUNITY_PREFIX.length) as CommunityIconName;
    return <MaterialCommunityIcons name={communityName} size={size} color={color} accessible={false} />;
  }
  return <Ionicons name={name as IoniconName} size={size} color={color} accessible={false} />;
}
