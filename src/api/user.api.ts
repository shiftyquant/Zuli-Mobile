import { apiClient } from "./client";

export async function getMe() {
  const { data } = await apiClient.get("/me");
  return data;
}
