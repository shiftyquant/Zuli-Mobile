import React, { useCallback, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  type ViewToken,
  type ViewabilityConfig,
  type ListRenderItemInfo,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFeed } from "../hooks";
import { FeedCard } from "../components/FeedCard";
import type { FeedItem } from "../types";

const COLUMN_GAP = 4;
const HORIZONTAL_PADDING = 4;
const NUM_COLUMNS = 2;
const DEFAULT_ADDRESS = "Calle 63 # 14-22";

const viewabilityConfig: ViewabilityConfig = {
  itemVisiblePercentThreshold: 60,
};

function Header({ topInset }: { topInset: number }) {
  return (
    <View
      className="flex-row items-center justify-between px-3 pb-2 gap-2 bg-zuli-app"
      style={{ paddingTop: topInset + 8 }}
    >
      <Pressable className="flex-1 flex-row items-center gap-1 min-w-0">
        <View className="w-6 items-center justify-center">
          <Ionicons name="location-sharp" size={16} color="#111" />
        </View>
        <Text className="text-sm font-medium text-zuli-text-primary shrink" numberOfLines={1}>
          {DEFAULT_ADDRESS}
        </Text>
      </Pressable>
      <Pressable className="w-10 h-10 rounded-full items-center justify-center">
        <Ionicons name="search" size={20} color="#111" />
      </Pressable>
    </View>
  );
}

function Filters() {
  return (
    <View className="flex-row items-center px-3 pb-2.5 gap-2 bg-zuli-app">
      <View className="flex-row items-center gap-1.5 bg-zuli-primary-500 rounded-full px-4 py-2 border border-zuli-primary-500">
        <Ionicons name="checkmark" size={14} color="#fff" />
        <Text className="text-[13px] font-medium text-white">Servicios</Text>
      </View>
      <Pressable className="rounded-full px-4 py-2 border border-zuli-border bg-white">
        <Text className="text-[13px] font-medium text-zuli-text-primary">
          Urgente
        </Text>
      </Pressable>
    </View>
  );
}

function ListHeader({ topInset }: { topInset: number }) {
  return (
    <View>
      <Header topInset={topInset} />
      <Filters />
    </View>
  );
}

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { data, loading, loadMore, refresh } = useFeed();
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set());

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const ids = new Set<string>();
      viewableItems.forEach((token) => {
        if (token.isViewable && token.item) {
          ids.add((token.item as FeedItem).id);
        }
      });
      setVisibleIds(ids);
    }
  ).current;

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<FeedItem>) => {
      const isLeftColumn = index % NUM_COLUMNS === 0;
      return (
        <View
          className="flex-1"
          style={{ marginRight: isLeftColumn ? COLUMN_GAP : 0 }}
        >
          <FeedCard item={item} isActive={visibleIds.has(item.id)} />
        </View>
      );
    },
    [visibleIds]
  );

  const keyExtractor = useCallback((item: FeedItem) => item.id, []);

  const listHeader = useCallback(
    () => <ListHeader topInset={insets.top} />,
    [insets.top]
  );

  return (
    <View className="flex-1 bg-zuli-app">
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={NUM_COLUMNS}
        ListHeaderComponent={listHeader}
        contentContainerStyle={{ paddingHorizontal: HORIZONTAL_PADDING, paddingBottom: 80 }}
        columnWrapperStyle={{ marginBottom: COLUMN_GAP }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        onRefresh={refresh}
        refreshing={loading}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        initialNumToRender={4}
        windowSize={5}
        removeClippedSubviews
        stickyHeaderIndices={[0]}
      />

      <Pressable
        className="absolute right-3.5 w-16 h-16 rounded-full overflow-hidden bg-white"
        style={{
          bottom: insets.bottom + 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
          elevation: 6,
        }}
      >
        <Image
          source={require("@/assets/images/zuli-ai-fab.png")}
          className="w-16 h-16 rounded-full"
        />
      </Pressable>
    </View>
  );
}
