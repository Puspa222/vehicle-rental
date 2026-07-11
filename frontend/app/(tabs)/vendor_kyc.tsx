import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import "../../global.css";

// --- Custom styled pure React Native icons for premium look and high compatibility ---
const MenuIcon = () => (
  <View className="w-5 h-4 justify-between">
    <View className="h-[2.5px] bg-primary rounded-full w-full" />
    <View className="h-[2.5px] bg-primary rounded-full w-5/6" />
    <View className="h-[2.5px] bg-primary rounded-full w-full" />
  </View>
);

const PersonIcon = () => (
  <View className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center shadow-sm">
    <View className="w-3.5 h-3.5 rounded-full bg-primary" />
    <View className="w-6 h-3 rounded-t-full bg-primary mt-0.5" />
  </View>
);

const InfoIcon = ({ color = "text-on-secondary-container", border = "border-on-secondary-container" }) => (
  <View className={`w-5 h-5 rounded-full border ${border} items-center justify-center`}>
    <Text className={`${color} font-extrabold text-[11px] leading-3`}>i</Text>
  </View>
);

const CheckIcon = () => (
  <View className="w-5 h-5 rounded-full bg-secondary items-center justify-center">
    <Text className="text-white font-extrabold text-[10px]">✓</Text>
  </View>
);

const LockIcon = () => (
  <View className="w-6 h-6 rounded-full bg-primary-container items-center justify-center">
    <Text className="text-primary font-bold text-xs">🔒</Text>
  </View>
);

// Dropdown picker option items
const PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
];

const DISTRICTS = ["Kathmandu", "Lalitpur", "Bhaktapur", "Kaski"];

const LOCAL_BODIES = [
  "Kathmandu Metropolitan City",
  "Lalitpur Metropolitan City",
  "Pokhara Metropolitan City",
];

