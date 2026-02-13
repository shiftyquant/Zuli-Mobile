import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "zuli_token";

export const saveAccessToken = (token: string) =>
  SecureStore.setItemAsync(TOKEN_KEY, token);

export const getAccessToken = () =>
  SecureStore.getItemAsync(TOKEN_KEY);

export const removeAccessToken = () =>
  SecureStore.deleteItemAsync(TOKEN_KEY);

