import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";

import { createUser, sendOTP } from "../lib/api";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email || !fullName) {
      Alert.alert("Validation", "Enter your name and email.");
      return;
    }

    try {
      setLoading(true);

      await sendOTP(email);

      setOtpSent(true);

      Alert.alert(
        "Success",
        "OTP has been sent to your email."
      );
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!otp || !password) {
      Alert.alert("Validation", "Enter OTP and password.");
      return;
    }

    try {
      setLoading(true);

      await createUser({
        email,
        full_name: fullName,
        otp,
        password,
      });

      Alert.alert(
        "Success",
        "Account created successfully!"
      );
    } catch (e: any) {
      Alert.alert("Signup Failed", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
      }}
    >
      <Text className="text-3xl font-bold text-center mb-10">
        Create Account
      </Text>

      <TextInput
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
        editable={!otpSent}
        className="border border-gray-300 rounded-xl p-4 mb-4"
      />

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        editable={!otpSent}
        keyboardType="email-address"
        autoCapitalize="none"
        className="border border-gray-300 rounded-xl p-4 mb-6"
      />

      {!otpSent ? (
        <TouchableOpacity
          onPress={handleSendOTP}
          disabled={loading}
          className="bg-blue-600 rounded-xl p-4"
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold">
              Send OTP
            </Text>
          )}
        </TouchableOpacity>
      ) : (
        <>
          <TextInput
            placeholder="OTP"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            className="border border-gray-300 rounded-xl p-4 mb-4 mt-2"
          />

          <TextInput
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            className="border border-gray-300 rounded-xl p-4 mb-6"
          />

          <TouchableOpacity
            onPress={handleSignup}
            disabled={loading}
            className="bg-green-600 rounded-xl p-4"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-center font-semibold">
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="mt-4"
            onPress={handleSendOTP}
          >
            <Text className="text-center text-blue-600">
              Resend OTP
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}