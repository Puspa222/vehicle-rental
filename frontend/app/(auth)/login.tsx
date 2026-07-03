import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  StatusBar,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { loginUser } from "../lib/api";
import * as SecureStore from 'expo-secure-store';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

const handleLogin = async () => {
  if (!email.trim() || !password) {
    Alert.alert("Validation", "Please enter both your email and password.");
    return;
  }

  try {
    setLoading(true);

    const response = await loginUser({
      email: email.trim().toLowerCase(),
      password: password,
    });

    // Store token
    // await SecureStore.setItemAsync('accessToken', response.access_token);
    
    router.push("/(tabs)/home");
  } catch (e: any) {
    Alert.alert("Login Failed", e.message || "Invalid credentials. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* Modern Back Button */}
      <View className="absolute top-14 left-6 z-10">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          className="bg-white border border-slate-200/80 rounded-full h-10 w-10 items-center justify-center shadow-sm"
        >
          <Text className="text-slate-700 text-lg font-medium">←</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        className="px-6"
      >
        <View className="py-10">

          {/* Logo Container matching Signup sizing precisely */}
          <View className="items-center justify-center mb-4">
            <Image
              source={require("../../assets/logo.png")}
              resizeMode="contain"
              style={{
                width: width * 0.8,
                height: width * 0.4,
                maxWidth: 260,
                maxHeight: 80,
              }}
            />
          </View>

          <Text className="text-2xl font-extrabold text-slate-900 text-center tracking-tight mb-1">
            Welcome Back
          </Text>
          <Text className="text-sm font-medium text-slate-400 text-center mb-6">
            Log in to manage or book your premium Sarthi rides.
          </Text>

          {/* Login Form Box Card */}
          <View className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-200/60 gap-4">

            <View>
              <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Email Address</Text>
              <TextInput
                placeholder="email@example.com"
                placeholderTextColor="#94a3b8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-slate-900 text-base font-medium"
              />
            </View>

            <View>
              <View className="flex-row justify-between items-center mb-1.5 px-1">
                <Text className="text-xs font-semibold text-slate-500">Password</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text className="text-xs font-semibold text-blue-600">Forgot?</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                placeholder="••••••••"
                placeholderTextColor="#94a3b8"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-slate-900 text-base font-medium"
              />
            </View>

            <TouchableOpacity
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
              className="bg-blue-600 rounded-2xl p-4 items-center justify-center mt-2 active:bg-blue-700 shadow-md shadow-blue-600/10"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-base font-semibold">Log In</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Clean Footer Switch-to-Signup Link */}
          <View className="flex-row justify-center items-center mt-8">
            <Text className="text-sm font-medium text-slate-400">
              New to Sarthi?
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push("/(auth)/signup")}
              className="ml-2"
            >
              <Text className="text-sm font-semibold text-blue-600 underline decoration-blue-600/30 underline-offset-4">
                Register here
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}