import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Search, Filter, Check, X, Eye, Mail, Phone, MapPin, Calendar, Layers, Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { BusinessOwner, BusinessStatus } from '../types';
import { updateBusinessStatus } from '../features/Businesses/api/api';
import { RESOURCE } from '../lib/apiClient';
import toast from 'react-hot-toast';
import { useAdminData } from '../hooks/useAdminData';

// ── Lightbox ───────────────────────────────────────────────────────────────────
const Lightbox: React.FC<{ src: string; label: string; onClose: () => void }> = ({ src, label, onClose }) => (
  <div
    onClick={onClose}
    className="fixed inset-0 z-[9999] bg-black/90 flex flex-col items-center justify-center cursor-zoom-out"
  >
    <p className="text-white mb-3 text-[0.85rem] opacity-70">{label} — click anywhere to close</p>
    <img
      src={src}
      alt={label}
      onClick={e => e.stopPropagation()}
      className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg shadow-[0_25px_60px_rgba(0,0,0,0.6)] cursor-default"
    />
  </div>
);

// ── Clickable thumbnail ────────────────────────────────────────────────────────
const PhotoThumb: React.FC<{ src?: string; label: string; onOpen: (src: string, label: string) => void }> = ({ src, label, onOpen }) => (
  <div className="flex-1 flex flex-col items-start p-3.5 border border-border rounded-sm bg-surface-bg">
    <span className="text-[0.72rem] font-semibold uppercase tracking-[0.4px] text-txt-muted mb-2">{label}</span>
    {src ? (
      <img
        src={src}
        alt={label}
        title="Click to enlarge"
        onClick={() => onOpen(src, label)}
        className="max-w-full rounded-md max-h-[110px] object-cover cursor-zoom-in transition-all duration-150 hover:scale-[1.03] hover:shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
      />
    ) : (
      <span className="text-txt-muted text-sm">No photo</span>
    )}
  </div>
);

