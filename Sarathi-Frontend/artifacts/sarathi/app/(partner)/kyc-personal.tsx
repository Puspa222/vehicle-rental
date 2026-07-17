import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useColors } from '@/hooks/useColors';
import { api, uploadToCloudinary } from '@/lib/api';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { useDialog } from '@/context/DialogContext';

export default function KycPersonalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const dialog = useDialog();

  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [contact1, setContact1] = useState('');
  const [contact2, setContact2] = useState('');
  const [citizenshipFront, setCitizenshipFront] = useState('');
  const [citizenshipBack, setCitizenshipBack] = useState('');
  const [uploadingFront, setUploadingFront] = useState(false);
  const [uploadingBack, setUploadingBack] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

 async function pickImage(side: 'front' | 'back') {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    // For web, these options help
    allowsEditing: false,
    aspect: undefined,
  });
  
  if (result.canceled) return;
  
  const asset = result.assets[0];
  const uri = asset.uri;
  
  console.log('Picked image:', {
    uri: uri,
    type: asset.type,
    mimeType: asset.mimeType,
    fileName: asset.fileName,
    width: asset.width,
    height: asset.height,
  });

  // Upload the image
  try {
    const url = await uploadToCloudinary(uri);
    console.log('Uploaded to Cloudinary:', url);
    
    if (side === 'front') {
      setCitizenshipFront(url);
    } else {
      setCitizenshipBack(url);
    }
  } catch (error) {
    dialog.alert('Upload Failed', error instanceof Error ? error.message : 'Failed to upload image');
  }
}

  function validate() {
    const errs: Record<string, string> = {};
    if (!firstName.trim()) errs.firstName = 'Required';
    if (!lastName.trim()) errs.lastName = 'Required';
    if (!address.trim()) errs.address = 'Required';
    if (!contact1.trim()) errs.contact1 = 'Required';
    if (!citizenshipFront) errs.front = 'Upload citizenship front photo';
    if (!citizenshipBack) errs.back = 'Upload citizenship back photo';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleNext() {
    if (!validate()) return;
    setLoading(true);
    try {
      // Match the API schema exactly
      await api.owner.create({
        first_name: firstName.trim(),
        middle_name: middleName.trim() || undefined,
        last_name: lastName.trim(),
        address: address.trim(),
        contact_number1: contact1.trim(),
        contact_number2: contact2.trim() || undefined,
        citizenship_front: citizenshipFront,
        citizenship_back: citizenshipBack,
      });
      router.push('/(partner)/kyc-business');
    } catch (e: unknown) {
      dialog.alert('Error', e instanceof Error ? e.message : 'Submission failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.step, { color: colors.mutedForeground }]}>Step 1 of 2</Text>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Personal Details</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: '50%', backgroundColor: colors.primary }]} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.row}>
          <View style={styles.oneThird}>
            <Input label="First Name" value={firstName} onChangeText={setFirstName} placeholder="First" error={errors.firstName} />
          </View>
          <View style={styles.oneThird}>
            <Input label="Middle Name" value={middleName} onChangeText={setMiddleName} placeholder="Middle" />
          </View>
          <View style={styles.oneThird}>
            <Input label="Last Name" value={lastName} onChangeText={setLastName} placeholder="Last" error={errors.lastName} />
          </View>
        </View>

        <Input label="Permanent Address" value={address} onChangeText={setAddress} placeholder="District, Province" error={errors.address} leftIcon="location-outline" />

        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Contact Number" value={contact1} onChangeText={setContact1} keyboardType="phone-pad" placeholder="98XXXXXXXX" error={errors.contact1} leftIcon="call-outline" />
          </View>
          <View style={styles.half}>
            <Input label="Alt. Contact (optional)" value={contact2} onChangeText={setContact2} keyboardType="phone-pad" placeholder="98XXXXXXXX" leftIcon="call-outline" />
          </View>
        </View>

        {/* Citizenship photos */}
        <View style={styles.docSection}>
          <Text style={[styles.docSectionTitle, { color: colors.foreground }]}>Citizenship Document</Text>
          <Text style={[styles.docSectionSub, { color: colors.mutedForeground }]}>
            Upload clear photos of both sides
          </Text>
          <View style={styles.docRow}>
            <DocUpload
              label="Front Side"
              uri={citizenshipFront}
              loading={uploadingFront}
              error={errors.front}
              onPress={() => pickPhoto('front')}
              colors={colors}
            />
            <DocUpload
              label="Back Side"
              uri={citizenshipBack}
              loading={uploadingBack}
              error={errors.back}
              onPress={() => pickPhoto('back')}
              colors={colors}
            />
          </View>
        </View>

        <Button title="Continue" onPress={handleNext} loading={loading} size="lg" />
      </ScrollView>
    </View>
  );

  function pickPhoto(side: 'front' | 'back') {
    pickImage(side);
  }
}

function DocUpload({
  label,
  uri,
  loading,
  error,
  onPress,
  colors,
}: {
  label: string;
  uri: string;
  loading: boolean;
  error?: string;
  onPress: () => void;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.docBox,
        {
          borderColor: error ? colors.destructive : uri ? colors.primary : colors.border,
          backgroundColor: colors.card,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : uri ? (
        <>
          <Image source={{ uri }} style={styles.docThumb} />
          <View style={[styles.docOverlay, { backgroundColor: 'rgba(0,0,0,0.35)' }]}>
            <Ionicons name="checkmark-circle" size={24} color="#fff" />
          </View>
        </>
      ) : (
        <>
          <Ionicons name="camera-outline" size={28} color={colors.mutedForeground} />
          <Text style={[styles.docLabel, { color: colors.mutedForeground }]}>{label}</Text>
        </>
      )}
      {!loading && uri && (
        <Text style={[styles.docLabelOver, { color: '#fff' }]}>{label}</Text>
      )}
      {error && !uri && (
        <Text style={[styles.docError, { color: colors.destructive }]}>{error}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  step: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  headerTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  progressTrack: { height: 3 },
  progressFill: { height: 3 },
  content: { padding: 20, gap: 16 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  oneThird: { flex: 1 },
  docSection: { gap: 8 },
  docSectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  docSectionSub: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  docRow: { flexDirection: 'row', gap: 12 },
  docBox: {
    flex: 1,
    height: 110,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: 6,
    position: 'relative',
  },
  docThumb: { ...StyleSheet.absoluteFillObject },
  docOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  docLabelOver: {
    position: 'absolute',
    bottom: 6,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  docError: { fontSize: 11, fontFamily: 'Inter_400Regular', position: 'absolute', bottom: 4 },
});