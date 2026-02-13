import React, { useEffect, useRef } from "react";
import { View, Text, Dimensions } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import type { FeedItem } from "../types";

const COLUMN_GAP = 4;
const HORIZONTAL_PADDING = 4;
const NUM_COLUMNS = 2;
const SCREEN_WIDTH = Dimensions.get("window").width;
const CARD_WIDTH =
  (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - COLUMN_GAP * (NUM_COLUMNS - 1)) /
  NUM_COLUMNS;
const CARD_HEIGHT = CARD_WIDTH * (16 / 9);

interface FeedCardProps {
  item: FeedItem;
  isActive: boolean;
}

function FeedCardInner({ item, isActive }: FeedCardProps) {
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    if (isActive) {
      videoRef.current.playAsync();
    } else {
      videoRef.current.pauseAsync();
      videoRef.current.setPositionAsync(0);
    }
  }, [isActive]);

  const formattedPrice = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(item.estimatedPrice);

  return (
    <View
      className="rounded-lg overflow-hidden bg-black"
      style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
    >
      <Video
        ref={videoRef}
        source={{ uri: item.videoUrl }}
        className="absolute inset-0"
        resizeMode={ResizeMode.COVER}
        isMuted
        shouldPlay={false}
        isLooping={false}
        posterSource={{ uri: item.thumbnailUrl }}
        usePoster
      />

      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.2)", "rgba(0,0,0,0.7)"]}
        locations={[0, 0.5, 1]}
        className="absolute inset-0 justify-end px-1.5 pb-2"
      >
        <View className="flex-row items-center gap-1">
          <Text className="text-white text-[13px] font-bold shrink leading-[18px]" numberOfLines={1}>
            {item.provider.name}
          </Text>
          <View className="flex-row items-center gap-0.5">
            <Text className="text-white/90 text-[11px] font-medium">
              {item.provider.rating}
            </Text>
            <Text className="text-zuli-primary-500 text-[13px] leading-4">★</Text>
          </View>
        </View>

        <Text className="text-white/80 text-[11px] mt-0.5" numberOfLines={1}>
          {item.provider.category}
        </Text>

        <Text className="text-white/80 text-[11px] mt-0.5" numberOfLines={1}>
          {formattedPrice}
        </Text>
      </LinearGradient>
    </View>
  );
}

export const FeedCard = React.memo(FeedCardInner);
