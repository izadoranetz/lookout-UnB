import { Platform } from "react-native";
import Constants from "expo-constants";
export function obterUrlApi(): string {
  const urlApi = process.env.EXPO_PUBLIC_API_URL;
  if (urlApi) return urlApi.replace(/\/$/, "");
  // Expo Go via LAN: usa o host do Metro, não localhost do celular.
  if (Platform.OS !== "web") {
    const host = Constants.expoConfig?.hostUri?.split(":")[0];
    if (host && /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host) && host !== "127.0.0.1") return `http://${host}:3000`;
  }
  return Platform.OS === "android" ? "http://10.0.2.2:3000" : "http://localhost:3000";
}
