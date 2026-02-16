import React from "react";
import { Pressable } from "react-native";
import * as Haptics from "expo-haptics";

type Props = React.ComponentProps<typeof Pressable>;

export function HapticTab({ onPressIn, ...rest }: Props) {
  return (
    <Pressable
      {...rest}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === "ios") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        onPressIn?.(ev);
      }}
    />
  );
}