export const BusinessesPage: React.FC = () => {
  const { businesses, loading, refetch: onStatusChange } = useAdminData();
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
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-resource-id': RESOURCE.AI_SUMMARY,
        }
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
          'Authorization': `Bearer ${token}`,
          'x-resource-id': RESOURCE.AI_SUMMARY,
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

      <div className="bg-surface-card border border-border rounded-card shadow-card p-6">
        {/* Title row */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-5">
          <h3 className="text-base font-bold text-txt">Business Owner Directory</h3>
          <span className="text-txt-muted text-sm">{filtered.length} of {businesses.length} owners</span>
        </div>

        {/* Filter bar */}
        <div className="flex items-center flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-[240px] max-w-[380px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted pointer-events-none" />
            <input
              className="w-full pl-9 py-2.5 pr-3.5 bg-surface-bg border border-border rounded-xs text-txt text-[0.88rem] outline-none transition-all duration-fast focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)]"
              type="text"
              placeholder="Search by name, business, registration…"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-txt-muted" />
            <select
              className="py-2.5 px-3.5 bg-surface-bg border border-border rounded-xs text-txt text-[0.88rem] outline-none transition-all duration-fast focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)] cursor-pointer"
              value={filter} onChange={e => { setFilter(e.target.value as any); setCurrentPage(1); }}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-sm">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Business Detail ID</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Business Name</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Owner Details</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Reg. No.</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Location</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">PAN No.</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Status</th>
                <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBusinesses.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-txt-muted border-b border-border">No business owners match your criteria.</td></tr>
              ) : (
                paginatedBusinesses.map(biz => (
                  <tr key={biz.id} className="hover:bg-black/5 group">
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0"><code className="bg-surface-bg border border-border px-1.5 py-0.5 rounded-xs text-[0.82rem] font-mono">{biz.businessDetailId}</code></td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                      <p className="font-semibold">{biz.businessName}</p>
                      <p className="text-txt-muted text-sm">Joined {biz.dateRegistered}</p>
                    </td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                      <p className="font-medium">{biz.name}</p>
                      <p className="text-txt-muted text-sm flex items-center gap-1"><Mail size={11} />{biz.email}</p>
                    </td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0"><code className="bg-surface-bg border border-border px-1.5 py-0.5 rounded-xs text-[0.82rem] font-mono">{biz.registrationNumber}</code></td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0 text-sm">{biz.location}</td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0 text-sm">{biz.panNumber}</td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0"><StatusBadge variant={biz.status} /></td>
                    <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                      <div className="flex items-center gap-1.5 justify-end">
                        <button
                          className="p-[7px] rounded-xs border border-border bg-transparent text-txt-secondary transition-all duration-fast hover:bg-primary-light hover:text-primary hover:border-primary"
                          title="View Details"
                          onClick={() => setSelected(biz)}
                        >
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
          <div className="flex justify-end p-4 gap-2 border-t border-border mt-2">
            <button
              className="inline-flex items-center gap-1.5 bg-transparent text-txt-secondary border border-border rounded-xs font-semibold px-3 py-1.5 text-sm transition-all duration-fast hover:bg-surface-bg hover:text-txt disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              Previous
            </button>
            <span className="text-sm text-txt-muted flex items-center">
              Page {currentPage} of {totalPages}
            </span>
            <button
              className="inline-flex items-center gap-1.5 bg-transparent text-txt-secondary border border-border rounded-xs font-semibold px-3 py-1.5 text-sm transition-all duration-fast hover:bg-surface-bg hover:text-txt disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              Next
            </button>
          </div>
        )}

        {/* Detail modal */}
        {selected && (
          <Modal title="Business Owner Details" onClose={() => setSelected(null)}>
            <div className="flex flex-col gap-5">
              {/* Head */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[1.2rem] font-bold">{selected.businessName}</h3>
                  <p className="text-txt-muted text-sm flex items-center gap-1"><MapPin size={13} />{selected.location}</p>
                </div>
                <StatusBadge variant={selected.status} size="md" />
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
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
              <p className="text-txt-muted text-xs mb-2">Click any photo to enlarge</p>
              <div className="flex flex-col gap-3 mb-6">
                <div className="flex gap-3 flex-wrap">
                  <PhotoThumb src={selected.businessPhoto} label="Business Photo" onOpen={openPhoto} />
                  <PhotoThumb src={selected.registrationPhoto} label="Registration Photo" onOpen={openPhoto} />
                  <PhotoThumb src={selected.panPhoto} label="PAN Photo" onOpen={openPhoto} />
                </div>
                <div className="flex gap-3 flex-wrap">
                  <PhotoThumb src={selected.citizenshipFront} label="Citizenship Front" onOpen={openPhoto} />
                  <PhotoThumb src={selected.citizenshipBack} label="Citizenship Back" onOpen={openPhoto} />
                  <div className="flex-1" /> {/* spacer */}
                </div>
              </div>

              {/* AI Review Section */}
              {aiReview && (
                <div className="mb-6 bg-gray-50 p-5 rounded-lg border border-border">
                  <h4 className="mb-3 text-base flex items-center gap-1.5 font-bold">
                    <Cpu size={18} className="text-primary" /> AI Review Results
                  </h4>
                  <div className="mb-4">
                    <h5 className="text-[0.85rem] text-txt-muted mb-1.5 uppercase tracking-[0.5px]">Answer</h5>
                    <div className="ai-markdown">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiReview.answer}</ReactMarkdown>
                    </div>
                  </div>
                  <div>
                    <h5 className="text-[0.85rem] text-txt-muted mb-1.5 uppercase tracking-[0.5px]">Summary Log</h5>
                    <SummaryRenderer summary={aiReview.summary} />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 border-t border-border pt-4">
                <button
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-success-light text-success border border-success/25 rounded-xs font-semibold px-4 py-2.5 text-[0.85rem] transition-all duration-fast hover:bg-success hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'APPROVED')}
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-danger-light text-danger border border-danger/25 rounded-xs font-semibold px-4 py-2.5 text-[0.85rem] transition-all duration-fast hover:bg-danger hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'REJECTED')}
                >
                  <X size={15} /> Reject
                </button>
                <button
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#fff3cd] text-[#856404] border border-[#ffeeba] rounded-xs font-semibold px-4 py-2.5 text-[0.85rem] transition-all duration-fast hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selected.businessDetailId}
                  onClick={() => requestAction(selected.businessDetailId, selected.businessName, 'PENDING')}
                >
                  <Clock size={15} /> Mark Pending
                </button>
                <button
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary text-white rounded-xs font-semibold px-4 py-2.5 text-[0.85rem] transition-all duration-fast hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!selected.businessDetailId || isAILoading}
                  onClick={() => handleAIReview(selected.businessDetailId)}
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
            <div className="p-6 text-center">
              <p className="mb-6 text-[1.05rem]">
                Are you sure you want to mark <strong>{confirmAction.name}</strong> as <StatusBadge variant={confirmAction.action === 'APPROVED' ? 'Approved' : confirmAction.action === 'REJECTED' ? 'Rejected' : 'Pending'} />?
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  className="min-w-[100px] inline-flex items-center justify-center gap-1.5 bg-transparent text-txt-secondary border border-border rounded-xs font-semibold px-4 py-2 text-[0.85rem] transition-all duration-fast hover:bg-surface-bg hover:text-txt disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => setConfirmAction(null)}
                  disabled={isUpdating}
                >
                  Cancel
                </button>
                <button
                  className={`min-w-[100px] inline-flex items-center justify-center gap-1.5 rounded-xs font-semibold px-4 py-2 text-[0.85rem] transition-all duration-fast disabled:opacity-50 disabled:cursor-not-allowed text-white
                    ${confirmAction.action === 'APPROVED' ? 'bg-success-light text-success border border-success/25 hover:bg-success hover:text-white' :
                      confirmAction.action === 'REJECTED' ? 'bg-danger-light text-danger border border-danger/25 hover:bg-danger hover:text-white' :
                        'bg-primary hover:bg-primary-hover border border-transparent'}`}
                  onClick={executeAction}
                  disabled={isUpdating}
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
  <div className="flex flex-col gap-[3px]">
    <span className="text-[0.72rem] font-semibold uppercase tracking-[0.4px] text-txt-muted">{label}</span>
    <span className="text-[0.9rem] font-medium flex items-center gap-[5px]">{value}</span>
  </div>
);

// ── JSON Summary Renderer ─────────────────────────────────────────────────────
const SummaryRenderer: React.FC<{ summary: string }> = ({ summary }) => {
  try {
    const parsed = JSON.parse(summary);
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0].step !== 'undefined') {
      return (
        <div className="flex flex-col gap-3 mt-2 max-h-[350px] overflow-y-auto pr-2">
          {parsed.map((item, idx) => (
            <div key={idx} className="bg-white border-l-[3px] border-primary py-3 px-4 rounded-r-md shadow-[0_1px_3px_rgba(0,0,0,0.08)] text-[0.85rem]">
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-txt">Step {item.step}: {item.tool}</span>
              </div>
              <p className={`text-txt-muted leading-relaxed ${item.output ? 'mb-1.5' : 'mb-0'}`}>{item.reasoning}</p>

              {item.output && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-primary text-[0.75rem] font-medium outline-none">View Output</summary>
                  <pre className="bg-gray-50 p-2.5 rounded text-[0.7rem] text-gray-700 border border-gray-200 mt-1.5 overflow-x-auto whitespace-pre-wrap break-words">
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
    <div className="ai-markdown bg-black/5 p-3 rounded-md">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
    </div>
  );
};