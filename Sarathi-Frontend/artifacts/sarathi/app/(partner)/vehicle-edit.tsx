import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useColors } from '@/hooks/useColors';
import { useDialog } from '@/context/DialogContext';
import { api, uploadToCloudinary } from '@/lib/api';
import { VEHICLE_TYPES, FUEL_TYPES, PRICING_TYPES } from '@/lib/types';
import Button from '@/components/Button';
import Input from '@/components/Input';
import PickerModal from '@/components/PickerModal';

export default function VehicleEditScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const queryClient = useQueryClient();
  const dialog = useDialog();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  // ── form state ────────────────────────────────────────────────────────────
  const [type, setType] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [company, setCompany] = useState('');
  const [model, setModel] = useState('');
  const [totalNumber, setTotalNumber] = useState('1');
  const [availableNumber, setAvailableNumber] = useState('1');
  const [pricingType, setPricingType] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [picker, setPicker] = useState<'type' | 'fuel' | 'pricing' | null>(null);

  // ── fetch existing vehicle ─────────────────────────────────────────────────
  const { data: vehicle, isLoading: fetching } = useQuery({
    queryKey: ['vehicle', vehicleId],
    queryFn: () => api.vehicles.getById(vehicleId!),
    enabled: !!vehicleId,
  });

  useEffect(() => {
    if (!vehicle) return;
    setType(vehicle.type);
    setFuelType(vehicle.fuel_type);
    setCompany(vehicle.company);
    setModel(vehicle.model);
    setTotalNumber(String(vehicle.total_number));
    setAvailableNumber(String(vehicle.available_number));
    setPricingType(vehicle.pricing_type);
    setAmount(String(vehicle.amount));
    setNote(vehicle.note ?? '');
    setPhotos(vehicle.photos ?? []);
  }, [vehicle]);

  // ── photo picker ───────────────────────────────────────────────────────────
  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: 5,
    });
    if (result.canceled) return;
    setUploadingPhotos(true);
    try {
      const urls = await Promise.all(result.assets.map(a => uploadToCloudinary(a.uri)));
      setPhotos(prev => [...prev, ...urls].slice(0, 5));
    } catch (e: unknown) {
      dialog.alert('Upload Failed', e instanceof Error ? e.message : 'Photo upload failed');
    } finally {
      setUploadingPhotos(false);
    }
  }

  // ── validation ─────────────────────────────────────────────────────────────
  function validate() {
    const errs: Record<string, string> = {};
    if (!type) errs.type = 'Required';
    if (!fuelType) errs.fuelType = 'Required';
    if (!company.trim()) errs.company = 'Required';
    if (!model.trim()) errs.model = 'Required';
    if (!pricingType) errs.pricingType = 'Required';
    if (!amount || isNaN(Number(amount))) errs.amount = 'Enter a valid amount';
    const total = Number(totalNumber) || 1;
    const avail = Number(availableNumber);
    if (avail > total) errs.availableNumber = `Cannot exceed total (${total})`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit() {
    if (!validate() || !vehicleId) return;
    setLoading(true);
    try {
      await api.vehicles.update(vehicleId, {
        type,
        fuel_type: fuelType,
        company: company.trim(),
        model: model.trim(),
        total_number: Number(totalNumber) || 1,
        available_number: Number(availableNumber) || 0,
        pricing_type: pricingType,
        amount: Number(amount),
        note: note.trim() || '',
        photos,
      });
      await queryClient.invalidateQueries({ queryKey: ['vehicles-mine'] });
      await queryClient.invalidateQueries({ queryKey: ['vehicle', vehicleId] });
      router.back();
    } catch (e: unknown) {
      dialog.alert('Error', e instanceof Error ? e.message : 'Failed to update vehicle');
    } finally {
      setLoading(false);
    }
  }

  // ── loading state ──────────────────────────────────────────────────────────
  if (fetching) {
    return (
      <View style={[styles.root, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Edit Vehicle</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Photos */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Photos</Text>
          <View style={styles.photosRow}>
            {photos.map((uri, i) => (
              <View key={i} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity
                  style={[styles.removePhoto, { backgroundColor: colors.destructive }]}
                  onPress={() => setPhotos(p => p.filter((_, j) => j !== i))}
                >
                  <Ionicons name="close" size={12} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            {photos.length < 5 && (
              <TouchableOpacity
                style={[styles.photoAdd, { borderColor: colors.border, backgroundColor: colors.card }]}
                onPress={pickPhoto}
                disabled={uploadingPhotos}
              >
                {uploadingPhotos ? (
                  <ActivityIndicator color={colors.primary} size="small" />
                ) : (
                  <Ionicons name="camera-outline" size={24} color={colors.mutedForeground} />
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Type & Fuel */}
        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: colors.foreground }]}>Vehicle Type</Text>
            <TouchableOpacity
              style={[styles.select, { borderColor: errors.type ? colors.destructive : colors.border, backgroundColor: colors.card }]}
              onPress={() => setPicker('type')}
            >
              <Text style={[styles.selectText, { color: type ? colors.foreground : colors.mutedForeground }]}>
                {type || 'Select type'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.type && <Text style={[styles.err, { color: colors.destructive }]}>{errors.type}</Text>}
          </View>
          <View style={styles.half}>
            <Text style={[styles.label, { color: colors.foreground }]}>Fuel Type</Text>
            <TouchableOpacity
              style={[styles.select, { borderColor: errors.fuelType ? colors.destructive : colors.border, backgroundColor: colors.card }]}
              onPress={() => setPicker('fuel')}
            >
              <Text style={[styles.selectText, { color: fuelType ? colors.foreground : colors.mutedForeground }]}>
                {fuelType || 'Select fuel'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.fuelType && <Text style={[styles.err, { color: colors.destructive }]}>{errors.fuelType}</Text>}
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Input label="Brand / Company" value={company} onChangeText={setCompany} placeholder="e.g. Honda" error={errors.company} />
          </View>
          <View style={styles.half}>
            <Input label="Model" value={model} onChangeText={setModel} placeholder="e.g. CB350" error={errors.model} />
          </View>
        </View>

        {/* Numbers */}
        <View style={styles.row}>
          <View style={styles.half}>
            <Input
              label="Total Units"
              value={totalNumber}
              onChangeText={setTotalNumber}
              keyboardType="number-pad"
              placeholder="1"
            />
          </View>
          <View style={styles.half}>
            <Input
              label="Available Units"
              value={availableNumber}
              onChangeText={setAvailableNumber}
              keyboardType="number-pad"
              placeholder="1"
              error={errors.availableNumber}
            />
          </View>
        </View>

        {/* Pricing */}
        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={[styles.label, { color: colors.foreground }]}>Pricing Type</Text>
            <TouchableOpacity
              style={[styles.select, { borderColor: errors.pricingType ? colors.destructive : colors.border, backgroundColor: colors.card }]}
              onPress={() => setPicker('pricing')}
            >
              <Text style={[styles.selectText, { color: pricingType ? colors.foreground : colors.mutedForeground }]}>
                {pricingType || 'Select'}
              </Text>
              <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.pricingType && <Text style={[styles.err, { color: colors.destructive }]}>{errors.pricingType}</Text>}
          </View>
          <View style={styles.half}>
            <Input
              label="Amount (Rs.)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="0"
              error={errors.amount}
              leftIcon="cash-outline"
            />
          </View>
        </View>

        <Input
          label="Note (optional)"
          value={note}
          onChangeText={setNote}
          placeholder="Any special information..."
          multiline
          numberOfLines={3}
          style={{ height: 80, textAlignVertical: 'top' }}
        />

        <Button title="Save Changes" onPress={handleSubmit} loading={loading} size="lg" />
      </ScrollView>

      <PickerModal
        visible={picker === 'type'}
        title="Vehicle Type"
        options={VEHICLE_TYPES.map(v => ({ label: v, value: v }))}
        value={type}
        onSelect={v => setType(v)}
        onClose={() => setPicker(null)}
        searchable={false}
      />
      <PickerModal
        visible={picker === 'fuel'}
        title="Fuel Type"
        options={FUEL_TYPES.map(v => ({ label: v, value: v }))}
        value={fuelType}
        onSelect={v => setFuelType(v)}
        onClose={() => setPicker(null)}
        searchable={false}
      />
      <PickerModal
        visible={picker === 'pricing'}
        title="Pricing Type"
        options={PRICING_TYPES.map(v => ({ label: v, value: v }))}
        value={pricingType}
        onSelect={v => setPricingType(v)}
        onClose={() => setPicker(null)}
        searchable={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 20, gap: 16 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  photosRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoWrap: { position: 'relative' },
  photo: { width: 80, height: 80, borderRadius: 10 },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoAdd: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium', marginBottom: 6 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 52,
  },
  selectText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  err: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
});
