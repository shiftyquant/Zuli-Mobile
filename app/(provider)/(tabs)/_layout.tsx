import { useMemo } from "react";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useProviderUiStore } from "@/src/store/providerUiStore";
import { useChatStore } from "@/src/store/chatStore";

const ZULI_PRIMARY = "#3b82f6";
const ZULI_NEUTRAL = "#374151";
const TAB_BAR_BG = "#ffffff";
const TAB_BAR_BORDER = "#e5e7eb";

type TabIconProps = {
  name: React.ComponentProps<typeof Ionicons>["name"];
  filledName: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  focused: boolean;
  size: number;
};

function TabIcon({ name, filledName, color, focused, size }: TabIconProps) {
  return (
    <View className="items-center justify-center">
      <Ionicons
        name={focused ? filledName : name}
        size={size}
        color={color}
      />
    </View>
  );
}

function useUnreadChatsCount(): number {
  const chats = useChatStore((s) => s.chats);
  const currentUserId = useChatStore((s) => s.currentUserId);
  return useMemo(() => {
    let count = 0;
    for (const chat of Object.values(chats)) {
      if (!chat.participants.some((p) => p.id === currentUserId)) continue;
      for (const m of chat.messages ?? []) {
        if (m.senderId !== currentUserId && m.status !== "read") count++;
      }
    }
    return count;
  }, [chats, currentUserId]);
}

export default function ProviderTabsLayout() {
  const unreadChatsCount = useUnreadChatsCount();
  const pendingServicesCount = useProviderUiStore((s) => s.pendingServicesCount);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ZULI_PRIMARY,
        tabBarInactiveTintColor: ZULI_NEUTRAL,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginTop: 2 },
        tabBarStyle: {
          backgroundColor: TAB_BAR_BG,
          borderTopWidth: 1,
          borderTopColor: TAB_BAR_BORDER,
          height: 80,
          paddingTop: 8,
          paddingBottom: 20,
          elevation: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, focused, size }) => (
            <TabIcon
              name="home-outline"
              filledName="home"
              color={color}
              focused={focused}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: "Mis servicios",
          tabBarBadge:
            pendingServicesCount > 0 ? pendingServicesCount : undefined,
          tabBarIcon: ({ color, focused, size }) => (
            <TabIcon
              name="clipboard-outline"
              filledName="clipboard"
              color={color}
              focused={focused}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chats"
        options={{
          title: "Chats",
          tabBarBadge: unreadChatsCount > 0 ? unreadChatsCount : undefined,
          tabBarIcon: ({ color, focused, size }) => (
            <TabIcon
              name="chatbubble-outline"
              filledName="chatbubble"
              color={color}
              focused={focused}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: "Billetera",
          tabBarIcon: ({ color, focused, size }) => (
            <TabIcon
              name="wallet-outline"
              filledName="wallet"
              color={color}
              focused={focused}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused, size }) => (
            <TabIcon
              name="settings-outline"
              filledName="settings"
              color={color}
              focused={focused}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
