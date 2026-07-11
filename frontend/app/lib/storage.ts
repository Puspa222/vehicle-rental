import { Platform } from "react-native";

// Simple persistent memory store fallback for mobile platforms
let memStorage: Record<string, string> = {};

export const TokenStorage = {
  saveAccessToken: (token: string, persist: boolean = true) => {
    if (Platform.OS === "web") {
      if (persist) {
        window.localStorage.setItem("access_token", token);
      } else {
        window.sessionStorage.setItem("access_token", token);
      }
    } else {
      memStorage["access_token"] = token;
    }
  },

  getAccessToken: (): string | null => {
    if (Platform.OS === "web") {
      return (
        window.localStorage.getItem("access_token") ||
        window.sessionStorage.getItem("access_token")
      );
    }
    return memStorage["access_token"] || null;
  },

  clearToken: () => {
    if (Platform.OS === "web") {
      window.localStorage.removeItem("access_token");
      window.sessionStorage.removeItem("access_token");
    } else {
      memStorage = {};
    }
  },

  saveUser: (user: any) => {
    const userStr = JSON.stringify(user);
    if (Platform.OS === "web") {
      window.localStorage.setItem("user_profile", userStr);
    } else {
      memStorage["user_profile"] = userStr;
    }
  },

  getUser: (): any | null => {
    if (Platform.OS === "web") {
      const data = window.localStorage.getItem("user_profile");
      return data ? JSON.parse(data) : null;
    }
    const data = memStorage["user_profile"];
    return data ? JSON.parse(data) : null;
  }
};
