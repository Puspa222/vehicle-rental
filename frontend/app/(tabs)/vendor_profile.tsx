import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import "../../global.css";

// --- Custom styled pure React Native icons to mirror Material Symbols ---
const MenuIcon = () => (
  <View className="w-5 h-4 justify-between">
    <View className="h-[2.5px] bg-primary rounded-full w-full" />
    <View className="h-[2.5px] bg-primary rounded-full w-5/6" />
    <View className="h-[2.5px] bg-primary rounded-full w-full" />
  </View>
);

const NotificationIcon = () => (
  <View className="w-5 h-5 justify-between items-center relative">
    <Text className="text-xl">🔔</Text>
    <View className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-error" />
  </View>
);

const VerifiedBadge = () => (
  <View className="bg-secondary text-on-secondary p-1 rounded-full border-2 border-white flex items-center justify-center w-6 h-6">
    <Text className="text-white text-[10px] font-bold">✓</Text>
  </View>
);

const StarIcon = () => (
  <Text className="text-amber-500 text-lg leading-4">★</Text>
);

const ChevronRightIcon = () => (
  <Text className="text-on-surface-variant text-base font-bold">▶</Text>
);

export default function VendorProfileScreen() {
  const router = useRouter();

  const handleSwitchAccount = () => {
    Alert.alert(
      "Account Switch",
      "Switching to your Customer Account...",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Confirm", onPress: () => router.replace("/(tabs)/home") }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out of Sarathi?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Log Out", onPress: () => router.replace("/") }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9ff" />

      {/* Top AppBar */}
      <View className="bg-surface border-b border-outline-variant">
        <View className="flex-row items-center justify-between px-6 py-3 h-16 w-full max-w-container-max mx-auto">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity className="p-2 active:scale-95">
              <MenuIcon />
            </TouchableOpacity>
            <Text className="font-headline-md text-2xl font-bold text-primary">Sarathi</Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity className="p-2 rounded-full hover:bg-surface-container-low transition-colors">
              <NotificationIcon />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        className="px-6 pt-4 max-w-container-max mx-auto w-full"
      >
        {/* Profile Header Section */}
        <View className="mt-4 mb-6">
          <View className="relative overflow-hidden rounded-2xl bg-primary-container p-6 shadow-sm">
            {/* Soft backdrop background decoration grid */}
            <View className="absolute inset-0 bg-blue-600/5 opacity-40 pointer-events-none" />

            <View className="relative flex-col md:flex-row items-center gap-6 z-10">
              <View className="relative">
                <View className="w-24 h-24 rounded-full border-4 border-surface-container-lowest overflow-hidden shadow-md">
                  <Image
                    source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBOwC8TkKGPeBbFJQpjWilQYEhQQWyWeVZjy9beE5za9iMkhWeQgNLuKNX0CfOu51vo_F6FAeKC1tHlof-e1mjEyERbowcp7c1psetdoFNF3O3aOiy8eIxAjGAtzA8j6nq5sbWzO5-ndbGHftLBDxSasNoHVNhlr_a7ZXR1nQXz-Cacg0wlYHAyVTs2xlnG9in7X83ymjlz5ssIaSCWOtMEdYPwXtuGwpmiEFAT2CS4tV3o-MDO_lMTMUED_CmVc8SPuSEgRwfcJm1q" }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
                <View className="absolute bottom-0 right-0">
                  <VerifiedBadge />
                </View>
              </View>

              <View className="flex-1 text-center md:text-left">
                <View className="flex-col md:flex-row md:items-center gap-2 mb-2">
                  <Text className="font-headline-lg text-2xl font-bold text-on-surface">Rajesh Hamal</Text>
                  <View className="flex-row items-center px-3 py-1 bg-secondary-container rounded-full self-center md:self-start">
                    <Text className="text-on-secondary-container font-extrabold text-[10px] mr-1">✓</Text>
                    <Text className="font-label-sm text-xs font-semibold text-on-secondary-container">
                      Verified Partner
                    </Text>
                  </View>
                </View>
                <p className="font-body-md text-sm text-on-surface-variant font-medium mb-3">ID: SAR-8829</p>
                <View className="flex-row justify-center md:justify-start">
                  <TouchableOpacity 
                    onPress={() => router.push("/vendor_kyc")}
                    className="flex-row items-center gap-1.5 px-4 py-2 bg-surface-container-lowest text-primary font-bold rounded-xl shadow-sm active:scale-95"
                  >
                    <Text className="text-primary text-sm font-semibold">✏️ Edit Profile</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Bento Grid Stats & Business Overview */}
        <View className="flex-col md:flex-row gap-6 mb-8">
          {/* Account Overview */}
          <View className="flex-1 bg-white border border-outline-variant rounded-2xl p-5 shadow-sm gap-4">
            <Text className="font-label-md text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Account Overview
            </Text>
            <View className="flex-col">
              <View className="flex-row justify-between items-center py-3 border-b border-outline-variant">
                <Text className="text-on-surface-variant text-sm font-medium">Current Status</Text>
                <View className="px-3 py-1 bg-green-100 rounded-lg">
                  <Text className="text-green-700 text-xs font-bold">Verified</Text>
                </View>
              </View>
              <View className="flex-row justify-between items-center py-3 border-b border-outline-variant">
                <Text className="text-on-surface-variant text-sm font-medium">Joined Date</Text>
                <Text className="text-on-surface font-bold text-sm">14 Oct, 2022</Text>
              </View>
              <View className="flex-row justify-between items-center py-3">
                <Text className="text-on-surface-variant text-sm font-medium">Rating</Text>
                <View className="flex-row items-center gap-1">
                  <Text className="text-on-surface font-bold text-sm">4.9</Text>
                  <StarIcon />
                </View>
              </View>
            </View>
          </View>

          {/* Business Profile */}
          <View className="flex-[2] bg-white border border-outline-variant rounded-2xl p-5 shadow-sm gap-4">
            <View className="flex-row justify-between items-center">
              <Text className="font-label-md text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Business Profile
              </Text>
              <Text className="text-primary text-base">ℹ️</Text>
            </View>
            
            <View className="flex-col md:flex-row flex-wrap gap-6 mt-1">
              <View className="min-w-[150px]">
                <Text className="text-on-surface-variant text-xs mb-1 font-medium">Business Name</Text>
                <Text className="font-headline-md text-xl font-bold text-primary">Royal Travels</Text>
              </View>
              <View className="min-w-[150px]">
                <Text className="text-on-surface-variant text-xs mb-1 font-medium">PAN Number</Text>
                <Text className="font-body-md font-bold text-base text-on-surface">602399128</Text>
              </View>
              <View className="w-full">
                <Text className="text-on-surface-variant text-xs mb-1 font-medium">Registered Address</Text>
                <View className="flex-row items-start gap-1">
                  <Text className="text-on-surface-variant">📍</Text>
                  <Text className="font-body-md text-sm text-on-surface font-medium">
                    Lazimpat, Kathmandu, Nepal
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Account Settings List */}
        <View className="mb-8">
          <Text className="font-label-md text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-4 ml-1">
            Account Settings
          </Text>
          <View className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
            
            {/* Personal Information */}
            <TouchableOpacity 
              onPress={() => router.push("/vendor_kyc")}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant active:bg-surface-container-low"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Text className="text-xl">👤</Text>
                </View>
                <View>
                  <Text className="font-body-md font-bold text-on-surface text-base">Personal Information</Text>
                  <Text className="text-xs text-on-surface-variant font-medium">Update your personal details and photo</Text>
                </View>
              </View>
              <ChevronRightIcon />
            </TouchableOpacity>

            {/* Business Settings */}
            <TouchableOpacity 
              onPress={() => router.push("/vendor_kyc")}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant active:bg-surface-container-low"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Text className="text-xl">💼</Text>
                </View>
                <View>
                  <Text className="font-body-md font-bold text-on-surface text-base">Business Settings</Text>
                  <Text className="text-xs text-on-surface-variant font-medium">Manage fleet and business documentations</Text>
                </View>
              </View>
              <ChevronRightIcon />
            </TouchableOpacity>

            {/* Documents */}
            <TouchableOpacity 
              onPress={() => router.push("/vendor_kyc")}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant active:bg-surface-container-low"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Text className="text-xl">📄</Text>
                </View>
                <View>
                  <Text className="font-body-md font-bold text-on-surface text-base">Documents</Text>
                  <Text className="text-xs text-on-surface-variant font-medium">License, PAN, and Insurance copies</Text>
                </View>
              </View>
              <ChevronRightIcon />
            </TouchableOpacity>

            {/* Payout Settings */}
            <TouchableOpacity 
              onPress={() => Alert.alert("Payout Settings", "Payout integration is coming soon.")}
              className="flex-row items-center justify-between p-4 border-b border-outline-variant active:bg-surface-container-low"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Text className="text-xl">💳</Text>
                </View>
                <View>
                  <Text className="font-body-md font-bold text-on-surface text-base">Payout Settings</Text>
                  <Text className="text-xs text-on-surface-variant font-medium">Manage bank accounts and payment schedules</Text>
                </View>
              </View>
              <ChevronRightIcon />
            </TouchableOpacity>

            {/* Help & Support */}
            <TouchableOpacity 
              onPress={() => Alert.alert("Help & Support", "Sarathi care line: 1660-01-99999")}
              className="flex-row items-center justify-between p-4 active:bg-surface-container-low"
            >
              <View className="flex-row items-center gap-4">
                <View className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center">
                  <Text className="text-xl">❓</Text>
                </View>
                <View>
                  <Text className="font-body-md font-bold text-on-surface text-base">Help & Support</Text>
                  <Text className="text-xs text-on-surface-variant font-medium">Contact Sarathi care or read FAQs</Text>
                </View>
              </View>
              <ChevronRightIcon />
            </TouchableOpacity>

          </View>
        </View>

        {/* Actions section */}
        <View className="gap-4">
          <TouchableOpacity 
            onPress={handleSwitchAccount}
            activeOpacity={0.8}
            className="w-full py-4 bg-white border border-primary rounded-2xl active:scale-95 transition-all flex-row items-center justify-center gap-2"
          >
            <Text className="text-primary text-lg">⇄</Text>
            <Text className="font-label-md text-base text-primary font-bold">Switch to Customer Account</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleLogout}
            activeOpacity={0.8}
            className="w-full py-4 flex-row items-center justify-center gap-2 rounded-2xl active:bg-error-container/20"
          >
            <Text className="text-error text-lg">🚪</Text>
            <Text className="font-label-md text-base text-error font-bold">Logout</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Custom Bottom Navigation Bar (Matches dashboard tabs for uniform routing) */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-outline-variant/60 bg-white flex-row justify-around items-center h-16 w-full pb-safe">
        <TouchableOpacity 
          onPress={() => router.replace("/vendor_home")}
          className="flex-col items-center justify-center"
        >
          <Text className="text-xl opacity-60">🧭</Text>
          <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Dashboard</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => Alert.alert("Fleet", "Fleet Management screen is under construction.")}
          className="flex-col items-center justify-center"
        >
          <Text className="text-xl opacity-60">🚗</Text>
          <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Fleet</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => Alert.alert("Bookings", "Bookings history screen is under construction.")}
          className="flex-col items-center justify-center"
        >
          <Text className="text-xl opacity-60">📅</Text>
          <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Bookings</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-col items-center justify-center bg-secondary-container px-4 py-1.5 rounded-full">
          <Text className="text-xl">👤</Text>
          <Text className="font-label-sm text-[10px] text-on-secondary-container font-bold">Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