export default function VendorKYCScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // --- Step 1 (Personal Details) States ---
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [citizenship, setCitizenship] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // --- Step 2 (Business Details) States ---
  const [businessName, setBusinessName] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [localBody, setLocalBody] = useState("");
  const [ward, setWard] = useState("");
  const [street, setStreet] = useState("");

  // --- Step 3 (Documents) States ---
  const [citizenFrontFile, setCitizenFrontFile] = useState<string | null>(null);
  const [citizenBackFile, setCitizenBackFile] = useState<string | null>(null);
  const [panCardFile, setPanCardFile] = useState<string | null>(null);
  const [companyRegFile, setCompanyRegFile] = useState<string | null>(null);
  
  // Scanning state mapping for file uploads
  const [scanning, setScanning] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  // --- Dropdown Picker Modal States ---
  const [pickerType, setPickerType] = useState<"province" | "district" | "localBody" | null>(null);

  // --- Focused / Touched fields validation styling ---
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  // --- Input Validation Helpers ---
  const validateFullName = (val: string) => val.trim().length >= 3;
  const validateDob = (val: string) => /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
  const validateCitizenship = (val: string) => val.trim().length >= 5;
  const validatePhone = (val: string) => /^\d{10}$/.test(val.trim());
  const validateAddress = (val: string) => val.trim().length >= 8;

  const validateBusinessName = (val: string) => val.trim().length >= 3;
  const validateRegNumber = (val: string) => /^\d{9}$/.test(val.trim()); // 9 digit PAN validation
  const validateProvince = (val: string) => val !== "";
  const validateDistrict = (val: string) => val !== "";
  const validateLocalBody = (val: string) => val !== "";
  const validateWard = (val: string) => val.trim().length >= 1;
  const validateStreet = (val: string) => val.trim().length >= 3;

  const isFieldValid = (field: string) => {
    switch (field) {
      // Step 1
      case "fullName": return validateFullName(fullName);
      case "dob": return validateDob(dob);
      case "citizenship": return validateCitizenship(citizenship);
      case "phone": return validatePhone(phone);
      case "address": return validateAddress(address);
      // Step 2
      case "businessName": return validateBusinessName(businessName);
      case "regNumber": return validateRegNumber(regNumber);
      case "province": return validateProvince(province);
      case "district": return validateDistrict(district);
      case "localBody": return validateLocalBody(localBody);
      case "ward": return validateWard(ward);
      case "street": return validateStreet(street);
      default: return true;
    }
  };

  const handleBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    setFocusedField(null);
  };

  const getInputClass = (field: string) => {
    const isFocused = focusedField === field;
    const isTouched = touchedFields[field];
    const isValid = isFieldValid(field);

    let borderStyle = "border-outline-variant";
    if (isFocused) {
      borderStyle = "border-primary";
    } else if (isTouched) {
      borderStyle = isValid ? "border-secondary" : "border-error";
    }

    return `w-full px-4 py-3 bg-white border ${borderStyle} rounded-xl text-on-surface font-medium text-base`;
  };

  // --- Action handlers ---
  const handleSaveDraft = () => {
    Alert.alert(
      "Draft Saved",
      `Your Step ${currentStep} progress has been successfully saved to local draft storage.`
    );
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      const allTouched = { fullName: true, dob: true, citizenship: true, phone: true, address: true };
      setTouchedFields(allTouched);

      if (
        validateFullName(fullName) &&
        validateDob(dob) &&
        validateCitizenship(citizenship) &&
        validatePhone(phone) &&
        validateAddress(address)
      ) {
        setCurrentStep(2);
      } else {
        Alert.alert("Validation Failure", "Please resolve errors before proceeding to Step 2.");
      }
    } else if (currentStep === 2) {
      const allTouched = {
        ...touchedFields,
        businessName: true,
        regNumber: true,
        province: true,
        district: true,
        localBody: true,
        ward: true,
        street: true,
      };
      setTouchedFields(allTouched);

      if (
        validateBusinessName(businessName) &&
        validateRegNumber(regNumber) &&
        validateProvince(province) &&
        validateDistrict(district) &&
        validateLocalBody(localBody) &&
        validateWard(ward) &&
        validateStreet(street)
      ) {
        setCurrentStep(3);
      } else {
        Alert.alert("Validation Failure", "Please resolve errors before proceeding to Step 3.");
      }
    }
  };

  const handleSubmitKYC = () => {
    if (!citizenFrontFile || !citizenBackFile || !panCardFile || !companyRegFile) {
      Alert.alert("Incomplete", "Please upload all required documentation before submitting.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        "KYC Submitted",
        "Your vendor profile details have been uploaded successfully. Platform admins will review and verify your KYC credentials within 24-48 hours.",
        [{ text: "Great", onPress: () => router.replace("/(tabs)/vendor_home") }]
      );
    }, 1500);
  };

  const triggerUpload = (docType: "front" | "back" | "pan" | "reg", label: string) => {
    setScanning(prev => ({ ...prev, [docType]: true }));
    
    // Simulate selection and scanner check latency
    setTimeout(() => {
      setScanning(prev => ({ ...prev, [docType]: false }));
      const filename = `${label}_Doc.jpg`;
      if (docType === "front") setCitizenFrontFile(filename);
      if (docType === "back") setCitizenBackFile(filename);
      if (docType === "pan") setPanCardFile(filename);
      if (docType === "reg") setCompanyRegFile(filename);
    }, 1200);
  };

  const renderPickerModal = () => {
    let data: string[] = [];
    let title = "";
    let onSelect = (val: string) => {};

    if (pickerType === "province") {
      data = PROVINCES;
      title = "Select Province";
      onSelect = (val) => {
        setProvince(val);
        setTouchedFields((prev) => ({ ...prev, province: true }));
      };
    } else if (pickerType === "district") {
      data = DISTRICTS;
      title = "Select District";
      onSelect = (val) => {
        setDistrict(val);
        setTouchedFields((prev) => ({ ...prev, district: true }));
      };
    } else if (pickerType === "localBody") {
      data = LOCAL_BODIES;
      title = "Select Local Body";
      onSelect = (val) => {
        setLocalBody(val);
        setTouchedFields((prev) => ({ ...prev, localBody: true }));
      };
    }

    return (
      <Modal visible={pickerType !== null} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl p-6 max-h-[60%]">
            <View className="flex-row justify-between items-center mb-4 pb-2 border-b border-outline-variant">
              <Text className="text-lg font-bold text-on-surface">{title}</Text>
              <TouchableOpacity onPress={() => setPickerType(null)}>
                <Text className="text-primary font-bold text-base">Done</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={data}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item);
                    setPickerType(null);
                  }}
                  className="py-4 border-b border-outline-variant/30 flex-row justify-between items-center"
                >
                  <Text className="text-base text-on-surface font-medium">{item}</Text>
                  {((pickerType === "province" && province === item) ||
                    (pickerType === "district" && district === item) ||
                    (pickerType === "localBody" && localBody === item)) && (
                    <Text className="text-primary font-bold">✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    );
  };

  // Helper values for progress metrics
  const stepPercentage = currentStep === 1 ? "33%" : currentStep === 2 ? "66%" : "90%";

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <StatusBar barStyle="dark-content" backgroundColor="#f9f9ff" />
      
      {/* TopAppBar header */}
      <View className="bg-surface border-b border-outline-variant">
        <View className="flex-row items-center justify-between px-6 py-3 h-16 w-full max-w-container-max mx-auto">
          <View className="flex-row items-center gap-3">
            {currentStep > 1 ? (
              <TouchableOpacity 
                onPress={() => setCurrentStep(prev => prev - 1)}
                className="p-2 rounded-full hover:bg-surface-container-low transition-colors active:scale-95"
              >
                <Text className="text-primary text-xl font-bold">←</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity className="p-2 active:scale-95">
                <MenuIcon />
              </TouchableOpacity>
            )}
            <Text className="font-headline-lg text-2xl text-primary tracking-tight">Sarathi</Text>
          </View>
          <View className="flex-row items-center gap-4">
            <Text className="hidden md:flex font-label-md text-sm text-on-surface-variant">
              Registration
            </Text>
            <PersonIcon />
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: currentStep === 3 ? 120 : 40 }}
          className="px-6 py-8 max-w-4xl mx-auto w-full"
        >
          {/* Progress Bar / Complete Indicator */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-2">
              <View>
                <Text className="font-label-sm text-xs font-semibold text-on-surface-variant uppercase tracking-widest">
                  Step {currentStep} of 3
                </Text>
                <Text className="font-headline-md text-lg font-bold text-on-surface">
                  {currentStep === 1 ? "Personal Details" : currentStep === 2 ? "Business Details" : "Documents Upload"}
                </Text>
              </View>
              <Text className="font-label-md text-sm text-primary font-bold">
                {stepPercentage} Complete
              </Text>
            </View>
            <View className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <View 
                className="h-full bg-primary transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(0,63,177,0.3)]" 
                style={{ width: stepPercentage }}
              />
            </View>
          </View>

          {/* Form Description Subtext */}
          <Text className="font-body-md text-base text-on-surface-variant mb-6">
            {currentStep === 1 
              ? "Please provide your legal identity information to begin the verification process."
              : currentStep === 2 
              ? "Tell us more about your transportation company to get verified."
              : "Please upload clear photos or digital copies of your legal documents for verification."}
          </Text>

          {/* Form Sections */}
          <View className="space-y-6">

            {/* STEP 1: PERSONAL DETAILS */}
            {currentStep === 1 && (
              <View className="bg-white rounded-2xl border border-outline-variant p-6 shadow-sm gap-5">
                {/* Full Name */}
                <View className="gap-1.5">
                  <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                    Full Name (As per Citizenship)
                  </Text>
                  <View className="relative justify-center">
                    <TextInput
                      className={getInputClass("fullName")}
                      placeholder="e.g. Anish Magar"
                      placeholderTextColor="#737686"
                      value={fullName}
                      onChangeText={setFullName}
                      onFocus={() => setFocusedField("fullName")}
                      onBlur={() => handleBlur("fullName")}
                    />
                    <Text className="absolute right-4 text-base text-outline">👤</Text>
                  </View>
                  {touchedFields.fullName && !validateFullName(fullName) && (
                    <Text className="text-xs text-error ml-1">Name must be at least 3 characters</Text>
                  )}
                </View>

                {/* DOB & Citizenship Grid */}
                <View className="flex-row gap-4">
                  {/* DOB */}
                  <View className="flex-1 gap-1.5">
                    <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                      Date of Birth
                    </Text>
                    <TextInput
                      className={getInputClass("dob")}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#737686"
                      value={dob}
                      onChangeText={setDob}
                      onFocus={() => setFocusedField("dob")}
                      onBlur={() => handleBlur("dob")}
                      keyboardType="numeric"
                      maxLength={10}
                    />
                    {touchedFields.dob && !validateDob(dob) && (
                      <Text className="text-xs text-error ml-1">Use YYYY-MM-DD format</Text>
                    )}
                  </View>

                  {/* Citizenship No */}
                  <View className="flex-1 gap-1.5">
                    <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                      Citizenship Number
                    </Text>
                    <TextInput
                      className={getInputClass("citizenship")}
                      placeholder="00-00-00-00000"
                      placeholderTextColor="#737686"
                      value={citizenship}
                      onChangeText={setCitizenship}
                      onFocus={() => setFocusedField("citizenship")}
                      onBlur={() => handleBlur("citizenship")}
                    />
                    {touchedFields.citizenship && !validateCitizenship(citizenship) && (
                      <Text className="text-xs text-error ml-1">Must be at least 5 characters</Text>
                    )}
                  </View>
                </View>

                {/* Contact Number */}
                <View className="gap-1.5">
                  <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                    Contact Number
                  </Text>
                  <View className="flex-row items-center">
                    <View className="px-4 py-3 bg-surface-container-high border border-r-0 border-outline-variant rounded-l-xl justify-center h-[50px]">
                      <Text className="font-label-md text-base text-on-surface-variant font-bold">+977</Text>
                    </View>
                    <TextInput
                      className={`${getInputClass("phone").replace("rounded-xl", "rounded-r-xl rounded-l-none")} flex-1 h-[50px]`}
                      placeholder="98XXXXXXXX"
                      placeholderTextColor="#737686"
                      value={phone}
                      onChangeText={setPhone}
                      onFocus={() => setFocusedField("phone")}
                      onBlur={() => handleBlur("phone")}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                  {touchedFields.phone && !validatePhone(phone) && (
                    <Text className="text-xs text-error ml-1">Enter a valid 10-digit mobile number</Text>
                  )}
                </View>

                {/* Address */}
                <View className="gap-1.5">
                  <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                    Permanent Address
                  </Text>
                  <TextInput
                    className={`${getInputClass("address")} min-h-[90px] pt-3 text-left`}
                    placeholder="Street, Ward No, Municipality, District"
                    placeholderTextColor="#737686"
                    value={address}
                    onChangeText={setAddress}
                    onFocus={() => setFocusedField("address")}
                    onBlur={() => handleBlur("address")}
                    multiline={true}
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                  {touchedFields.address && !validateAddress(address) && (
                    <Text className="text-xs text-error ml-1">Enter full address details (min. 8 characters)</Text>
                  )}
                </View>

                {/* Navigation Buttons */}
                <View className="flex-row items-center justify-between mt-6 pt-4 border-t border-outline-variant">
                  <TouchableOpacity
                    onPress={handleSaveDraft}
                    activeOpacity={0.8}
                    className="px-6 py-3 border border-primary rounded-full active:scale-95 transition-all"
                  >
                    <Text className="font-label-md text-sm text-primary font-bold">Save Draft</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleNextStep}
                    activeOpacity={0.85}
                    className="flex-row items-center gap-2 px-8 py-3 bg-primary rounded-full shadow-sm active:scale-95 transition-all"
                  >
                    <Text className="font-label-md text-sm text-white font-bold">Next Step</Text>
                    <Text className="text-white text-base font-bold">→</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 2: BUSINESS DETAILS (Bento Grid Layout) */}
            {currentStep === 2 && (
              <View className="gap-6">
                
                {/* Bento Card 1: General Info (Identity) */}
                <View className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm gap-4">
                  <View className="flex-row items-center gap-2.5 mb-1">
                    <Text className="text-xl">🏢</Text>
                    <Text className="font-headline-md text-lg font-bold text-on-surface">General Information</Text>
                  </View>

                  <View className="gap-1.5">
                    <label className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1" htmlFor="business_name">
                      Business Name
                    </label>
                    <TextInput
                      className={getInputClass("businessName")}
                      placeholder="e.g. Himalayan Travels Pvt. Ltd."
                      placeholderTextColor="#737686"
                      value={businessName}
                      onChangeText={setBusinessName}
                      onFocus={() => setFocusedField("businessName")}
                      onBlur={() => handleBlur("businessName")}
                    />
                    {touchedFields.businessName && !validateBusinessName(businessName) && (
                      <Text className="text-xs text-error ml-1">Business Name must be at least 3 characters</Text>
                    )}
                  </View>

                  <View className="gap-1.5">
                    <label className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1" htmlFor="reg_number">
                      Registration Number (PAN/VAT)
                    </label>
                    <TextInput
                      className={getInputClass("regNumber")}
                      placeholder="9-digit PAN number"
                      placeholderTextColor="#737686"
                      value={regNumber}
                      onChangeText={setRegNumber}
                      onFocus={() => setFocusedField("regNumber")}
                      onBlur={() => handleBlur("regNumber")}
                      keyboardType="numeric"
                      maxLength={9}
                    />
                    {touchedFields.regNumber && !validateRegNumber(regNumber) && (
                      <Text className="text-xs text-error ml-1">Registration PAN must be exactly 9 numeric digits</Text>
                    )}
                  </View>
                </View>

                {/* Bento Row: Jurisdiction & Detailed Address */}
                <View className="flex-col md:flex-row gap-6">
                  
                  {/* Bento Card 2: Jurisdiction */}
                  <View className="flex-1 bg-white border border-outline-variant rounded-2xl p-6 shadow-sm gap-4">
                    <View className="flex-row items-center gap-2.5 mb-1">
                      <Text className="text-xl">📍</Text>
                      <Text className="font-headline-md text-lg font-bold text-on-surface">Jurisdiction</Text>
                    </View>

                    {/* Province */}
                    <View className="gap-1.5">
                      <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                        Province
                      </Text>
                      <TouchableOpacity
                        onPress={() => setPickerType("province")}
                        activeOpacity={0.9}
                        className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl flex-row justify-between items-center"
                      >
                        <Text className={`font-medium text-base ${province ? "text-on-surface" : "text-outline"}`}>
                          {province || "Select Province"}
                        </Text>
                        <Text className="text-xs text-outline">▼</Text>
                      </TouchableOpacity>
                      {touchedFields.province && !validateProvince(province) && (
                        <Text className="text-xs text-error ml-1">Province is required</Text>
                      )}
                    </View>

                    {/* District */}
                    <View className="gap-1.5">
                      <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                        District
                      </Text>
                      <TouchableOpacity
                        onPress={() => setPickerType("district")}
                        activeOpacity={0.9}
                        className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl flex-row justify-between items-center"
                      >
                        <Text className={`font-medium text-base ${district ? "text-on-surface" : "text-outline"}`}>
                          {district || "Select District"}
                        </Text>
                        <Text className="text-xs text-outline">▼</Text>
                      </TouchableOpacity>
                      {touchedFields.district && !validateDistrict(district) && (
                        <Text className="text-xs text-error ml-1">District is required</Text>
                      )}
                    </View>

                    {/* Local Body */}
                    <View className="gap-1.5">
                      <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                        Local Body (Municipality/VDC)
                      </Text>
                      <TouchableOpacity
                        onPress={() => setPickerType("localBody")}
                        activeOpacity={0.9}
                        className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-xl flex-row justify-between items-center"
                      >
                        <Text className={`font-medium text-base ${localBody ? "text-on-surface" : "text-outline"}`}>
                          {localBody || "Select Local Body"}
                        </Text>
                        <Text className="text-xs text-outline">▼</Text>
                      </TouchableOpacity>
                      {touchedFields.localBody && !validateLocalBody(localBody) && (
                        <Text className="text-xs text-error ml-1">Local body is required</Text>
                      )}
                    </View>
                  </View>

                  {/* Bento Card 3: Specific Address */}
                  <View className="flex-1 bg-white border border-outline-variant rounded-2xl p-6 shadow-sm gap-4">
                    <View className="flex-row items-center gap-2.5 mb-1">
                      <Text className="text-xl">🗺️</Text>
                      <Text className="font-headline-md text-lg font-bold text-on-surface">Detailed Address</Text>
                    </View>

                    {/* Ward No */}
                    <View className="gap-1.5">
                      <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                        Ward Number
                      </Text>
                      <TextInput
                        className={getInputClass("ward")}
                        placeholder="e.g. 10"
                        placeholderTextColor="#737686"
                        value={ward}
                        onChangeText={setWard}
                        onFocus={() => setFocusedField("ward")}
                        onBlur={() => handleBlur("ward")}
                        keyboardType="numeric"
                      />
                      {touchedFields.ward && !validateWard(ward) && (
                        <Text className="text-xs text-error ml-1">Ward number is required</Text>
                      )}
                    </View>

                    {/* Street Name / Tole */}
                    <View className="gap-1.5">
                      <Text className="font-label-sm text-xs font-semibold text-on-surface-variant ml-1">
                        Street Name / Tole
                      </Text>
                      <TextInput
                        className={getInputClass("street")}
                        placeholder="e.g. New Baneshwor Street"
                        placeholderTextColor="#737686"
                        value={street}
                        onChangeText={setStreet}
                        onFocus={() => setFocusedField("street")}
                        onBlur={() => handleBlur("street")}
                      />
                      {touchedFields.street && !validateStreet(street) && (
                        <Text className="text-xs text-error ml-1">Street name must be at least 3 characters</Text>
                      )}
                    </View>

                    <View className="bg-surface-container-low rounded-xl p-3 border border-dashed border-outline/50 flex-row items-start gap-2 mt-2">
                      <Text className="text-xs text-on-surface-variant font-bold leading-3">ℹ</Text>
                      <Text className="text-[11px] text-on-surface-variant leading-relaxed">
                        This information will be used for your official vendor agreement.
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Bento Card 4: Map Visual & Physical Verification */}
                <View className="bg-white border border-outline-variant rounded-2xl overflow-hidden shadow-sm h-48 relative">
                  <Image
                    source={{ uri: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800" }}
                    className="w-full h-full opacity-35"
                    resizeMode="cover"
                  />
                  <View className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent p-6 justify-center">
                    <View className="max-w-[70%]">
                      <Text className="font-label-sm text-xs text-primary font-bold uppercase tracking-wider">
                        Verification Note
                      </Text>
                      <Text className="font-headline-md text-lg font-bold text-on-surface mt-0.5">
                        Physical Verification
                      </Text>
                      <Text className="font-body-sm text-[12px] text-on-surface-variant mt-1 leading-relaxed">
                        A Sarathi field agent may visit your registered office address for onboarding verification.
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Action Buttons */}
                <View className="flex-row flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant">
                  <TouchableOpacity
                    onPress={() => setCurrentStep(1)}
                    activeOpacity={0.8}
                    className="flex-row items-center gap-1 px-5 py-3 rounded-full hover:bg-slate-100 active:scale-95"
                  >
                    <Text className="text-on-surface-variant text-base font-bold">←</Text>
                    <Text className="font-label-md text-sm text-on-surface-variant font-bold">
                      Back to Personal Details
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-row gap-3 flex-1 md:flex-initial justify-end">
                    <TouchableOpacity
                      onPress={handleSaveDraft}
                      activeOpacity={0.8}
                      className="px-6 py-3 border border-primary rounded-full active:scale-95"
                    >
                      <Text className="font-label-md text-sm text-primary font-bold">Save Draft</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleNextStep}
                      activeOpacity={0.85}
                      className="flex-row items-center gap-2 px-8 py-3 bg-primary rounded-full shadow-sm active:scale-95"
                    >
                      <Text className="font-label-md text-sm text-white font-bold">Next: Documents</Text>
                      <Text className="text-white text-base font-bold">→</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* STEP 3: DOCUMENT UPLOADS */}
            {currentStep === 3 && (
              <View className="gap-6">
                
                {/* Documents Bento Grid */}
                <View className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Citizenship Front */}
                  <View className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
                    <View className="flex-row justify-between items-center">
                      <Text className="font-label-md text-sm text-on-surface font-bold">
                        Citizenship Front <Text className="text-error">*</Text>
                      </Text>
                      <View className="bg-error-container px-2 py-0.5 rounded-full">
                        <Text className="text-on-error-container text-[9px] font-bold uppercase tracking-tight">Required</Text>
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      onPress={() => triggerUpload("front", "Citizenship_Front")}
                      activeOpacity={0.85}
                      className={`border-2 border-dashed border-outline-variant rounded-xl items-center justify-center py-8 px-4 ${
                        citizenFrontFile ? "bg-secondary-container/10 border-secondary" : "bg-white hover:bg-surface-container-low"
                      }`}
                    >
                      {scanning.front ? (
                        <View className="items-center gap-2">
                          <ActivityIndicator color="#003fb1" />
                          <Text className="text-xs text-on-surface-variant font-medium">Scanning document...</Text>
                        </View>
                      ) : citizenFrontFile ? (
                        <View className="items-center gap-1.5">
                          <Text className="text-2xl text-secondary">✓</Text>
                          <Text className="text-primary font-bold text-sm">Change File</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF</Text>
                        </View>
                      ) : (
                        <View className="items-center gap-1.5">
                          <Text className="text-3xl text-outline-variant">📄</Text>
                          <Text className="text-primary font-bold text-sm">Tap to Upload</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF (Max 5MB)</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-1.5">
                      {citizenFrontFile ? (
                        <>
                          <CheckIcon />
                          <Text className="text-[11px] text-secondary font-bold">File Selected: {citizenFrontFile}</Text>
                        </>
                      ) : (
                        <>
                          <InfoIcon color="text-outline" border="border-outline" />
                          <Text className="text-[11px] text-on-surface-variant font-semibold">Not Uploaded</Text>
                        </>
                      )}
                    </View>
                  </View>

                  {/* Citizenship Back */}
                  <View className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
                    <View className="flex-row justify-between items-center">
                      <Text className="font-label-md text-sm text-on-surface font-bold">
                        Citizenship Back <Text className="text-error">*</Text>
                      </Text>
                      <View className="bg-error-container px-2 py-0.5 rounded-full">
                        <Text className="text-on-error-container text-[9px] font-bold uppercase tracking-tight">Required</Text>
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      onPress={() => triggerUpload("back", "Citizenship_Back")}
                      activeOpacity={0.85}
                      className={`border-2 border-dashed border-outline-variant rounded-xl items-center justify-center py-8 px-4 ${
                        citizenBackFile ? "bg-secondary-container/10 border-secondary" : "bg-white hover:bg-surface-container-low"
                      }`}
                    >
                      {scanning.back ? (
                        <View className="items-center gap-2">
                          <ActivityIndicator color="#003fb1" />
                          <Text className="text-xs text-on-surface-variant font-medium">Scanning document...</Text>
                        </View>
                      ) : citizenBackFile ? (
                        <View className="items-center gap-1.5">
                          <Text className="text-2xl text-secondary">✓</Text>
                          <Text className="text-primary font-bold text-sm">Change File</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF</Text>
                        </View>
                      ) : (
                        <View className="items-center gap-1.5">
                          <Text className="text-3xl text-outline-variant">🪪</Text>
                          <Text className="text-primary font-bold text-sm">Tap to Upload</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF (Max 5MB)</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-1.5">
                      {citizenBackFile ? (
                        <>
                          <CheckIcon />
                          <Text className="text-[11px] text-secondary font-bold">File Selected: {citizenBackFile}</Text>
                        </>
                      ) : (
                        <>
                          <InfoIcon color="text-outline" border="border-outline" />
                          <Text className="text-[11px] text-on-surface-variant font-semibold">Not Uploaded</Text>
                        </>
                      )}
                    </View>
                  </View>

                  {/* PAN Card */}
                  <View className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
                    <View className="flex-row justify-between items-center">
                      <Text className="font-label-md text-sm text-on-surface font-bold">
                        PAN Card <Text className="text-error">*</Text>
                      </Text>
                      <View className="bg-error-container px-2 py-0.5 rounded-full">
                        <Text className="text-on-error-container text-[9px] font-bold uppercase tracking-tight">Required</Text>
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      onPress={() => triggerUpload("pan", "PAN_Card")}
                      activeOpacity={0.85}
                      className={`border-2 border-dashed border-outline-variant rounded-xl items-center justify-center py-8 px-4 ${
                        panCardFile ? "bg-secondary-container/10 border-secondary" : "bg-white hover:bg-surface-container-low"
                      }`}
                    >
                      {scanning.pan ? (
                        <View className="items-center gap-2">
                          <ActivityIndicator color="#003fb1" />
                          <Text className="text-xs text-on-surface-variant font-medium">Scanning document...</Text>
                        </View>
                      ) : panCardFile ? (
                        <View className="items-center gap-1.5">
                          <Text className="text-2xl text-secondary">✓</Text>
                          <Text className="text-primary font-bold text-sm">Change File</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF</Text>
                        </View>
                      ) : (
                        <View className="items-center gap-1.5">
                          <Text className="text-3xl text-outline-variant">🏦</Text>
                          <Text className="text-primary font-bold text-sm">Tap to Upload</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF (Max 5MB)</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-1.5">
                      {panCardFile ? (
                        <>
                          <CheckIcon />
                          <Text className="text-[11px] text-secondary font-bold">File Selected: {panCardFile}</Text>
                        </>
                      ) : (
                        <>
                          <InfoIcon color="text-outline" border="border-outline" />
                          <Text className="text-[11px] text-on-surface-variant font-semibold">Not Uploaded</Text>
                        </>
                      )}
                    </View>
                  </View>

                  {/* Company Registration */}
                  <View className="bg-surface border border-outline-variant rounded-2xl p-5 flex flex-col gap-3">
                    <View className="flex-row justify-between items-center">
                      <Text className="font-label-md text-sm text-on-surface font-bold">
                        Company Registration <Text className="text-error">*</Text>
                      </Text>
                      <View className="bg-error-container px-2 py-0.5 rounded-full">
                        <Text className="text-on-error-container text-[9px] font-bold uppercase tracking-tight">Required</Text>
                      </View>
                    </View>
                    
                    <TouchableOpacity
                      onPress={() => triggerUpload("reg", "Company_Registration")}
                      activeOpacity={0.85}
                      className={`border-2 border-dashed border-outline-variant rounded-xl items-center justify-center py-8 px-4 ${
                        companyRegFile ? "bg-secondary-container/10 border-secondary" : "bg-white hover:bg-surface-container-low"
                      }`}
                    >
                      {scanning.reg ? (
                        <View className="items-center gap-2">
                          <ActivityIndicator color="#003fb1" />
                          <Text className="text-xs text-on-surface-variant font-medium">Scanning document...</Text>
                        </View>
                      ) : companyRegFile ? (
                        <View className="items-center gap-1.5">
                          <Text className="text-2xl text-secondary">✓</Text>
                          <Text className="text-primary font-bold text-sm">Change File</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF</Text>
                        </View>
                      ) : (
                        <View className="items-center gap-1.5">
                          <Text className="text-3xl text-outline-variant">💼</Text>
                          <Text className="text-primary font-bold text-sm">Tap to Upload</Text>
                          <Text className="text-xs text-on-surface-variant">Format: JPG, PNG, or PDF (Max 5MB)</Text>
                        </View>
                      )}
                    </TouchableOpacity>

                    <View className="flex-row items-center gap-1.5">
                      {companyRegFile ? (
                        <>
                          <CheckIcon />
                          <Text className="text-[11px] text-secondary font-bold">File Selected: {companyRegFile}</Text>
                        </>
                      ) : (
                        <>
                          <InfoIcon color="text-outline" border="border-outline" />
                          <Text className="text-[11px] text-on-surface-variant font-semibold">Not Uploaded</Text>
                        </>
                      )}
                    </View>
                  </View>

                </View>

                {/* Privacy Note Card */}
                <View className="mt-4 p-4 bg-surface-container-low rounded-2xl flex-row items-start gap-4 border border-primary-fixed/30">
                  <LockIcon />
                  <View className="flex-1 gap-1">
                    <Text className="font-body-sm text-sm text-on-surface-variant leading-relaxed">
                      <Text className="font-semibold text-on-surface">Privacy Note:</Text> Your documents are encrypted and stored securely. They are only used for business verification purposes.
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Render Modal Dropdowns */}
      {renderPickerModal()}

      {/* Fixed Sticky Footer for Document Upload Action Bar (matches HTML structure for Step 3) */}
      {currentStep === 3 ? (
        <View className="absolute bottom-0 left-0 right-0 bg-surface border-t border-outline-variant z-50 shadow-md">
          <View className="max-w-4xl mx-auto px-6 py-4 flex-row items-center justify-between gap-4">
            <TouchableOpacity
              onPress={() => setCurrentStep(2)}
              activeOpacity={0.8}
              className="flex-1 flex-row items-center justify-center gap-1.5 px-6 py-3.5 rounded-xl border border-outline bg-white active:scale-95"
            >
              <Text className="text-on-surface font-semibold text-sm">◀ Back</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSubmitKYC}
              disabled={loading}
              activeOpacity={0.85}
              className="flex-[2] flex-row items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary shadow-lg shadow-primary/20 active:scale-95"
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white font-semibold text-sm">Submit for Verification</Text>
                  <Text className="text-white text-base font-bold">→</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Mobile Custom Bottom Navigation Bar for other steps */
        <View className="md:hidden border-t border-outline-variant/60 bg-white flex-row justify-around items-center h-16 w-full pb-safe">
          <TouchableOpacity className="flex-col items-center justify-center">
            <Text className="text-xl">🧭</Text>
            <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Explore</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-col items-center justify-center">
            <Text className="text-xl">📅</Text>
            <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-col items-center justify-center bg-secondary-container px-4 py-1.5 rounded-full">
            <Text className="text-xl">🚗</Text>
            <Text className="font-label-sm text-[10px] text-on-secondary-container font-bold">Listings</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-col items-center justify-center">
            <Text className="text-xl">👤</Text>
            <Text className="font-label-sm text-[10px] text-on-surface-variant font-medium">Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
