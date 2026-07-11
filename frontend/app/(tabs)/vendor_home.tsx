import React, { useState } from "react";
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

// --- Custom styled pure React Native icons for premium rendering ---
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

export default function VendorHomeScreen() {
  const router = useRouter();
  const [activeBookingRequests, setActiveBookingRequests] = useState(true);
  const [activeBookingsCount, setActiveBookingsCount] = useState(24);

  const handleAcceptRequest = () => {
    setActiveBookingRequests(false);
    setActiveBookingsCount(prev => prev + 1);
    Alert.alert(
      "Booking Accepted",
      "The pokhara trip booking request for Toyota Scorpio has been accepted. Customer has been notified."
    );
  };

  const handleDeclineRequest = () => {
    setActiveBookingRequests(false);
    Alert.alert("Booking Declined", "The booking request has been declined.");
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9ff" />

      {/* TopAppBar */}
      <View className="bg-surface border-b border-outline-variant">
        <View className="flex-row items-center justify-between px-6 py-3 h-16 w-full max-w-container-max mx-auto">
          <View className="flex-row items-center gap-3">
            <TouchableOpacity className="p-2 active:scale-95">
              <MenuIcon />
            </TouchableOpacity>
            <Text className="font-headline-lg-mobile text-xl font-bold text-primary tracking-tight">Sarathi</Text>
          </View>
          
          <View className="flex-row items-center gap-3">
            <TouchableOpacity className="p-2 rounded-full hover:bg-surface-container-low">
              <NotificationIcon />
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => router.push("/vendor_profile")}
              className="w-10 h-10 rounded-full border-2 border-primary-container overflow-hidden active:scale-95 transition-transform"
            >
              <Image
                source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBOwC8TkKGPeBbFJQpjWilQYEhQQWyWeVZjy9beE5za9iMkhWeQgNLuKNX0CfOu51vo_F6FAeKC1tHlof-e1mjEyERbowcp7c1psetdoFNF3O3aOiy8eIxAjGAtzA8j6nq5sbWzO5-ndbGHftLBDxSasNoHVNhlr_a7ZXR1nQXz-Cacg0wlYHAyVTs2xlnG9in7X83ymjlz5ssIaSCWOtMEdYPwXtuGwpmiEFAT2CS4tV3o-MDO_lMTMUED_CmVc8SPuSEgRwfcJm1q" }}
                className="w-full h-full"
                resizeMode="cover"
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 100 }}
        className="px-6 pt-6 max-w-container-max mx-auto w-full"
      >
        {/* Earnings Overview Section */}
        <View className="mb-6">
          <View className="bg-primary p-6 rounded-2xl shadow-lg relative overflow-hidden">
            {/* Absolute decorative gradient bubble background */}
            <View className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            
            <View className="relative z-10 gap-2">
              <Text className="font-label-md text-xs font-bold text-white/90 uppercase tracking-wider">
                Earnings This Month
              </Text>
              <Text className="font-headline-lg text-3xl font-extrabold text-white">
                Rs. 1,42,500
              </Text>
              
              <View className="flex-row items-center gap-1.5 bg-white/10 px-3.5 py-1 rounded-full self-start mt-2">
                <Text className="text-secondary-fixed text-xs font-bold">📈 +12.5% from last month</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Key Metrics Row */}
        <View className="flex-row gap-4 mb-6">
          {/* Active Bookings Card */}
          <View className="flex-1 bg-white border border-outline-variant p-4 rounded-2xl justify-between h-36 shadow-sm">
            <View>
              <Text className="font-label-md text-xs font-bold text-on-surface-variant">Active Bookings</Text>
              <Text className="font-headline-lg text-2xl font-bold text-on-surface mt-1">{activeBookingsCount}</Text>
            </View>
            
            {/* Overlapping customer avatars */}
            <View className="flex-row items-center mt-3">
              <View className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 items-center justify-center -mr-2 z-30">
                <Text className="text-[9px] font-bold text-primary">JD</Text>
              </View>
              <View className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 items-center justify-center -mr-2 z-20">
                <Text className="text-[9px] font-bold text-secondary">SA</Text>
              </View>
              <View className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 items-center justify-center -mr-2 z-10">
                <Text className="text-[9px] font-bold text-tertiary">RK</Text>
              </View>
              <View className="w-8 h-8 rounded-full border-2 border-white bg-primary-container items-center justify-center z-0">
                <Text className="text-[9px] text-on-primary-container font-extrabold">+20</Text>
              </View>
            </View>
          </View>

          {/* Total Vehicles Card */}
          <View className="flex-1 bg-white border border-outline-variant p-4 rounded-2xl justify-between h-36 shadow-sm">
            <View>
              <Text className="font-label-md text-xs font-bold text-on-surface-variant">Total Vehicles</Text>
              <Text className="font-headline-lg text-2xl font-bold text-on-surface mt-1">08</Text>
            </View>
            
            <View className="mt-3">
              <View className="flex-row items-center gap-1.5 px-2.5 py-1 bg-secondary-container/30 rounded-lg self-start">
                <View className="w-2 h-2 rounded-full bg-secondary" />
                <Text className="text-[10px] font-bold text-on-secondary-container">6 Available</Text>
              </View>
              <Text className="text-[10px] text-on-surface-variant mt-1.5 font-medium ml-1">2 in Maintenance</Text>
            </View>
          </View>
        </View>

        {/* Bento Columns: Vehicles & Activities */}
        <View className="flex-col lg:flex-row gap-6">
          
          {/* Vehicle Management Column */}
          <View className="flex-[2] gap-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-headline-md text-lg font-bold text-on-surface">Vehicle Management</Text>
              <TouchableOpacity className="flex-row items-center">
                <Text className="text-primary text-xs font-bold">View All</Text>
                <Text className="text-primary text-xs font-bold ml-1">▶</Text>
              </TouchableOpacity>
            </View>

            {/* Vehicle Card 1 */}
            <TouchableOpacity 
              activeOpacity={0.9}
              className="bg-white border border-outline-variant rounded-2xl overflow-hidden flex-col sm:flex-row shadow-sm hover:shadow-md active:scale-[0.99] transition-all"
            >
              <View className="w-full sm:w-48 h-40 sm:h-36 relative">
                <Image
                  source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuC5sZUTxF2oNqSx_tmZir3VkqK5zhiqA-xzjvPRZbCAniHkLJdwnS5hZY75JR1mMnFxeNAkoijhk8945tG-dKkRa1Xh16d9bZS2gqlm_gFOV330fkqReRT4z6G3iAI_D-inHOYAWBkGUtQw5Nt79HVmUcXjGubKNhBPXAYdXaoI_fQOZWXMVRbcnIeYxdhMeakv2oqy5zeNBzokdVUkfhNVT7MI0c07YM38_xG0JOYmy760WQgQTMZf05UBqC2D48ojb6ywGNA3tUPP" }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
                <View className="absolute top-3 left-3 px-2 py-1 bg-secondary-container rounded shadow-sm">
                  <Text className="text-on-secondary-container text-[9px] font-bold">AVAILABLE</Text>
                </View>
              </View>

              <View className="p-4 flex-1 justify-between gap-3">
                <View className="flex-row justify-between items-start">
                  <View>
                    <Text className="font-headline-md text-base font-bold text-on-surface">Toyota Scorpio</Text>
                    <Text className="font-label-sm text-xs text-on-surface-variant font-semibold mt-0.5">
                      BA 2 PA 4567 • 4WD SUV
                    </Text>
                  </View>
                  <Text className="text-on-surface-variant text-lg">⋮</Text>
                </View>
                
                <View className="flex-row items-center justify-between mt-auto">
                  <View className="flex-row items-center gap-1">
                    <Text className="text-xs">📊</Text>
                    <Text className="font-label-sm text-xs text-on-surface-variant font-bold">85% Utilization</Text>
                  </View>
                  <Text className="text-primary font-bold text-sm">Rs. 8,500/day</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Vehicle Card 2 */}
            <TouchableOpacity 
              activeOpacity={0.9}
              className="bg-white border border-outline-variant rounded-2xl overflow-hidden flex-col sm:flex-row shadow-sm hover:shadow-md active:scale-[0.99] transition-all"
            >
              <View className="w-full sm:w-48 h-40 sm:h-36 relative">
                <Image
                  source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuD-SjYoNCs6AO8o57GlGhebiYqjCvyDUZNDX0dVt07rNKiO7BrrmxqoZq1x_hhbkCRldLabWpMzdcv8O__8GaXLl2kC5Zn3skZQqfKJChXDlaVf9J0EyQr8GyMCj7gVxLyZqzJaWb1Pw2RSG7P7IaE-HcsX0gzhi7WbDDPoM5LCTjV1GMkeaX48EGyRwRJQTqEn5T9JIsxUeK-YxeM5NY8M8J9bzmuxe2oQ6e6ePi1h8DHPqET7d25RWwoFb-GAX3Ou1LyYH9nzcVcR" }}
                  className="w-full h-full opacity-60"
                  resizeMode="cover"
                />
                <View className="absolute top-3 left-3 px-2 py-1 bg-on-tertiary-container rounded shadow-sm">
                  <Text className="text-tertiary-container text-[9px] font-bold">RENTED</Text>
                </View>
              </View>

              <View className="p-4 flex-1 justify-between gap-3">
                <View className="flex-row justify-between items-start">
                  <View>
                    <Text className="font-headline-md text-base font-bold text-on-surface">Mahindra XUV700</Text>
                    <Text className="font-label-sm text-xs text-on-surface-variant font-semibold mt-0.5">
                      BAG 3 CHA 1234 • Luxury SUV
                    </Text>
                  </View>
                  <Text className="text-on-surface-variant text-lg">⋮</Text>
                </View>
                
                <View className="flex-row items-center justify-between mt-auto">
                  <View className="flex-row items-center gap-1">
                    <Text className="text-xs">👤</Text>
                    <Text className="font-label-sm text-xs text-on-surface-variant font-bold">Rented by: John Doe</Text>
                  </View>
                  <Text className="text-primary font-bold text-sm">Rs. 12,000/day</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Recent Activity Feed Column */}
          <View className="flex-1 mt-6 lg:mt-0 gap-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-headline-md text-lg font-bold text-on-surface">Recent Activity</Text>
              <Text className="text-on-surface-variant text-base cursor-pointer">⏳</Text>
            </View>

            <View className="bg-white border border-outline-variant rounded-2xl p-4 gap-4 shadow-sm">
              
              {/* Activity Request Item 1 */}
              {activeBookingRequests && (
                <View className="flex-row gap-3 pb-4 border-b border-outline-variant/65">
                  <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center shrink-0">
                    <Text className="text-primary text-base font-bold">🚨</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-body-md text-sm text-on-surface leading-tight">
                      <Text className="font-bold">New Booking Request</Text> for Toyota Scorpio
                    </Text>
                    <Text className="font-label-sm text-[11px] text-on-surface-variant font-medium mt-1">
                      2 mins ago • Pokhara Trip
                    </Text>
                    
                    <View className="flex-row gap-2 mt-3 w-full">
                      <TouchableOpacity 
                        onPress={handleAcceptRequest}
                        className="flex-1 py-2 bg-primary rounded-lg items-center active:scale-95"
                      >
                        <Text className="text-white text-xs font-bold">Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={handleDeclineRequest}
                        className="flex-1 py-2 border border-outline rounded-lg items-center active:scale-95"
                      >
                        <Text className="text-on-surface-variant text-xs font-bold">Decline</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {/* Activity Item 2 */}
              <View className="flex-row gap-3 pb-4 border-b border-outline-variant/65">
                <View className="w-10 h-10 rounded-full bg-secondary/10 items-center justify-center shrink-0">
                  <Text className="text-secondary text-base font-bold">🛡️</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-body-md text-sm text-on-surface leading-tight">
                    <Text className="font-bold">Document Verified</Text>
                  </Text>
                  <Text className="font-label-sm text-[11px] text-on-surface-variant font-medium mt-1">
                    2 hours ago • Bluebook for BA 2 PA 4567
                  </Text>
                </View>
              </View>

              {/* Activity Item 3 */}
              <View className="flex-row gap-3">
                <View className="w-10 h-10 rounded-full bg-error-container/20 items-center justify-center shrink-0">
                  <Text className="text-error text-base font-bold">🔧</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-body-md text-sm text-on-surface leading-tight">
                    <Text className="font-bold">Maintenance Alert</Text>
                  </Text>
                  <Text className="font-label-sm text-[11px] text-on-surface-variant font-medium mt-1">
                    5 hours ago • Hyundai Creta needs servicing
                  </Text>
                </View>
              </View>

              <TouchableOpacity 
                onPress={() => Alert.alert("Activities", "Activity log history is under construction.")}
                className="w-full py-2.5 border-t border-outline-variant mt-2 items-center"
              >
                <Text className="text-primary font-bold text-xs">View All Activities</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        onPress={() => Alert.alert("Add Vehicle", "Add New Vehicle form is under construction.")}
        activeOpacity={0.8}
        className="absolute bottom-24 right-6 w-14 h-14 bg-primary rounded-full shadow-lg items-center justify-center active:scale-90 z-50"
      >
        <Text className="text-white text-3xl font-light leading-9">+</Text>
      </TouchableOpacity>

      {/* Bottom Navigation Bar */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-outline-variant bg-white flex-row justify-around items-center h-16 w-full pb-safe">
        <TouchableOpacity className="flex-col items-center justify-center bg-secondary-container px-4 py-1.5 rounded-full">
          <Text className="text-xl">🧭</Text>
          <Text className="font-label-sm text-[10px] text-on-secondary-container font-bold">Dashboard</Text>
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
          className="flex-col items-center justify-center relative"
        >
          <Text className="text-xl opacity-60">📅</Text>
          <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Bookings</Text>
          <View className="absolute -top-1.5 right-1 w-4 h-4 bg-error rounded-full items-center justify-center">
            <Text className="text-white text-[9px] font-bold">3</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => router.push("/vendor_profile")}
          className="flex-col items-center justify-center"
        >
          <Text className="text-xl opacity-60">👤</Text>
          <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
