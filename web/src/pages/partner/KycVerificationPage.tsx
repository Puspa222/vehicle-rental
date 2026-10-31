import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { FileUpload } from '@/components/ui/FileUpload';
import { Select } from '@/components/ui/Select';
import { useUIStore } from '@/stores/uiStore';
import { ShieldCheck, User, Building, MapPin } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import { MapLocationPicker } from '@/components/map/MapLocationPicker';
import { KYCStatusApproved } from '@/lib/constants';

export function KycVerificationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addToast = useUIStore((s) => s.addToast);

  const [mapOpen, setMapOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);

  // Owner Form
  const [ownerForm, setOwnerForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    address: '',
    contact1: '',
    contact2: '',
    citizenshipFront: '',
    citizenshipBack: '',
  });

  // Business Form
  const [businessForm, setBusinessForm] = useState({
    businessName: '',
    panNumber: '',
    regNumber: '',
    tole: '',
    wardNo: '',
    zipCode: '',
    provinceId: '',
    provinceName: '',
    districtId: '',
    districtName: '',
    localBodyId: '',
    localBodyName: '',
    businessPhoto: '',
    panPhoto: '',
    registrationPhoto: '',
    latitude: 0,
    longitude: 0,
    locationUrl: '',
  });

  const { data: business, isLoading: loadingBusiness, error: businessError } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.business.getMe(),
    retry: false,
  });

  const { data: owner, isLoading: loadingOwner } = useQuery({
    queryKey: ['owner-me'],
    queryFn: () => api.owner.getMe(),
    retry: false,
  });

  const { data: provinces } = useQuery({
    queryKey: ['provinces'],
    queryFn: () => api.location.provinces(),
    staleTime: Infinity,
  });

  const { data: districts } = useQuery({
    queryKey: ['districts', businessForm.provinceId],
    queryFn: () => api.location.districts(businessForm.provinceId),
    enabled: !!businessForm.provinceId,
    staleTime: Infinity,
  });

  const { data: localBodies } = useQuery({
    queryKey: ['localbodies', businessForm.districtId],
    queryFn: () => api.location.localBodies(businessForm.districtId),
    enabled: !!businessForm.districtId,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (owner) {
      setOwnerForm({
        firstName: owner.first_name || '',
        middleName: owner.middle_name || '',
        lastName: owner.last_name || '',
        address: owner.address || '',
        contact1: owner.contact_number1 || '',
        contact2: owner.contact_number2 || '',
        citizenshipFront: owner.citizenship_front || '',
        citizenshipBack: owner.citizenship_back || '',
      });
      if (!business) {
        setStep(2);
      }
    }
  }, [owner, business]);

  if (loadingBusiness || loadingOwner) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  if (business) {
    if (business.kyc_status === KYCStatusApproved) {
      navigate('/partner');
      return null;
    }
    return (
      <div className="p-6 max-w-3xl mx-auto animate-fade-in mt-10">
        <Card className="border-accent/30 bg-accent/5">
          <CardContent className="flex flex-col items-center text-center p-12">
            <ShieldCheck className="w-20 h-20 text-accent mb-6 animate-pulse" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Verification Pending</h2>
            <p className="text-slate-600 max-w-md mb-8">
              Your KYC documents have been submitted successfully and are currently under review by our team.
              We will notify you once the verification is complete.
            </p>
            <Button variant="secondary" onClick={() => navigate('/partner')}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleOwnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerForm.citizenshipFront || !ownerForm.citizenshipBack) {
      addToast('Please upload both sides of your citizenship', 'error');
      return;
    }
    
    setLoading(true);
    try {
      if (owner) {
        await api.owner.update({
          first_name: ownerForm.firstName.trim(),
          middle_name: ownerForm.middleName.trim() || undefined,
          last_name: ownerForm.lastName.trim(),
          address: ownerForm.address.trim(),
          contact_number1: ownerForm.contact1.trim(),
          contact_number2: ownerForm.contact2.trim() || undefined,
          citizenship_front: ownerForm.citizenshipFront,
          citizenship_back: ownerForm.citizenshipBack,
        });
      } else {
        await api.owner.create({
          first_name: ownerForm.firstName.trim(),
          middle_name: ownerForm.middleName.trim() || undefined,
          last_name: ownerForm.lastName.trim(),
          address: ownerForm.address.trim(),
          contact_number1: ownerForm.contact1.trim(),
          contact_number2: ownerForm.contact2.trim() || undefined,
          citizenship_front: ownerForm.citizenshipFront,
          citizenship_back: ownerForm.citizenshipBack,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['owner-me'] });
      setStep(2);
      addToast('Personal details saved', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to save personal details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBusinessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessForm.panPhoto || !businessForm.registrationPhoto) {
      addToast('Please upload PAN and Registration photos', 'error');
      return;
    }
    if (!businessForm.locationUrl || (businessForm.latitude === 0 && businessForm.longitude === 0)) {
      addToast('Please select your business location on the map', 'error');
      return;
    }
    
    setLoading(true);
    try {
      await api.business.create({
        business_name: businessForm.businessName.trim(),
        pan_number: businessForm.panNumber.trim(),
        registration_number: businessForm.regNumber.trim(),
        business_photo: businessForm.businessPhoto || undefined,
        pan_photo: businessForm.panPhoto,
        registration_photo: businessForm.registrationPhoto,
        address: {
          province: businessForm.provinceName,
          district: businessForm.districtName,
          local_body: businessForm.localBodyName,
          tole: businessForm.tole.trim(),
          ward_no: businessForm.wardNo.trim(),
          zip_code: businessForm.zipCode.trim(),
          latitude: businessForm.latitude,
          longitude: businessForm.longitude,
          location_url: businessForm.locationUrl,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ['business-me'] });
      addToast('Business verification submitted successfully!', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to submit business details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file: File | File[], setter: (url: string) => void) => {
    try {
      const f = Array.isArray(file) ? file[0] : file;
      const url = await uploadToCloudinary(f);
      setter(url);
    } catch (err: any) {
      addToast(err.message || 'Upload failed', 'error');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in pb-20">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Partner Verification</h1>
        <p className="text-slate-600 mt-2 max-w-lg mx-auto">Complete your KYC to start accepting bookings and managing your fleet.</p>
      </div>

      <div className="flex items-center justify-center mb-12">
        <div className="flex items-center w-full max-w-md">
          <div className={`flex flex-col items-center ${step >= 1 ? 'text-accent' : 'text-slate-400'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 mb-2 bg-white transition-colors duration-300 ${step >= 1 ? 'border-accent shadow-glow' : 'border-slate-300'}`}>
              <User className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold">Personal</span>
          </div>
          <div className={`flex-1 h-1 mx-4 rounded-full transition-colors duration-300 ${step >= 2 ? 'bg-accent' : 'bg-slate-200'}`} />
          <div className={`flex flex-col items-center ${step >= 2 ? 'text-accent' : 'text-slate-400'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 mb-2 bg-white transition-colors duration-300 ${step >= 2 ? 'border-accent shadow-glow' : 'border-slate-300'}`}>
              <Building className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold">Business</span>
          </div>
        </div>
      </div>

      <Card className="shadow-xl border-slate-200/60 bg-white/50 backdrop-blur-xl">
        <CardContent className="p-8 md:p-10">
          {step === 1 && (
            <form onSubmit={handleOwnerSubmit} className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-100 pb-6">
                <h3 className="text-xl font-bold text-slate-900 mb-1">Personal Details</h3>
                <p className="text-sm text-slate-500">Provide your basic personal information as per your citizenship.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  label="First Name"
                  placeholder="First"
                  required
                  value={ownerForm.firstName}
                  onChange={(e) => setOwnerForm({ ...ownerForm, firstName: e.target.value })}
                />
                <Input
                  label="Middle Name (Optional)"
                  placeholder="Middle"
                  value={ownerForm.middleName}
                  onChange={(e) => setOwnerForm({ ...ownerForm, middleName: e.target.value })}
                />
                <Input
                  label="Last Name"
                  placeholder="Last"
                  required
                  value={ownerForm.lastName}
                  onChange={(e) => setOwnerForm({ ...ownerForm, lastName: e.target.value })}
                />
              </div>

              <Input
                label="Permanent Address"
                placeholder="District, Province, etc."
                required
                value={ownerForm.address}
                onChange={(e) => setOwnerForm({ ...ownerForm, address: e.target.value })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Contact Number"
                  placeholder="98XXXXXXXX"
                  type="tel"
                  required
                  value={ownerForm.contact1}
                  onChange={(e) => setOwnerForm({ ...ownerForm, contact1: e.target.value })}
                />
                <Input
                  label="Alt. Contact (Optional)"
                  placeholder="98XXXXXXXX"
                  type="tel"
                  value={ownerForm.contact2}
                  onChange={(e) => setOwnerForm({ ...ownerForm, contact2: e.target.value })}
                />
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="font-semibold text-slate-800 mb-4">Citizenship Document</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FileUpload
                    label="Front Side"
                    value={ownerForm.citizenshipFront}
                    onChange={(f) => uploadFile(f, (url) => setOwnerForm({ ...ownerForm, citizenshipFront: url }))}
                    onRemove={() => setOwnerForm({ ...ownerForm, citizenshipFront: '' })}
                  />
                  <FileUpload
                    label="Back Side"
                    value={ownerForm.citizenshipBack}
                    onChange={(f) => uploadFile(f, (url) => setOwnerForm({ ...ownerForm, citizenshipBack: url }))}
                    onRemove={() => setOwnerForm({ ...ownerForm, citizenshipBack: '' })}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <Button type="submit" size="lg" loading={loading} className="w-full md:w-auto px-10">
                  Continue to Business Details
                </Button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleBusinessSubmit} className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-100 pb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">Business Details</h3>
                  <p className="text-sm text-slate-500">Provide your official business registration information.</p>
                </div>
                <Button variant="ghost" size="sm" type="button" onClick={() => setStep(1)}>
                  Back
                </Button>
              </div>

              <Input
                label="Business Name"
                placeholder="E.g. Quality Vehicle Rentals"
                required
                value={businessForm.businessName}
                onChange={(e) => setBusinessForm({ ...businessForm, businessName: e.target.value })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="PAN Number"
                  placeholder="PAN"
                  required
                  value={businessForm.panNumber}
                  onChange={(e) => setBusinessForm({ ...businessForm, panNumber: e.target.value })}
                />
                <Input
                  label="Registration Number"
                  placeholder="Reg No."
                  required
                  value={businessForm.regNumber}
                  onChange={(e) => setBusinessForm({ ...businessForm, regNumber: e.target.value })}
                />
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="font-semibold text-slate-800 mb-4">Business Location</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <Select
                    label="Province"
                    options={[
                      { label: 'Select Province', value: '' },
                      ...(provinces?.items?.map(p => ({ label: p.english_name, value: p.province_id })) || [])
                    ]}
                    value={businessForm.provinceId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const name = provinces?.items?.find(p => p.province_id === val)?.english_name || '';
                      setBusinessForm({ ...businessForm, provinceId: val, provinceName: name, districtId: '', districtName: '', localBodyId: '', localBodyName: '' });
                    }}
                  />
                  <Select
                    label="District"
                    disabled={!businessForm.provinceId}
                    options={[
                      { label: 'Select District', value: '' },
                      ...(districts?.items?.map(d => ({ label: d.english_name, value: d.district_id })) || [])
                    ]}
                    value={businessForm.districtId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const name = districts?.items?.find(d => d.district_id === val)?.english_name || '';
                      setBusinessForm({ ...businessForm, districtId: val, districtName: name, localBodyId: '', localBodyName: '' });
                    }}
                  />
                  <Select
                    label="Local Body"
                    disabled={!businessForm.districtId}
                    options={[
                      { label: 'Select Local Body', value: '' },
                      ...(localBodies?.items?.map(l => ({ label: l.english_name, value: l.localbody_id })) || [])
                    ]}
                    value={businessForm.localBodyId}
                    onChange={(e) => {
                      const val = e.target.value;
                      const name = localBodies?.items?.find(l => l.localbody_id === val)?.english_name || '';
                      setBusinessForm({ ...businessForm, localBodyId: val, localBodyName: name });
                    }}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Input
                    label="Tole / Street"
                    placeholder="Tole"
                    required
                    value={businessForm.tole}
                    onChange={(e) => setBusinessForm({ ...businessForm, tole: e.target.value })}
                  />
                  <Input
                    label="Ward No."
                    placeholder="5"
                    required
                    type="number"
                    value={businessForm.wardNo}
                    onChange={(e) => setBusinessForm({ ...businessForm, wardNo: e.target.value })}
                  />
                  <Input
                    label="Zip Code"
                    placeholder="00000"
                    required
                    value={businessForm.zipCode}
                    onChange={(e) => setBusinessForm({ ...businessForm, zipCode: e.target.value })}
                  />
                </div>

                <div className="mt-6 p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-800">Map pin</p>
                      <p className="text-sm text-slate-500">
                        {businessForm.locationUrl
                          ? `${businessForm.latitude.toFixed(5)}, ${businessForm.longitude.toFixed(5)}`
                          : 'Open the map and drop a pin on your shop.'}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant={businessForm.locationUrl ? 'secondary' : 'primary'}
                      onClick={() => setMapOpen(true)}
                      leftIcon={<MapPin className="w-4 h-4" />}
                    >
                      {businessForm.locationUrl ? 'Change location' : 'Select on map'}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="font-semibold text-slate-800 mb-4">Business Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FileUpload
                    label="PAN Photo"
                    value={businessForm.panPhoto}
                    onChange={(f) => uploadFile(f, (url) => setBusinessForm({ ...businessForm, panPhoto: url }))}
                    onRemove={() => setBusinessForm({ ...businessForm, panPhoto: '' })}
                  />
                  <FileUpload
                    label="Registration Photo"
                    value={businessForm.registrationPhoto}
                    onChange={(f) => uploadFile(f, (url) => setBusinessForm({ ...businessForm, registrationPhoto: url }))}
                    onRemove={() => setBusinessForm({ ...businessForm, registrationPhoto: '' })}
                  />
                  <FileUpload
                    label="Business Photo (Optional)"
                    value={businessForm.businessPhoto}
                    onChange={(f) => uploadFile(f, (url) => setBusinessForm({ ...businessForm, businessPhoto: url }))}
                    onRemove={() => setBusinessForm({ ...businessForm, businessPhoto: '' })}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-6">
                <Button type="submit" size="lg" loading={loading} className="w-full md:w-auto px-10">
                  Submit Verification
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <MapLocationPicker
        isOpen={mapOpen}
        onClose={() => setMapOpen(false)}
        initialLat={businessForm.latitude || undefined}
        initialLng={businessForm.longitude || undefined}
        onConfirm={(selection) => {
          setBusinessForm((prev) => ({
            ...prev,
            latitude: selection.latitude,
            longitude: selection.longitude,
            locationUrl: selection.location_url,
          }));
        }}
      />
    </div>
  );
}
