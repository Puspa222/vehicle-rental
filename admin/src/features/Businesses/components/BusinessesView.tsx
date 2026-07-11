import React, { useState } from 'react';
import { Search, Filter, Check, X, Eye, Mail, Phone, FileText, MapPin, Calendar, Layers, Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { Modal } from '../../../components/ui/Modal';
import type { BusinessOwner, BusinessStatus } from '../../../types';

interface BusinessesViewProps {
  businesses: BusinessOwner[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const BusinessesView: React.FC<BusinessesViewProps> = ({
  businesses,
  onApprove,
  onReject,
}) => {
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState<'All' | BusinessStatus>('All');
  const [selected, setSelected] = useState<BusinessOwner | null>(null);

  const filtered = businesses.filter(biz => {
    const matchSearch =
      biz.name.toLowerCase().includes(search.toLowerCase()) ||
      biz.businessName.toLowerCase().includes(search.toLowerCase()) ||
      biz.email.toLowerCase().includes(search.toLowerCase()) ||
      biz.registrationNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || biz.status === filter;
    return matchSearch && matchFilter;
  });

  const handleApprove = (id: string) => {
    onApprove(id);
    setSelected(prev => (prev?.id === id ? { ...prev, status: 'Approved' } : prev));
  };

  const handleReject = (id: string) => {
    onReject(id);
    setSelected(prev => (prev?.id === id ? { ...prev, status: 'Rejected' } : prev));
  };

  const handlePending = (id: string) => {
    // Add pending logic if available, for now just update local state
    setSelected(prev => (prev?.id === id ? { ...prev, status: 'Pending' } : prev));
    alert(`Marked business ${id} as Pending`);
  };

  const handleAIReview = (id: string) => {
    alert(`Initiating AI Review for business ${id}`);
  };

  return (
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
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-bar__actions">
          <Filter size={15} className="text-muted" />
          <select className="input select" value={filter} onChange={e => setFilter(e.target.value as any)}>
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
              <th>Business Name</th>
              <th>Owner Details</th>
              <th>Reg. No.</th>
              <th>Location</th>
              <th>Fleet</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="table__empty">No business owners match your criteria.</td></tr>
            ) : (
              filtered.map(biz => (
                <tr key={biz.id}>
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
                  <td className="text-sm">{biz.fleetSize} Vehicles</td>
                  <td><StatusBadge variant={biz.status} /></td>
                  <td>
                    <div className="btn-group btn-group--right">
                      <button className="btn btn--icon" title="View Details" onClick={() => setSelected(biz)}>
                        <Eye size={15} />
                      </button>
                      {biz.status === 'Pending' && (
                        <>
                          <button className="btn btn--success btn--icon" title="Approve" onClick={() => onApprove(biz.id)}><Check size={15} /></button>
                          <button className="btn btn--danger  btn--icon" title="Reject"  onClick={() => onReject(biz.id)}><X size={15} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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
            <div className="info-grid">
              <InfoItem label="Contact Person"    value={`${selected.firstName} ${selected.lastName}`} />
              <InfoItem label="Business Name"     value={selected.businessName} />
              <InfoItem label="Registration No."  value={selected.registrationNumber} />
              <InfoItem label="PAN Number"        value={selected.panNumber} />
              <InfoItem label="Email"             value={<><Mail size={13} />{selected.email}</>} />
              <InfoItem label="Phone"             value={<><Phone size={13} />{selected.phone}</>} />
              <InfoItem label="Address"           value={<><MapPin size={13} />{selected.address}</>} />
              <InfoItem label="Date Registered"   value={<><Calendar size={13} />{selected.dateRegistered}</>} />
              <InfoItem label="Fleet Size"        value={<><Layers size={13} />{selected.fleetSize} Vehicles</>} />
              <InfoItem label="KYC Status"        value={selected.kycStatus} />
            </div>

            {/* Document Links */}
            <div className="info-grid" style={{ marginTop: '1rem' }}>
               {selected.citizenshipFront && <InfoItem label="Citizenship (Front)" value={<a href={selected.citizenshipFront} target="_blank" rel="noreferrer" className="link">View Front</a>} />}
               {selected.citizenshipBack && <InfoItem label="Citizenship (Back)" value={<a href={selected.citizenshipBack} target="_blank" rel="noreferrer" className="link">View Back</a>} />}
               {selected.businessPhoto && <InfoItem label="Business Photo" value={<a href={selected.businessPhoto} target="_blank" rel="noreferrer" className="link">View Photo</a>} />}
            </div>

            {/* Document */}
            <div className="doc-card">
              <div className="doc-card__info">
                <FileText size={22} className="doc-card__file-icon" />
                <div>
                  <p className="fw-500 text-sm">{selected.documentName}</p>
                  <p className="text-muted text-xs">PDF Document · 2.4 MB</p>
                </div>
              </div>
              <button className="btn btn--ghost btn--sm" onClick={() => alert(`Opening ${selected.documentName}…`)}>
                View
              </button>
            </div>

            {/* Actions */}
            <div className="modal-body__actions">
              <button className="btn btn--success btn--full" onClick={() => handleApprove(selected.id)}>
                <Check size={15} /> Accept
              </button>
              <button className="btn btn--danger btn--full" onClick={() => handleReject(selected.id)}>
                <X size={15} /> Reject
              </button>
              <button className="btn btn--ghost btn--full" onClick={() => handlePending(selected.id)} style={{ backgroundColor: '#fff3cd', color: '#856404' }}>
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
  );
};

// ── Tiny helper ───────────────────────────────────────────────────────────────
const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="info-item">
    <span className="info-item__label">{label}</span>
    <span className="info-item__value flex-row gap-6">{value}</span>
  </div>
);
