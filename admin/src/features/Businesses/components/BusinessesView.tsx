import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Search, Filter, Check, X, Eye, Mail, Phone, MapPin, Calendar, Layers, Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { Modal } from '../../../components/ui/Modal';
import type { BusinessOwner, BusinessStatus } from '../../../types';
import { updateBusinessStatus } from '../api/api';
import toast from 'react-hot-toast';

interface BusinessesViewProps {
  businesses: BusinessOwner[];
  onStatusChange?: () => void;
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
  onStatusChange,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | BusinessStatus>('All');
  const [selected, setSelected] = useState<BusinessOwner | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; label: string } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<{ id: string; name: string; action: 'APPROVED' | 'REJECTED' | 'PENDING' } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiReview, setAiReview] = useState<{ answer: string; summary: string } | null>(null);
  const itemsPerPage = 10;

  React.useEffect(() => {
    if (selected?.businessDetailId) {
      const token = localStorage.getItem('adminToken');
      const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
      fetch(`${backendUrl}/ai/summary/${selected.businessDetailId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data && data.answer) {
          setAiReview({ answer: data.answer, summary: data.summary });
        } else {
          setAiReview(null);
        }
      })
      .catch(() => setAiReview(null));
    } else {
      setAiReview(null);
    }
  }, [selected]);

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

  const executeAction = async () => {
    if (!confirmAction) return;
    setIsUpdating(true);
    try {
      await updateBusinessStatus(confirmAction.id, confirmAction.action);
      toast.success(`${confirmAction.name} has been marked as ${confirmAction.action.toLowerCase()}`);
      if (onStatusChange) onStatusChange();
      setConfirmAction(null);
      setSelected(null); // Close details modal after status update
    } catch (error) {
      toast.error(`Failed to update ${confirmAction.name}`);
    } finally {
      setIsUpdating(false);
    }
  };

  const requestAction = (businessDetailId: string, businessName: string, action: 'APPROVED' | 'REJECTED' | 'PENDING') => {
    setConfirmAction({ id: businessDetailId, name: businessName, action });
  };

  const handleAIReview = async (detailId: string) => {
    if (!detailId) return;
    setIsAILoading(true);
    const toastId = toast.loading('Initiating AI Review...');
    try {
      const token = localStorage.getItem('adminToken');
      // Call Python AI Service
      const aiRes = await fetch(`http://localhost:8000/ask?business_id=${detailId}&access_token=${token}`);
      if (!aiRes.ok) throw new Error('Failed to get AI review');
      const aiData = await aiRes.json();
      
      const answer = aiData.answer || aiData.Answer || '';
      let summary = aiData.summary || aiData.Summary || '';
      if (typeof summary !== 'string') summary = JSON.stringify(summary, null, 2);

      // Save to Go Backend
      const backendUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
      const saveRes = await fetch(`${backendUrl}/ai/summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          business_id: detailId,
          answer: answer,
          summary: summary
        })
      });

      if (!saveRes.ok) throw new Error('Failed to save AI review to backend');

      setAiReview({ answer, summary });
      toast.success('AI Review completed successfully!', { id: toastId });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'AI Review failed', { id: toastId });
    } finally {
      setIsAILoading(false);
    }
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

              {/* AI Review Section */}
              {aiReview && (
                <div style={{ marginBottom: '1.5rem', background: 'var(--surface-color, #f8f9fa)', padding: '1.25rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Cpu size={18} color="var(--primary-color)" /> AI Review Results
                  </h4>
                  <div style={{ marginBottom: '1rem' }}>
                    <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Answer</h5>
                    <div className="ai-markdown">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiReview.answer}</ReactMarkdown>
                    </div>
                  </div>
                  <div>
                    <h5 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Summary Log</h5>
                    <SummaryRenderer summary={aiReview.summary} />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="modal-body__actions">
                <button
                  className="btn btn--success btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'APPROVED')}
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  className="btn btn--danger btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'REJECTED')}
                >
                  <X size={15} /> Reject
                </button>
                <button
                  className="btn btn--ghost btn--full"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'PENDING')}
                  style={{ backgroundColor: '#fff3cd', color: '#856404' }}
                >
                  <Clock size={15} /> Mark Pending
                </button>
                <button
                  className="btn btn--primary btn--full"
                  disabled={!selected.businessDetailId || isAILoading}
                  onClick={() => handleAIReview(selected.businessDetailId)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <Cpu size={15} /> {isAILoading ? 'Running AI...' : 'AI Review'}
                </button>
              </div>
            </div>
          </Modal>
        )}

        {/* Confirmation modal */}
        {confirmAction && (
          <Modal title="Confirm Action" onClose={() => setConfirmAction(null)}>
            <div className="modal-body" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem' }}>
                Are you sure you want to mark <strong>{confirmAction.name}</strong> as <StatusBadge variant={confirmAction.action === 'APPROVED' ? 'Approved' : confirmAction.action === 'REJECTED' ? 'Rejected' : 'Pending'} />?
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button
                  className="btn btn--ghost"
                  onClick={() => setConfirmAction(null)}
                  disabled={isUpdating}
                  style={{ minWidth: '100px' }}
                >
                  Cancel
                </button>
                <button
                  className={`btn ${confirmAction.action === 'APPROVED' ? 'btn--success' : confirmAction.action === 'REJECTED' ? 'btn--danger' : 'btn--primary'}`}
                  onClick={executeAction}
                  disabled={isUpdating}
                  style={{ minWidth: '100px' }}
                >
                  {isUpdating ? 'Updating...' : 'Confirm'}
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

// ── Markdown styles injected once ─────────────────────────────────────────────
const markdownStyles = `
  .ai-markdown { font-size: 0.9rem; line-height: 1.6; color: var(--text-color); }
  .ai-markdown h2 { font-size: 1.05rem; font-weight: 700; margin: 1.1rem 0 0.4rem; border-bottom: 1px solid var(--border-color); padding-bottom: 4px; }
  .ai-markdown h3 { font-size: 0.95rem; font-weight: 600; margin: 0.9rem 0 0.35rem; color: var(--primary-color); }
  .ai-markdown p  { margin: 0.35rem 0; }
  .ai-markdown ul { margin: 0.35rem 0 0.35rem 1.4rem; }
  .ai-markdown li { margin-bottom: 2px; }
  .ai-markdown strong { font-weight: 600; }
  .ai-markdown table { width: 100%; border-collapse: collapse; margin: 0.6rem 0; font-size: 0.82rem; }
  .ai-markdown th { background: var(--primary-color, #4f46e5); color: #fff; padding: 6px 10px; text-align: left; font-weight: 600; }
  .ai-markdown td { padding: 5px 10px; border-bottom: 1px solid var(--border-color, #e5e7eb); vertical-align: top; }
  .ai-markdown tr:nth-child(even) td { background: rgba(0,0,0,0.025); }
  .ai-markdown blockquote { border-left: 3px solid var(--primary-color); padding: 6px 12px; margin: 0.5rem 0; background: rgba(79,70,229,0.05); border-radius: 0 6px 6px 0; color: var(--text-muted); font-style: italic; }
  .ai-markdown code { background: #f3f4f6; padding: 1px 5px; border-radius: 3px; font-size: 0.8rem; }
`;
if (typeof document !== 'undefined' && !document.getElementById('ai-md-styles')) {
  const s = document.createElement('style');
  s.id = 'ai-md-styles';
  s.textContent = markdownStyles;
  document.head.appendChild(s);
}

// ── JSON Summary Renderer ─────────────────────────────────────────────────────
const SummaryRenderer: React.FC<{ summary: string }> = ({ summary }) => {
  try {
    const parsed = JSON.parse(summary);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0].step !== 'undefined') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          {parsed.map((item, idx) => (
            <div key={idx} style={{ 
              background: '#fff', 
              borderLeft: '3px solid var(--primary-color)', 
              padding: '0.75rem 1rem',
              borderRadius: '0 6px 6px 0',
              boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
              fontSize: '0.85rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-color)' }}>Step {item.step}: {item.tool}</span>
              </div>
              <p style={{ color: 'var(--text-muted)', marginBottom: item.output ? '6px' : '0', lineHeight: '1.4' }}>{item.reasoning}</p>
              
              {item.output && (
                <details style={{ marginTop: '0.5rem' }}>
                  <summary style={{ cursor: 'pointer', color: 'var(--primary-color)', fontSize: '0.75rem', fontWeight: 500, outline: 'none' }}>View Output</summary>
                  <pre style={{ 
                    background: '#f8f9fa', 
                    padding: '0.6rem', 
                    borderRadius: '4px', 
                    overflowX: 'auto',
                    marginTop: '0.4rem',
                    fontSize: '0.7rem',
                    color: '#495057',
                    border: '1px solid #e9ecef',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                  }}>
                    {typeof item.output === 'object' ? JSON.stringify(item.output, null, 2) : String(item.output)}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      );
    }
  } catch (e) {
    // If not valid JSON, fallback to standard formatting below
  }

  return (
    <div className="ai-markdown" style={{ background: 'rgba(0,0,0,0.03)', padding: '0.75rem', borderRadius: '6px' }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
    </div>
  );
};