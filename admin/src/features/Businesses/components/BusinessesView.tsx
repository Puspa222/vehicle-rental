import React, { useState } from 'react';
import { Search, Filter, Check, X, Eye, Mail, Phone, MapPin, Calendar, Layers, Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { Modal } from '../../../components/ui/Modal';
import type { BusinessOwner, BusinessStatus } from '../../../types';
import { updateBusinessStatus } from '../api/api';
import toast from 'react-hot-toast';

interface BusinessesViewProps {
  businesses: BusinessOwner[];
}

// ── Lightbox ───────────────────────────────────────────────────────────────────
const Lightbox: React.FC<{ src: string; label: string; onClose: () => void }> = ({ src, label, onClose }) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.88)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      cursor: 'zoom-out',
    }}
  >
    <p style={{ color: '#fff', marginBottom: '12px', fontSize: '0.85rem', opacity: 0.7 }}>{label} — click anywhere to close</p>
    <img
      src={src}
      alt={label}
      onClick={e => e.stopPropagation()}
      style={{
        maxWidth: '90vw', maxHeight: '85vh',
        objectFit: 'contain',
        borderRadius: '8px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
        cursor: 'default',
      }}
    />
  </div>
);

// ── Clickable thumbnail ────────────────────────────────────────────────────────
const PhotoThumb: React.FC<{ src?: string; label: string; onOpen: (src: string, label: string) => void }> = ({ src, label, onOpen }) => (
  <div className="doc-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
    <span className="info-item__label" style={{ marginBottom: '8px' }}>{label}</span>
    {src ? (
      <img
        src={src}
        alt={label}
        title="Click to enlarge"
        onClick={() => onOpen(src, label)}
        style={{
          maxWidth: '100%', borderRadius: '6px', maxHeight: '110px',
          objectFit: 'cover', cursor: 'zoom-in',
          transition: 'transform 0.15s, box-shadow 0.15s',
        }}
        onMouseEnter={e => { (e.target as HTMLImageElement).style.transform = 'scale(1.03)'; (e.target as HTMLImageElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.3)'; }}
        onMouseLeave={e => { (e.target as HTMLImageElement).style.transform = 'scale(1)'; (e.target as HTMLImageElement).style.boxShadow = 'none'; }}
      />
    ) : (
      <span className="text-muted text-sm">No photo</span>
    )}
  </div>
);

export const BusinessesView: React.FC<BusinessesViewProps> = ({
  businesses,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | BusinessStatus>('All');
  const [selected, setSelected] = useState<BusinessOwner | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; label: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filtered = businesses.filter(biz => {
    const matchSearch =
      biz.name.toLowerCase().includes(search.toLowerCase()) ||
      biz.businessName.toLowerCase().includes(search.toLowerCase()) ||
      biz.email.toLowerCase().includes(search.toLowerCase()) ||
      biz.registrationNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || biz.status === filter;
    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedBusinesses = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleApprove = async (businessDetailId: string, businessName: string) => {
    try {
      await updateBusinessStatus(businessDetailId, 'APPROVED');
      toast.success(`${businessName} has been approved`);
      window.location.reload();
    } catch (error) {
      toast.error(`Failed to approve ${businessName}`);
    }
  };

  const handleReject = async (businessDetailId: string, businessName: string) => {
    try {
      await updateBusinessStatus(businessDetailId, 'REJECTED');
      toast.success(`${businessName} has been rejected`);
      window.location.reload();
    } catch (error) {
      toast.error(`Failed to reject ${businessName}`);
    }
  };

  const handlePending = async (businessDetailId: string, businessName: string) => {
    try {
      await updateBusinessStatus(businessDetailId, 'PENDING');
      toast.success(`${businessName} has been marked pending`);
      window.location.reload();
    } catch (error) {
      toast.error(`Failed to mark ${businessName} as pending`);
    }
  };

  const handleAIReview = (id: string) => {
    alert(`Initiating AI Review for business ${id}`);
  };

  const openPhoto = (src: string, label: string) => setLightbox({ src, label });

  return (
    <>
      {/* Lightbox overlay */}
      {lightbox && <Lightbox src={lightbox.src} label={lightbox.label} onClose={() => setLightbox(null)} />}

      <div className="card">
        {/* Title row */}
        <div className="card-header">
          <h3 className="card-title">Business Owner Directory</h3>
          <span className="text-muted text-sm">{filtered.length} of {businesses.length} owners</span>
        </div>

        {/* Filter bar */}
        <div className="filter-bar">
          <div className="search-wrap">
            <Search size={16} className="search-wrap__icon" />
            <input
              className="input search-wrap__input"
              type="text"
              placeholder="Search by name, business, registration…"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div className="filter-bar__actions">
            <Filter size={15} className="text-muted" />
            <select className="input select" value={filter} onChange={e => { setFilter(e.target.value as any); setCurrentPage(1); }}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Business Detail ID</th>
                <th>Business Name</th>
                <th>Owner Details</th>
                <th>Reg. No.</th>
                <th>Location</th>
                <th>PAN No.</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBusinesses.length === 0 ? (
                <tr><td colSpan={7} className="table__empty">No business owners match your criteria.</td></tr>
              ) : (
                paginatedBusinesses.map(biz => (
                  <tr key={biz.id}>
                    <td><code className="code">{biz.businessDetailId}</code></td>
                    <td>
                      <p className="fw-600">{biz.businessName}</p>
                      <p className="text-muted text-sm">Joined {biz.dateRegistered}</p>
                    </td>
                    <td>
                      <p className="fw-500">{biz.name}</p>
                      <p className="text-muted text-sm flex-row gap-4"><Mail size={11} />{biz.email}</p>
                    </td>
                    <td><code className="code">{biz.registrationNumber}</code></td>
                    <td className="text-sm">{biz.location}</td>
                    <td className="text-sm">{biz.panNumber}</td>
                    <td><StatusBadge variant={biz.status} /></td>
                    <td>
                      {/* Eye icon ONLY in table row */}
                      <div className="btn-group btn-group--right">
                        <button className="btn btn--icon" title="View Details" onClick={() => setSelected(biz)}>
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem', gap: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
            <button className="btn btn--sm btn--ghost" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              Previous
            </button>
            <span className="text-sm text-muted" style={{ display: 'flex', alignItems: 'center' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button className="btn btn--sm btn--ghost" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              Next
            </button>
          </div>
        )}

        {/* Detail modal */}
        {selected && (
          <Modal title="Business Owner Details" onClose={() => setSelected(null)}>
            <div className="modal-body">
              {/* Head */}
              <div className="modal-body__head">
                <div>
                  <h3 className="modal-body__biz-name">{selected.businessName}</h3>
                  <p className="text-muted text-sm flex-row gap-4"><MapPin size={13} />{selected.location}</p>
                </div>
                <StatusBadge variant={selected.status} size="md" />
              </div>

              {/* Info grid */}
              <div className="info-grid" style={{ marginBottom: '1.5rem' }}>
                <InfoItem label="Contact Person" value={`${selected.firstName} ${selected.lastName}`} />
                <InfoItem label="Business Name" value={selected.businessName} />
                <InfoItem label="Registration No." value={selected.registrationNumber} />
                <InfoItem label="PAN Number" value={selected.panNumber} />
                <InfoItem label="Email" value={<><Mail size={13} />{selected.email}</>} />
                <InfoItem label="Phone" value={<><Phone size={13} />{selected.phone}</>} />
                <InfoItem label="Address" value={<><MapPin size={13} />{selected.address}</>} />
                <InfoItem label="Date Registered" value={<><Calendar size={13} />{selected.dateRegistered}</>} />
                <InfoItem label="Fleet Size" value={<><Layers size={13} />{selected.fleetSize} Vehicles</>} />
                <InfoItem label="KYC Status" value={selected.kycStatus} />
              </div>

              {/* Photos — click to enlarge */}
              <p className="text-muted text-xs" style={{ marginBottom: '8px' }}>Click any photo to enlarge</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <PhotoThumb src={selected.businessPhoto} label="Business Photo" onOpen={openPhoto} />
                  <PhotoThumb src={selected.registrationPhoto} label="Registration Photo" onOpen={openPhoto} />
                  <PhotoThumb src={selected.panPhoto} label="PAN Photo" onOpen={openPhoto} />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <PhotoThumb src={selected.citizenshipFront} label="Citizenship Front" onOpen={openPhoto} />
                  <PhotoThumb src={selected.citizenshipBack} label="Citizenship Back" onOpen={openPhoto} />
                  <div style={{ flex: 1 }} /> {/* spacer */}
                </div>
              </div>

              {/* Actions */}
              <div className="modal-body__actions">
                <button
                  className="btn btn--success btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => handleApprove(selected.businessDetailId, selected.businessName)}
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  className="btn btn--danger btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => handleReject(selected.businessDetailId, selected.businessName)}
                >
                  <X size={15} /> Reject
                </button>
                <button
                  className="btn btn--ghost btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => handlePending(selected.businessDetailId, selected.businessName)}
                  style={{ backgroundColor: '#fff3cd', color: '#856404' }}
                >
                  <Clock size={15} /> Mark Pending
                </button>
                <button className="btn btn--primary btn--full" onClick={() => handleAIReview(selected.id)}>
                  <Cpu size={15} /> AI Review
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
};

// ── Tiny helper ───────────────────────────────────────────────────────────────
const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="info-item">
    <span className="info-item__label">{label}</span>
    <span className="info-item__value flex-row gap-6">{value}</span>
  </div>
);