import { useState } from 'react';
import type { ReturnCase, ContaminationReport } from '../../types';
import { FACTORY_SITES, PACKAGING_LABELS } from '../../data/mockData';

interface Props {
  returnCase: ReturnCase;
  onApprove: (caseId: string, reviewedBy: string, reviewNotes: string) => void;
  onReject: (caseId: string, reviewedBy: string, reviewNotes: string) => void;
  onCancel: () => void;
}

function Field({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-sm font-medium mt-0.5 ${warn ? 'text-red-700' : 'text-gray-800'}`}>{value || '—'}</p>
    </div>
  );
}

export function ContaminationReviewForm({ returnCase, onApprove, onReject, onCancel }: Props) {
  const report = returnCase.contaminationReport as ContaminationReport;
  const [reviewerName, setReviewerName] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [decision, setDecision] = useState<'approved' | 'rejected' | null>(null);

  const anyHazard = report.biologicalHazard || report.chemicalHazard || report.radioactiveHazard || report.otherHazard;
  const hazardTags = [
    report.biologicalHazard && { label: 'Biological', icon: '🦠', color: 'bg-red-100 text-red-700' },
    report.chemicalHazard && { label: 'Chemical', icon: '⚗️', color: 'bg-orange-100 text-orange-700' },
    report.radioactiveHazard && { label: 'Radioactive', icon: '☢️', color: 'bg-purple-100 text-purple-700' },
    report.otherHazard && { label: 'Other', icon: '⚠️', color: 'bg-yellow-100 text-yellow-700' },
  ].filter(Boolean) as { label: string; icon: string; color: string }[];

  const canSubmit = reviewerName.trim().length > 0 && (decision === 'rejected' ? reviewNotes.trim().length > 0 : true);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || !decision) return;
    if (decision === 'approved') {
      onApprove(returnCase.id, reviewerName, reviewNotes);
    } else {
      onReject(returnCase.id, reviewerName, reviewNotes);
    }
  }

  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Contamination Report Review</h2>
        <p className="text-sm text-gray-500 mt-1">
          Aurigen review of submitted Contamination Report · {returnCase.caseNumber}
        </p>
      </div>

      {/* Status banner */}
      <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-6 flex items-start gap-3">
        <span className="text-2xl">⏳</span>
        <div>
          <p className="font-semibold text-yellow-800">Report Pending Your Review</p>
          <p className="text-sm text-yellow-700 mt-0.5">
            This Contamination Report was submitted by the customer and requires Aurigen review before
            freight can be booked. Review all declared hazards and the decontamination procedure below,
            then approve or reject with notes.
          </p>
        </div>
      </div>

      {/* Case & instrument summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-5 shadow-sm">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Case & Instrument</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="RMA" value={returnCase.caseNumber} />
          <Field label="Instrument" value={`${returnCase.productName} (${returnCase.productModel})`} />
          <Field label="Serial" value={returnCase.serialNumber} />
          <Field label="Customer" value={returnCase.customerName} />
          <Field label="Destination" value={FACTORY_SITES[returnCase.factorySite] ?? returnCase.factorySite} />
          <Field label="Packaging" value={PACKAGING_LABELS[returnCase.largePack.packagingType]} />
          <Field label="Weight" value={`${returnCase.largePack.grossWeightKg} kg`} />
          <Field label="Priority" value={returnCase.priority.charAt(0).toUpperCase() + returnCase.priority.slice(1)} warn={returnCase.priority === 'critical'} />
        </div>
      </div>

      {/* ===== SUBMITTED REPORT DETAILS ===== */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-5">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <span>🧪</span> Submitted Contamination Report
            </h3>
            <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{report.reportNumber}</span>
          </div>
        </div>

        {/* Signatory */}
        <div className="p-5 border-b border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Customer Signatory</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Field label="Signed By" value={report.completedBy} />
            <Field label="Title / Role" value={report.signatoryTitle} />
            <Field label="Submitted" value={new Date(report.completedAt).toLocaleString()} />
          </div>
        </div>

        {/* Instrument usage */}
        <div className="p-5 border-b border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Instrument Usage</h4>
          <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-3 border border-gray-100">
            {report.instrumentUsage}
          </p>
        </div>

        {/* Hazard declaration */}
        <div className="p-5 border-b border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Hazard Declaration</h4>
          {anyHazard ? (
            <>
              <div className="flex flex-wrap gap-2 mb-3">
                {hazardTags.map((h) => (
                  <span key={h.label} className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${h.color}`}>
                    {h.icon} {h.label}
                  </span>
                ))}
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-red-800 mb-1">Hazard Description (customer-provided)</p>
                <p className="text-sm text-red-700">{report.hazardDescription}</p>
              </div>
            </>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-700 font-medium">No hazards declared — customer states instrument was never exposed to hazardous materials.</p>
            </div>
          )}
        </div>

        {/* Decontamination */}
        <div className="p-5 border-b border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Decontamination Performed</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Method" value={report.decontaminationMethod} />
            <Field label="Date Performed" value={report.decontaminationDate} />
          </div>
          {report.notes && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Customer Notes</p>
              <p className="text-sm text-gray-600 italic">{report.notes}</p>
            </div>
          )}
        </div>

        {/* Certification */}
        <div className="p-5">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Customer Declaration</h4>
          <div className={`flex items-start gap-3 p-3 rounded-lg border ${report.certifiedFreeOfContamination ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <span className="text-lg mt-0.5">{report.certifiedFreeOfContamination ? '✅' : '❌'}</span>
            <div>
              <p className={`text-sm font-semibold ${report.certifiedFreeOfContamination ? 'text-green-800' : 'text-red-800'}`}>
                {report.certifiedFreeOfContamination
                  ? 'Customer has certified this instrument is free of contamination and safe for transport.'
                  : 'Customer has NOT certified the instrument as free of contamination.'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Signed by {report.completedBy} ({report.signatoryTitle}) on {new Date(report.completedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ===== REVIEWER DECISION FORM ===== */}
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl border-2 border-blue-200 p-5 shadow-sm mb-5">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">AG</span>
            Aurigen Reviewer Decision
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Reviewer Name <span className="text-red-500">*</span>
              </label>
              <input
                className={inputClass}
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Your name (Aurigen reviewer)"
                required
              />
            </div>

            {/* Decision radio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Decision <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
                  ${decision === 'approved' ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="decision" value="approved" checked={decision === 'approved'} onChange={() => setDecision('approved')} className="sr-only" />
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Approve</p>
                    <p className="text-xs text-gray-500">Report is satisfactory, clear for freight</p>
                  </div>
                </label>
                <label className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
                  ${decision === 'rejected' ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="decision" value="rejected" checked={decision === 'rejected'} onChange={() => setDecision('rejected')} className="sr-only" />
                  <span className="text-2xl">❌</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Reject</p>
                    <p className="text-xs text-gray-500">Incomplete or insufficient — return to customer</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Approve confirmation checkbox */}
            {decision === 'approved' && (
              <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
                ${confirmApprove ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="checkbox" checked={confirmApprove} onChange={(e) => setConfirmApprove(e.target.checked)} className="mt-0.5 w-4 h-4 accent-green-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-800">I confirm the declared hazards are adequately addressed</p>
                  <p className="text-xs text-gray-500 mt-1">
                    I have reviewed the customer's hazard declaration, decontamination method, and signed certification.
                    The instrument is safe to handle and transport per applicable regulations (IATA / ADR / IMDG).
                    Freight booking may proceed.
                  </p>
                </div>
              </label>
            )}

            {/* Review notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Review Notes {decision === 'rejected' && <span className="text-red-500">* (required for rejection)</span>}
              </label>
              <textarea
                className={`${inputClass} resize-none`}
                rows={3}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder={decision === 'rejected'
                  ? 'Explain what is missing or insufficient — this goes back to the customer...'
                  : 'Optional notes on your review (recorded in timeline)...'}
                required={decision === 'rejected'}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pb-8">
          <button type="button" onClick={onCancel} className="text-gray-500 hover:text-gray-700 font-medium text-sm px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors">
            ← Back to Case
          </button>
          {decision === 'approved' ? (
            <button
              type="submit"
              disabled={!canSubmit || !confirmApprove}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm"
            >
              Approve Report ✓
            </button>
          ) : decision === 'rejected' ? (
            <button
              type="submit"
              disabled={!canSubmit}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm"
            >
              Reject & Return to Customer
            </button>
          ) : (
            <button disabled className="bg-gray-300 text-white px-8 py-2.5 rounded-lg font-medium text-sm cursor-not-allowed">
              Select a decision above
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
