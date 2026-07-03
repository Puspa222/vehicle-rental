import * as SecureStore from 'expo-secure-store';
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import "../global.css";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      
      if (token) {
        // Token exists, redirect to main app
        router.replace("/(tabs)/home");
      }
    } catch (error) {
      console.error("Error checking authentication:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading indicator while checking auth
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  return (
    <>
      {/* Light modern status bar seamlessly blending into the slate background */}
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      <SafeAreaView className="flex-1 ">
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }}
          showsVerticalScrollIndicator={false}
          className="px-6"
        >
          {/* Top Hero Section */}
          <View className="flex-1 justify-center items-center pt-12 pb-6">
            <Text className="text-xl font-semibold uppercase tracking-widest text-slate-700 mb-3">
              Welcome to,
            </Text>

            {/* Logo Container with aspect ratio */}
            <View className="items-center justify-center mb-4" style={{ width: 450, height: 200 }}>
              <Image
                source={require("../assets/logo.png")}
                resizeMode="contain"
                style={{
                  width: '100%',
                  height: '100%',
                  aspectRatio: 6, // Adjust based on your logo (width/height ratio)
                }}
              />
            </View>
            <Text className="text-center text-sm font-medium text-slate-600 max-w-[240px] leading-relaxed">
              Rent your favorite ride anywhere, anytime.
            </Text>
          </View>

          {/* Bottom Action Section: Glassmorphism-inspired modern interface */}
          <View className="pb-10 w-full">
            <View className="bg-white/80 border border-slate-200/50 rounded-[32px] p-6 shadow-xl shadow-slate-100/40">
              <Text className="text-lg font-bold text-slate-900 mb-1">
                Get Started
              </Text>
              <Text className="text-xs font-medium text-slate-400 mb-6">
                Select an account type to continue
              </Text>

              {/* Rider Option: Premium Blue */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: "/(auth)/signup", params: { role: "rider" } })}
                className="bg-blue-600 rounded-2xl p-4 flex-row items-center justify-between shadow-md shadow-blue-500/10 active:opacity-95"
              >
                <View>
                  <Text className="text-white text-base font-semibold tracking-tight">
                    Sign Up as Rider
                  </Text>
                  <Text className="text-blue-200 text-xs mt-0.5 font-medium">
                    I want to browse and rent vehicles
                  </Text>
                </View>
                <Text className="text-white text-lg font-light pr-1">→</Text>
              </TouchableOpacity>

              {/* Vendor Option: Sleek Dark Slate */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: "/(auth)/signup", params: { role: "vendor" } })}
                className="bg-slate-900 rounded-2xl p-4 flex-row items-center justify-between mt-3 shadow-md shadow-slate-900/10 active:opacity-95"
              >
                <View>
                  <Text className="text-white text-base font-semibold tracking-tight">
                    Join as Vendor
                  </Text>
                  <Text className="text-slate-400 text-xs mt-0.5 font-medium">
                    I want to list and manage fleets
                  </Text>
                </View>
                <Text className="text-white text-lg font-light pr-1">→</Text>
              </TouchableOpacity>
            </View>

            {/* Subtle, Clean Footer Login Link */}
            <View className="flex-row justify-center items-center mt-8">
              <Text className="text-sm font-medium text-slate-400">
                Already have an account?
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => router.push("/(auth)/login")}
                className="ml-2"
              >
                <Text className="text-sm font-semibold text-blue-600 underline decoration-blue-600/30 underline-offset-4">
                  Log In
                </Text>
              </TouchableOpacity>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>
    </>
  );
}