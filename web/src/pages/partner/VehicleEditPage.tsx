import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Car, DollarSign, Image, Info, Sparkles, Save } from 'lucide-react';
import { api } from '@/lib/api';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { VEHICLE_TYPES, FUEL_TYPES, PRICING_TYPES } from '@/lib/types';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FileUpload } from '@/components/ui/FileUpload';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useUIStore } from '@/stores/uiStore';

export function VehicleEditPage() {
  const { id: vehicleId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);

  // ── Fetch existing vehicle ──────────────────────────────────────────────
  const { data: vehicle, isLoading: fetching } = useQuery({
    queryKey: ['vehicle', vehicleId],
    queryFn: () => api.vehicles.getById(vehicleId!),
    enabled: !!vehicleId,
  });

  // ── Form state ──────────────────────────────────────────────────────────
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
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Populate form when vehicle data loads ────────────────────────────────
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

  // ── Photo upload via Cloudinary ─────────────────────────────────────────
  async function handlePhotoUpload(files: File | File[]) {
    const fileArray = Array.isArray(files) ? files : [files];
    const remaining = 5 - photos.length;
    const toUpload = fileArray.slice(0, remaining);

    if (toUpload.length === 0) {
      addToast('Maximum 5 photos allowed', 'warning');
      return;
    }

    setUploadingPhotos(true);
    try {
      const urls = await Promise.all(toUpload.map((f) => uploadToCloudinary(f)));
      setPhotos((prev) => [...prev, ...urls].slice(0, 5));
    } catch (e: unknown) {
      addToast(e instanceof Error ? e.message : 'Photo upload failed', 'error');
    } finally {
      setUploadingPhotos(false);
    }
  }

  function handleRemovePhoto(index?: number) {
    if (index !== undefined) {
      setPhotos((prev) => prev.filter((_, i) => i !== index));
    }
  }

  // ── Validation ──────────────────────────────────────────────────────────
  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!type) errs.type = 'Vehicle type is required';
    if (!fuelType) errs.fuelType = 'Fuel type is required';
    if (!company.trim()) errs.company = 'Brand / Company is required';
    if (!model.trim()) errs.model = 'Model is required';
    if (!totalNumber || Number(totalNumber) < 1) errs.totalNumber = 'Must be at least 1';
    if (!availableNumber || Number(availableNumber) < 0) errs.availableNumber = 'Cannot be negative';
    if (Number(availableNumber) > Number(totalNumber))
      errs.availableNumber = `Cannot exceed total (${totalNumber})`;
    if (!pricingType) errs.pricingType = 'Pricing type is required';
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
      errs.amount = 'Enter a valid amount';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !vehicleId) return;

    setSubmitting(true);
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
        note: note.trim() || undefined,
        photos,
      });
      await queryClient.invalidateQueries({ queryKey: ['vehicles-mine'] });
      await queryClient.invalidateQueries({ queryKey: ['vehicle', vehicleId] });
      addToast('Vehicle updated successfully!', 'success');
      navigate('/partner/vehicles');
    } catch (e: unknown) {
      addToast(e instanceof Error ? e.message : 'Failed to update vehicle', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Select options ──────────────────────────────────────────────────────
  const vehicleTypeOptions = [
    { label: 'Select vehicle type', value: '' },
    ...VEHICLE_TYPES.map((v) => ({ label: v, value: v })),
  ];

  const fuelTypeOptions = [
    { label: 'Select fuel type', value: '' },
    ...FUEL_TYPES.map((v) => ({ label: v, value: v })),
  ];

  const pricingTypeOptions = [
    { label: 'Select pricing type', value: '' },
    ...PRICING_TYPES.map((v) => ({ label: v, value: v })),
  ];

  // ── Loading state ───────────────────────────────────────────────────────
  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="p-6 max-w-3xl mx-auto animate-fade-in">
        <div className="text-center py-20">
          <Car className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Vehicle Not Found</h2>
          <p className="text-slate-500 mb-6">The vehicle you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/partner/vehicles')}>Back to Vehicles</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/partner/vehicles')}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-sm font-medium">Back to Vehicles</span>
        </button>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-amber-600 flex items-center justify-center shadow-glow">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Edit Vehicle</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              {vehicle.company} {vehicle.model}
            </p>
          </div>
        </div>
      </div>

      {/* ── Form ─────────────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Photos Section */}
        <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Image className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-slate-900">Photos</h2>
            <span className="text-xs text-slate-400 ml-auto">{photos.length} / 5</span>
          </div>
          <FileUpload
            label=""
            value={photos}
            onChange={handlePhotoUpload}
            onRemove={handleRemovePhoto}
            multiple
            maxFiles={5}
            loading={uploadingPhotos}
          />
          <p className="text-xs text-slate-400 mt-2">
            Upload up to 5 photos. First photo will be the cover image.
          </p>
        </section>

        {/* Vehicle Details Section */}
        <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-slate-900">Vehicle Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Select
              id="vehicle-type"
              label="Vehicle Type"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                if (errors.type) setErrors((prev) => ({ ...prev, type: '' }));
              }}
              options={vehicleTypeOptions}
              error={errors.type}
            />

            <Select
              id="fuel-type"
              label="Fuel Type"
              value={fuelType}
              onChange={(e) => {
                setFuelType(e.target.value);
                if (errors.fuelType) setErrors((prev) => ({ ...prev, fuelType: '' }));
              }}
              options={fuelTypeOptions}
              error={errors.fuelType}
            />

            <Input
              id="company"
              label="Brand / Company"
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                if (errors.company) setErrors((prev) => ({ ...prev, company: '' }));
              }}
              placeholder="e.g. Honda"
              error={errors.company}
            />

            <Input
              id="model"
              label="Model"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                if (errors.model) setErrors((prev) => ({ ...prev, model: '' }));
              }}
              placeholder="e.g. CB350"
              error={errors.model}
            />

            <Input
              id="total-units"
              label="Total Units"
              type="number"
              min="1"
              value={totalNumber}
              onChange={(e) => {
                setTotalNumber(e.target.value);
                if (errors.totalNumber) setErrors((prev) => ({ ...prev, totalNumber: '' }));
              }}
              placeholder="1"
              error={errors.totalNumber}
            />

            <Input
              id="available-units"
              label="Available Units"
              type="number"
              min="0"
              value={availableNumber}
              onChange={(e) => {
                setAvailableNumber(e.target.value);
                if (errors.availableNumber) setErrors((prev) => ({ ...prev, availableNumber: '' }));
              }}
              placeholder="1"
              error={errors.availableNumber}
            />
          </div>
        </section>

        {/* Pricing Section */}
        <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-2 mb-5">
            <DollarSign className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-slate-900">Pricing</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Select
              id="pricing-type"
              label="Pricing Type"
              value={pricingType}
              onChange={(e) => {
                setPricingType(e.target.value);
                if (errors.pricingType) setErrors((prev) => ({ ...prev, pricingType: '' }));
              }}
              options={pricingTypeOptions}
              error={errors.pricingType}
            />

            <Input
              id="amount"
              label="Amount (Rs.)"
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
              }}
              placeholder="0"
              error={errors.amount}
              leftIcon={<span className="text-sm font-semibold text-slate-500">₹</span>}
            />
          </div>
        </section>

        {/* Note Section */}
        <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-primary-500" />
            <h2 className="text-lg font-semibold text-slate-900">Additional Info</h2>
          </div>

          <div className="w-full">
            <label htmlFor="note" className="form-label">
              Note (optional)
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any special information about this vehicle..."
              rows={3}
              className="form-input resize-none"
            />
          </div>
        </section>

        {/* ── Actions ──────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-4 pt-2 pb-8">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => navigate('/partner/vehicles')}
            className="flex-1 sm:flex-none"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            leftIcon={<Save className="w-5 h-5" />}
            className="flex-1 sm:flex-none"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
