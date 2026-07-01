import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";

type CreateUserRequest = {
  email: string;
  full_name: string;
  otp: string;
  password: string;
};

export default function SignUpScreen() {
  const [form, setForm] = useState<CreateUserRequest>({
    email: "",
    full_name: "",
    otp: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const updateField = (
    key: keyof CreateUserRequest,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSignup = async () => {
    if (
      !form.email ||
      !form.full_name ||
      !form.otp ||
      !form.password
    ) {
      Alert.alert("Validation", "Please fill all fields.");
      return;
    }

    try {
      setLoading(true);

      // Replace with your backend URL
      const response = await fetch(
        "http://YOUR_API_URL/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      Alert.alert("Success", "Account created successfully!");
    } catch (error: any) {
      Alert.alert("Error", error.message);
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
      <Text className="text-3xl font-bold text-center mb-8">
        Create Account
      </Text>

      <TextInput
        placeholder="Full Name"
        value={form.full_name}
        onChangeText={(text) => updateField("full_name", text)}
        className="border border-gray-300 rounded-xl p-4 mb-4"
      />

      <TextInput
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={form.email}
        onChangeText={(text) => updateField("email", text)}
        className="border border-gray-300 rounded-xl p-4 mb-4"
      />

      <TextInput
        placeholder="OTP"
        keyboardType="number-pad"
        value={form.otp}
        onChangeText={(text) => updateField("otp", text)}
        className="border border-gray-300 rounded-xl p-4 mb-4"
      />

      <TextInput
        placeholder="Password"
        secureTextEntry
        value={form.password}
        onChangeText={(text) => updateField("password", text)}
        className="border border-gray-300 rounded-xl p-4 mb-6"
      />

      <TouchableOpacity
        disabled={loading}
        onPress={handleSignup}
        className="bg-blue-600 rounded-xl p-4"
      >
        <Text className="text-white text-center font-semibold text-lg">
          {loading ? "Creating..." : "Sign Up"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

