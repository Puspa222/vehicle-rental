import { useState, useEffect, useRef } from "react";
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
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { createUser, sendOTP, loginUser } from "../lib/api";
import { TokenStorage } from "../lib/storage";

const { width } = Dimensions.get('window');

export default function SignupScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Mode Selection: "customer" (Rider) or "vendor" (Fleet Partner)
  // Maps to backend enum values: CUSTOMER or BUSINESS_OWNER
  const initialRole = params.role === "vendor" ? "vendor" : "customer";
  const [roleMode, setRoleMode] = useState<"customer" | "vendor">(initialRole);

  // Form States
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Resend Timer States
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync roleMode if routing params change
  useEffect(() => {
    if (params.role === "vendor") {
      setRoleMode("vendor");
    } else if (params.role === "rider") {
      setRoleMode("customer");
    }
  }, [params.role]);

  // Countdown Logic
  useEffect(() => {
    if (otpSent && timer > 0) {
      intervalRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [otpSent, timer]);

  const startCountdown = () => {
    setTimer(60);
    setCanResend(false);
  };

  const handleSendOTP = async () => {
    if (!email.trim() || !fullName.trim()) {
      Alert.alert("Validation", "Please enter both your name and email.");
      return;
    }

    try {
      setLoading(true);
      await sendOTP(email.trim().toLowerCase());
      setOtpSent(true);
      startCountdown();
      Alert.alert("Success", "Verification OTP code has been sent to your email.");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to transmit OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend) return;
    try {
      setLoading(true);
      await sendOTP(email.trim().toLowerCase());
      startCountdown();
      Alert.alert("Resent", "A new verification code has been dispatched.");
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!otp.trim() || !password || !confirmPassword) {
      Alert.alert("Validation", "Please fill in the OTP and both password fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Validation", "Passwords do not match. Please verify your credentials.");
      return;
    }

    // Map roleMode to backend constants: CUSTOMER or BUSINESS_OWNER
    const backendRole = roleMode === "vendor" ? "BUSINESS_OWNER" : "CUSTOMER";

    try {
      setLoading(true);
      
      // 1. Create the user
      await createUser({
        email: email.trim().toLowerCase(),
        full_name: fullName.trim(),
        otp: otp.trim(),
        password,
        role: backendRole
      });

      // 2. Perform automatic background login to grab the access token immediately
      const loginResponse = await loginUser({
        email: email.trim().toLowerCase(),
        password: password
      });

      // 3. Save details to session/local storage
      TokenStorage.saveAccessToken(loginResponse.access_token, true);
      TokenStorage.saveUser(loginResponse);

      Alert.alert("Success", "Your Sarthi account has been safely registered and logged in!");

      // 4. Redirect based on registration role
      if (backendRole === "BUSINESS_OWNER") {
        router.replace("/(tabs)/vendor_home");
      } else {
        router.replace("/(tabs)/home");
      }
    } catch (e: any) {
      Alert.alert("Signup Failed", e.message || "Could not complete account creation");
    } finally {
      setLoading(false);
    }
  };

  // UI Theme parameters based on selected mode
  const primaryButtonColor = roleMode === "vendor" ? "bg-slate-900 active:bg-black" : "bg-blue-600 active:bg-blue-700";
  const labelTextColor = roleMode === "vendor" ? "text-primary" : "text-blue-600";

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* Low-Profile Back Button */}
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

          {/* Logo Container */}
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
            {roleMode === "vendor" ? "Join as Fleet Partner" : "Create Account"}
          </Text>
          <Text className="text-sm font-medium text-slate-400 text-center mb-6">
            {roleMode === "vendor" 
              ? "Join Nepal's premier transportation fleet network." 
              : "Verify your email to explore options on Sarthi."}
          </Text>

          {/* Segmented Switcher for Role Customization */}
          {!otpSent && (
            <View className="flex-row bg-slate-100 p-1.5 rounded-2xl mb-5 border border-slate-200/50">
              <TouchableOpacity
                onPress={() => setRoleMode("customer")}
                className={`flex-1 py-3 rounded-xl items-center justify-center ${
                  roleMode === "customer" ? "bg-white shadow-sm" : "bg-transparent"
                }`}
              >
                <Text className={`text-sm font-bold ${roleMode === "customer" ? "text-blue-600" : "text-slate-500"}`}>
                  Rider (Customer)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setRoleMode("vendor")}
                className={`flex-1 py-3 rounded-xl items-center justify-center ${
                  roleMode === "vendor" ? "bg-white shadow-sm" : "bg-transparent"
                }`}
              >
                <Text className={`text-sm font-bold ${roleMode === "vendor" ? "text-slate-900" : "text-slate-500"}`}>
                  Partner (Vendor)
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Form Box Card */}
          <View className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-200/60 gap-4">

            <View>
              <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">
                {roleMode === "vendor" ? "Company Owner Name" : "Full Name"}
              </Text>
              <TextInput
                placeholder={roleMode === "vendor" ? "e.g. Rajesh Hamal" : "Full name"}
                placeholderTextColor="#94a3b8"
                value={fullName}
                onChangeText={setFullName}
                editable={!otpSent}
                className={`bg-slate-50 border p-4 rounded-2xl text-slate-900 text-base font-medium ${
                  !otpSent ? 'border-slate-200 text-slate-900' : 'border-slate-100 text-slate-400 bg-slate-100/50'
                }`}
              />
            </View>

            <View>
              <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Email Address</Text>
              <TextInput
                placeholder="email@example.com"
                placeholderTextColor="#94a3b8"
                value={email}
                onChangeText={setEmail}
                editable={!otpSent}
                keyboardType="email-address"
                autoCapitalize="none"
                className={`bg-slate-50 border p-4 rounded-2xl text-slate-900 text-base font-medium ${
                  !otpSent ? 'border-slate-200 text-slate-900' : 'border-slate-100 text-slate-400 bg-slate-100/50'
                }`}
              />
            </View>

            {!otpSent ? (
              <TouchableOpacity
                onPress={handleSendOTP}
                disabled={loading}
                activeOpacity={0.85}
                className={`${primaryButtonColor} rounded-2xl p-4 items-center justify-center mt-2 shadow-md shadow-blue-600/10`}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white text-base font-semibold">Send Verification Code</Text>
                )}
              </TouchableOpacity>
            ) : (
              <View className="gap-4 mt-1 border-t border-slate-100 pt-4">
                <View>
                  <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Enter Verification OTP</Text>
                  <TextInput
                    placeholder=""
                    placeholderTextColor="#94a3b8"
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    maxLength={6}
                    className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-slate-900 text-base tracking-widest font-bold text-center"
                  />
                </View>

                <View>
                  <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Create Password</Text>
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-slate-900 text-base font-medium"
                  />
                </View>

                <View>
                  <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Confirm Password</Text>
                  <TextInput
                    placeholder="••••••••"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-slate-900 text-base font-medium"
                  />
                </View>

                <TouchableOpacity
                  onPress={handleSignup}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`${primaryButtonColor} rounded-2xl p-4 items-center justify-center mt-2 shadow-md`}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white text-base font-semibold">Verify & Create Account</Text>
                  )}
                </TouchableOpacity>

                {/* Countdown Timer */}
                <View className="items-center py-2">
                  {canResend ? (
                    <TouchableOpacity onPress={handleResendOTP}>
                      <Text className={`text-sm font-semibold ${labelTextColor}`}>Resend Code</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text className="text-sm font-medium text-slate-400">
                      Resend code in <Text className="font-bold text-slate-600">{timer}s</Text>
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Switch-to-Login Link */}
          <View className="flex-row justify-center items-center mt-8">
            <Text className="text-sm font-medium text-slate-400">
              Already have an account?
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push({ pathname: "/(auth)/login", params: { role: roleMode } })}
              className="ml-2"
            >
              <Text className={`text-sm font-semibold ${labelTextColor} underline underline-offset-4`}>
                Log In
              </Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}