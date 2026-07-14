import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { api, uploadToCloudinary } from '@/lib/api';
import Button from '@/components/Button';
import Input from '@/components/Input';
import PickerModal from '@/components/PickerModal';
import type { PickerOption } from '@/components/PickerModal';

export default function KycBusinessScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();

  const [businessName, setBusinessName] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [tole, setTole] = useState('');
  const [wardNo, setWardNo] = useState('');
  const [zipCode, setZipCode] = useState('');

  const [provinceId, setProvinceId] = useState('');
  const [provinceName, setProvinceName] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [localBodyId, setLocalBodyId] = useState('');
  const [localBodyName, setLocalBodyName] = useState('');

  const [businessPhoto, setBusinessPhoto] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [activePicker, setActivePicker] = useState<'province' | 'district' | 'local' | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const { data: provinces } = useQuery({
    queryKey: ['provinces'],
    queryFn: () => api.location.provinces(),
    staleTime: Infinity,
  });
  const { data: districts } = useQuery({
    queryKey: ['districts', provinceId],
    queryFn: () => api.location.districts(provinceId),
    enabled: !!provinceId,
    staleTime: Infinity,
  });
  const { data: localBodies } = useQuery({
    queryKey: ['localbodies', districtId],
    queryFn: () => api.location.localBodies(districtId),
    enabled: !!districtId,
    staleTime: Infinity,
  });

  const provinceOptions: PickerOption[] =
    provinces?.items?.map(p => ({ label: p.english_name, value: p.province_id })) ?? [];
  const districtOptions: PickerOption[] =
    districts?.items?.map(d => ({ label: d.english_name, value: d.district_id })) ?? [];
  const localBodyOptions: PickerOption[] =
    localBodies?.items?.map(l => ({ label: l.english_name, value: l.localbody_id })) ?? [];

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled) return;
    setUploadingPhoto(true);
    try {
      const url = await uploadToCloudinary(result.assets[0]!.uri);
      setBusinessPhoto(url);
    } catch (e: unknown) {
      Alert.alert('Upload Failed', e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!businessName.trim()) errs.businessName = 'Required';
    if (!panNumber.trim()) errs.panNumber = 'Required';
    if (!regNumber.trim()) errs.regNumber = 'Required';
    if (!provinceId) errs.province = 'Select province';
    if (!districtId) errs.district = 'Select district';
    if (!localBodyId) errs.localBody = 'Select local body';
    if (!tole.trim()) errs.tole = 'Required';
    if (!wardNo.trim()) errs.wardNo = 'Required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      await api.business.create({
        business_name: businessName.trim(),
        pan_number: panNumber.trim(),
        registration_number: regNumber.trim(),
        business_photo: businessPhoto || undefined,
        address: {
          province: provinceName,
          district: districtName,
          local_body: localBodyName,
          tole: tole.trim(),
          ward_no: wardNo.trim(),
          zip_code: zipCode.trim() || '00000',
          latitude: 0,
          longitude: 0,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ['business-me'] });
      router.push('/(partner)/kyc-pending');
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Submission failed');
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
          <Text style={[styles.step, { color: colors.mutedForeground }]}>Step 2 of 2</Text>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Business Details</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: '100%', backgroundColor: colors.primary }]} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Business Photo */}
        <TouchableOpacity
          style={[styles.photoPicker, { borderColor: colors.border, backgroundColor: colors.card }]}
          onPress={pickPhoto}
          activeOpacity={0.85}
        >
          {uploadingPhoto ? (
            <ActivityIndicator color={colors.primary} />
          ) : businessPhoto ? (
            <Image source={{ uri: businessPhoto }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
          ) : (
            <>
              <Ionicons name="storefront-outline" size={32} color={colors.mutedForeground} />
              <Text style={[styles.photoLabel, { color: colors.mutedForeground }]}>Add Business Photo (optional)</Text>
            </>
          )}
        </TouchableOpacity>

        <Input label="Business Name" value={businessName} onChangeText={setBusinessName} placeholder="Your rental business name" error={errors.businessName} leftIcon="storefront-outline" />

        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="PAN Number" value={panNumber} onChangeText={setPanNumber} placeholder="9 digits" keyboardType="numeric" error={errors.panNumber} />
          </View>
          <View style={styles.half}>
            <Input label="Registration Number" value={regNumber} onChangeText={setRegNumber} placeholder="Reg. no." error={errors.regNumber} />
          </View>
        </View>

        {/* Location */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Business Location</Text>

        <SelectField label="Province" value={provinceName} placeholder="Select province" error={errors.province} onPress={() => setActivePicker('province')} colors={colors} />
        <SelectField label="District" value={districtName} placeholder="Select district" error={errors.district} disabled={!provinceId} onPress={() => setActivePicker('district')} colors={colors} />
        <SelectField label="Local Body / Municipality" value={localBodyName} placeholder="Select local body" error={errors.localBody} disabled={!districtId} onPress={() => setActivePicker('local')} colors={colors} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Tole / Street" value={tole} onChangeText={setTole} placeholder="Tole name" error={errors.tole} />
          </View>
          <View style={styles.half}>
            <Input label="Ward No." value={wardNo} onChangeText={setWardNo} keyboardType="numeric" placeholder="e.g. 5" error={errors.wardNo} />
          </View>
        </View>
        <Input label="Zip Code (optional)" value={zipCode} onChangeText={setZipCode} keyboardType="numeric" placeholder="00000" />

        <Button title="Submit for Verification" onPress={handleSubmit} loading={loading} size="lg" />
      </ScrollView>

      <PickerModal
        visible={activePicker === 'province'}
        title="Select Province"
        options={provinceOptions}
        value={provinceId}
        onSelect={(val, label) => {
          setProvinceId(val);
          setProvinceName(label);
          setDistrictId('');
          setDistrictName('');
          setLocalBodyId('');
          setLocalBodyName('');
        }}
        onClose={() => setActivePicker(null)}
      />
      <PickerModal
        visible={activePicker === 'district'}
        title="Select District"
        options={districtOptions}
        value={districtId}
        onSelect={(val, label) => {
          setDistrictId(val);
          setDistrictName(label);
          setLocalBodyId('');
          setLocalBodyName('');
        }}
        onClose={() => setActivePicker(null)}
      />
      <PickerModal
        visible={activePicker === 'local'}
        title="Select Local Body"
        options={localBodyOptions}
        value={localBodyId}
        onSelect={(val, label) => {
          setLocalBodyId(val);
          setLocalBodyName(label);
        }}
        onClose={() => setActivePicker(null)}
      />
    </View>
  );
}

function SelectField({
  label, value, placeholder, error, disabled, onPress, colors,
}: {
  label: string;
  value: string;
  placeholder: string;
  error?: string;
  disabled?: boolean;
  onPress: () => void;
  colors: ReturnType<typeof import('@/hooks/useColors').useColors>;
}) {
  return (
    <View style={styles.selectWrap}>
      <Text style={[styles.selectLabel, { color: colors.foreground }]}>{label}</Text>
      <TouchableOpacity
        style={[
          styles.selectBtn,
          {
            borderColor: error ? colors.destructive : colors.border,
            backgroundColor: disabled ? colors.muted : colors.card,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        <Text style={[styles.selectBtnText, { color: value ? colors.foreground : colors.mutedForeground }]}>
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
      {error && <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>}
    </View>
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
  content: { padding: 20, gap: 14 },
  photoPicker: {
    height: 120,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: 8,
  },
  photoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginTop: 4 },
  selectWrap: { gap: 6 },
  selectLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 52,
  },
  selectBtnText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  errorText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
