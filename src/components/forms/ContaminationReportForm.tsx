import { useState } from 'react';
import type { ReturnCase, ContaminationReport } from '../../types';

interface Props {
  returnCase: ReturnCase;
  onSubmit: (caseId: string, report: ContaminationReport) => void;
  onCancel: () => void;
}

export function ContaminationReportForm({ returnCase, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState({
    completedBy: '',
    signatoryTitle: '',
    instrumentUsage: '',
    biologicalHazard: false,
    chemicalHazard: false,
    radioactiveHazard: false,
    otherHazard: false,
    hazardDescription: '',
    decontaminationMethod: '',
    decontaminationDate: '',
    certifiedFreeOfContamination: false,
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const anyHazard = form.biologicalHazard || form.chemicalHazard || form.radioactiveHazard || form.otherHazard;
  const valid =
    form.completedBy &&
    form.signatoryTitle &&
    form.instrumentUsage &&
    form.decontaminationMethod &&
    form.decontaminationDate &&
    form.certifiedFreeOfContamination &&
    (!anyHazard || form.hazardDescription);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    const reportNum = `CR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Math.floor(Math.random() * 900 + 100))}`;
    const report: ContaminationReport = {
      reportNumber: reportNum,
      completedAt: new Date().toISOString(),
      completedBy: form.completedBy,
      signatoryTitle: form.signatoryTitle,
      instrumentUsage: form.instrumentUsage,
      biologicalHazard: form.biologicalHazard,
      chemicalHazard: form.chemicalHazard,
      radioactiveHazard: form.radioactiveHazard,
      otherHazard: form.otherHazard,
      hazardDescription: form.hazardDescription,
      decontaminationMethod: form.decontaminationMethod,
      decontaminationDate: form.decontaminationDate,
      certifiedFreeOfContamination: form.certifiedFreeOfContamination,
      reviewedBy: '',
      reviewedAt: '',
      reviewNotes: '',
      status: 'pending_review',
      notes: form.notes,
    };
    onSubmit(returnCase.id, report);
    setSubmitted(true);
  }

  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">🧪</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Contamination Report Submitted</h2>
        <p className="text-gray-500 max-w-md mx-auto">
          The report has been logged against {returnCase.caseNumber} and is now <span className="font-semibold">pending Aurigen review</span>.
          No carrier can be booked until it is approved.
        </p>
        <button onClick={onCancel} className="mt-6 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          Return to Case
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Mandatory banner */}
      <div className="bg-red-50 border border-red-300 rounded-xl p-4 mb-6 flex items-start gap-3">
        <span className="text-2xl">🧪</span>
        <div>
          <p className="font-semibold text-red-800">Contamination Report — Regulatory Requirement (Mandatory)</p>
          <p className="text-sm text-red-700 mt-0.5">
            Aurigen cannot accept any instrument for return shipment without a completed and signed Contamination
            Report (Certificate of Decontamination). This is a regulatory and carrier requirement: freight booking and
            pickup are blocked until this report is submitted and approved, and a copy must travel affixed to the crate.
          </p>
        </div>
      </div>

      {/* Case reference */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-gray-400 font-medium uppercase">RMA</p><p className="font-semibold text-gray-900">{returnCase.caseNumber}</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Instrument</p><p className="font-semibold text-gray-900">{returnCase.productModel}</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Serial</p><p className="font-semibold text-gray-900">{returnCase.serialNumber}</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Customer</p><p className="font-semibold text-gray-900">{returnCase.customerName}</p></div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Authorized signatory */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold">1</span>
            Authorized Signatory (Customer)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Name <span className="text-red-500">*</span></label>
              <input className={inputClass} value={form.completedBy} onChange={(e) => setForm((f) => ({ ...f, completedBy: e.target.value }))} required placeholder="Person certifying the instrument" />
            </div>
            <div>
              <label className={labelClass}>Title / Role <span className="text-red-500">*</span></label>
              <input className={inputClass} value={form.signatoryTitle} onChange={(e) => setForm((f) => ({ ...f, signatoryTitle: e.target.value }))} required placeholder="e.g. Lab Manager, Radiation Safety Officer" />
            </div>
          </div>
          <div className="mt-4">
            <label className={labelClass}>Instrument Usage — what was processed on this instrument? <span className="text-red-500">*</span></label>
            <textarea className={`${inputClass} resize-none`} rows={2} value={form.instrumentUsage} onChange={(e) => setForm((f) => ({ ...f, instrumentUsage: e.target.value }))} required placeholder="Describe samples, reagents and matrices the instrument has been exposed to..." />
          </div>
        </div>

        {/* Hazard declaration */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold">2</span>
            Hazard Declaration
          </h3>
          <p className="text-sm text-gray-500 mb-4">Declare every hazard category the instrument has been exposed to:</p>
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { key: 'biologicalHazard', label: 'Biological', icon: '🦠', desc: 'Pathogens, blood, tissue, cultures, or other biological agents' },
              { key: 'chemicalHazard', label: 'Chemical', icon: '⚗️', desc: 'Toxic, corrosive, carcinogenic, or otherwise hazardous chemicals' },
              { key: 'radioactiveHazard', label: 'Radioactive', icon: '☢️', desc: 'Radioisotopes or ionizing radiation sources' },
              { key: 'otherHazard', label: 'Other', icon: '⚠️', desc: 'Nanomaterials, high-pressure, cryogenic, or other hazards' },
            ].map(({ key, label, icon, desc }) => {
              const checked = form[key as keyof typeof form] as boolean;
              return (
                <label key={key} className={`relative flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all
                  ${checked ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300'}`}>
                  <input type="checkbox" checked={checked} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))} className="mt-0.5 w-4 h-4 accent-red-500" />
                  <div>
                    <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5"><span>{icon}</span> {label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
                </label>
              );
            })}
          </div>

          {!anyHazard && (
            <div className="text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded-lg p-3">
              No hazard categories selected — you are declaring this instrument has never been exposed to hazardous materials.
            </div>
          )}

          {anyHazard && (
            <div>
              <label className={labelClass}>Hazard Description <span className="text-red-500">*</span></label>
              <textarea className={`${inputClass} resize-none`} rows={3} value={form.hazardDescription} onChange={(e) => setForm((f) => ({ ...f, hazardDescription: e.target.value }))} required={anyHazard} placeholder="Describe each declared hazard and its location on/in the instrument..." />
            </div>
          )}
        </div>

        {/* Decontamination */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold">3</span>
            Decontamination Performed
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className={labelClass}>Method Used <span className="text-red-500">*</span></label>
              <select className={inputClass} value={form.decontaminationMethod} onChange={(e) => setForm((f) => ({ ...f, decontaminationMethod: e.target.value }))} required>
                <option value="">Select method...</option>
                <option value="External wipe-down with IPA (SOP-DC-1)">External wipe-down with IPA (SOP-DC-1)</option>
                <option value="Chemical flush and neutralization of fluid path (SOP-DC-2)">Chemical flush and neutralization of fluid path (SOP-DC-2)</option>
                <option value="Bake-out / purge of inlet and transfer lines (SOP-DC-3)">Bake-out / purge of inlet and transfer lines (SOP-DC-3)</option>
                <option value="Radioactive wipe-test to background + decay clearance (SOP-DC-4)">Radioactive wipe-test to background + decay clearance (SOP-DC-4)</option>
                <option value="Biological disinfection of sample contact surfaces (SOP-DC-5)">Biological disinfection of sample contact surfaces (SOP-DC-5)</option>
                <option value="No decontamination required — never exposed to hazards">No decontamination required — never exposed to hazards</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Date Performed <span className="text-red-500">*</span></label>
              <input type="date" className={inputClass} value={form.decontaminationDate} onChange={(e) => setForm((f) => ({ ...f, decontaminationDate: e.target.value }))} required />
            </div>
          </div>
          <div className="mt-4">
            <label className={labelClass}>Additional Notes</label>
            <textarea className={`${inputClass} resize-none`} rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Any further detail for the Aurigen reviewer..." />
          </div>
        </div>

        {/* Certification */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-red-100 text-red-700 rounded-full flex items-center justify-center text-xs font-bold">4</span>
            Declaration & Signature
          </h3>
          <label className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all
            ${form.certifiedFreeOfContamination ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
            <input type="checkbox" checked={form.certifiedFreeOfContamination} onChange={(e) => setForm((f) => ({ ...f, certifiedFreeOfContamination: e.target.checked }))} className="mt-0.5 w-4 h-4 accent-green-500" />
            <div>
              <p className="text-sm font-semibold text-gray-800">I certify that the instrument identified above has been decontaminated and is free of contamination.</p>
              <p className="text-xs text-gray-500 mt-1">
                I confirm the declared hazards have been addressed per the stated procedure and that the instrument is safe to handle,
                transport and repair. This declaration is made on behalf of the customer organization and complies with applicable
                transport regulations (IATA / ADR / IMDG) and Aurigen's return policy.
              </p>
            </div>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 pb-8">
          <button type="button" onClick={onCancel} className="text-gray-500 hover:text-gray-700 font-medium text-sm px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={!valid} className="bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm">
            Submit Contamination Report 🧪
          </button>
        </div>
      </form>
    </div>
  );
}
