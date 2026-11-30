
import { Platform } from "react-native";

export function obterUrlApi(): string {
  const urlApi = process.env.EXPO_PUBLIC_API_URL;

  if (urlApi) {
    return urlApi.replace(/\/$/, "");
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000";
  }

  return "http://localhost:3000";
}
