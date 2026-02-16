import { Tabs } from "expo-router";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type TabIconProps = {
  name: React.ComponentProps<typeof Ionicons>["name"];
  filledName: React.ComponentProps<typeof Ionicons>["name"];
  color: string;
  focused: boolean;
  size: number;
};

const ACTIVE_BG = "rgba(59, 130, 246, 0.12)";

function TabIcon({ name, filledName, color, focused, size }: TabIconProps) {
  return (
    <View
      className="w-14 h-7 rounded-[14px] items-center justify-center"
      style={focused ? { backgroundColor: ACTIVE_BG } : undefined}
    >
      <Ionicons
        name={focused ? filledName : name}
        size={size}
        color={color}
      />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#3b82f6",
        tabBarInactiveTintColor: "#374151",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: -2,
        },
        tabBarStyle: {
          backgroundColor: "#f9fafb",
          borderTopWidth: 1,
          borderTopColor: "#d1d5db",
          height: 80,
          paddingTop: 8,
          paddingBottom: 20,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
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
        name="payments"
        options={{
          title: "Pagos",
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
