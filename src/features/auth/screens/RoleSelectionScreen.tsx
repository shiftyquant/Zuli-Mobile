import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const PRIMARY = "#3b82f6";
const PRIMARY_50 = "#eff6ff";
const TEXT_PRIMARY = "#111827";
const TEXT_MUTED = "#6b7280";
const BORDER_NEUTRAL = "#e5e7eb";
const BG_CARD = "#f3f4f6";
const BG_WHITE = "#ffffff";

type Role = "user" | "provider" | null;

const OPTIONS: {
  value: "user" | "provider";
  label: string;
  subtitle: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
}[] = [
  {
    value: "user",
    label: "Busco servicios",
    subtitle: "Encuentra prestadores verificados",
    iconName: "search",
  },
  {
    value: "provider",
    label: "Ofrezco servicios",
    subtitle: "Publica tu perfil y recibe solicitudes",
    iconName: "briefcase-outline",
  },
];

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role>(null);

  const handleContinue = () => {
    if (selectedRole === null) return;
    if (selectedRole === "user") {
      router.push("/name");
    } else {
      router.push("/provider-onboarding");
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        <Text style={styles.title}>¿Cómo quieres usar Zuli?</Text>

        <View style={styles.cards}>
          {OPTIONS.map((opt) => {
            const isSelected = selectedRole === opt.value;
            return (
              <Pressable
                key={opt.value}
                style={[
                  styles.card,
                  isSelected && styles.cardSelected,
                ]}
                onPress={() => setSelectedRole(opt.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${opt.label}. ${opt.subtitle}`}
              >
                <View
                  style={[
                    styles.iconWrap,
                    isSelected ? styles.iconWrapSelected : styles.iconWrapDefault,
                  ]}
                >
                  <Ionicons
                    name={opt.iconName}
                    size={24}
                    color={isSelected ? BG_WHITE : TEXT_MUTED}
                  />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{opt.label}</Text>
                  <Text style={styles.cardSubtitle}>{opt.subtitle}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[styles.button, selectedRole === null && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={selectedRole === null}
        >
          <Text style={styles.buttonText}>Continuar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    maxWidth: 390,
    alignSelf: "center",
    width: "100%",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: TEXT_PRIMARY,
    textAlign: "center",
    marginBottom: 32,
  },
  cards: {
    gap: 16,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: BORDER_NEUTRAL,
    backgroundColor: BG_CARD,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardSelected: {
    borderColor: PRIMARY,
    backgroundColor: PRIMARY_50,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  iconWrapDefault: {
    backgroundColor: BG_WHITE,
  },
  iconWrapSelected: {
    backgroundColor: PRIMARY,
  },
  cardText: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: TEXT_PRIMARY,
  },
  cardSubtitle: {
    fontSize: 14,
    color: TEXT_MUTED,
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  button: {
    width: "100%",
    height: 48,
    backgroundColor: PRIMARY,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: BG_WHITE,
  },
});
