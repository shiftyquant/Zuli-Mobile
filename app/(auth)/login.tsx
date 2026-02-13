import { View, Text, Button } from "react-native";
import { useAuthStore } from "@/src/store/authStore";
import { loginRequest } from "@/src/features/auth/api";

export default function LoginScreen() {
  const handleLogin = async () => {
    const response = await loginRequest("test@email.com", "123456");
    useAuthStore.getState().setAuth(response);
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Login Screen</Text>
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}
