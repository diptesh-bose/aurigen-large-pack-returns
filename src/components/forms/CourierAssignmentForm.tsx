import { useState } from 'react';
import type { ReturnCase, CourierAssignment, CourierProvider } from '../../types';
import { contaminationCleared } from '../../types';
import { PACKAGING_LABELS } from '../../data/mockData';

interface Props {
  returnCase: ReturnCase;
  onSubmit: (caseId: string, assignment: CourierAssignment) => void;
  onCancel: () => void;
}

const COURIERS: { id: CourierProvider; name: string; icon: string; color: string }[] = [
  { id: 'TransGlobe Freight Courier', name: 'TransGlobe Freight Courier', icon: '🟡', color: 'border-yellow-400 bg-yellow-50' },
  { id: 'Velocity Freight Courier', name: 'Velocity Freight Courier', icon: '🔵', color: 'border-blue-400 bg-blue-50' },
  { id: 'RapidHaul Freight Courier', name: 'RapidHaul Freight Courier', icon: '🟣', color: 'border-purple-400 bg-purple-50' },
  { id: 'Continental Cargo Courier', name: 'Continental Cargo Courier', icon: '🟤', color: 'border-amber-600 bg-amber-50' },
  { id: 'Sterling Freight Courier', name: 'Sterling Freight Courier', icon: '🔴', color: 'border-red-400 bg-red-50' },
];

function generateTracking(provider: CourierProvider) {
  const prefix = provider.replace(/[^A-Z]/g, '').slice(0, 4) || 'FRT';
  const n = Math.floor(Math.random() * 9_000_000_000 + 1_000_000_000);
  return `${prefix}-${n}`;
}

export function CourierAssignmentForm({ returnCase, onSubmit, onCancel }: Props) {
  const [provider, setProvider] = useState<CourierProvider | ''>('');
  const [form, setForm] = useState({
    estimatedPickup: '',
    estimatedDelivery: '',
    specialInstructions: '',
    contactName: '',
    contactPhone: '',
    assignedBy: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const cleared = contaminationCleared(returnCase);
  const lp = returnCase.largePack;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!provider || !cleared) return;
    const assignment: CourierAssignment = {
      provider: provider as CourierProvider,
      trackingNumber: generateTracking(provider as CourierProvider),
      assignedAt: new Date().toISOString(),
      assignedBy: form.assignedBy,
      estimatedPickup: form.estimatedPickup,
      estimatedDelivery: form.estimatedDelivery,
      specialInstructions: form.specialInstructions,
      contactName: form.contactName,
      contactPhone: form.contactPhone,
    };
    onSubmit(returnCase.id, assignment);
    setSubmitted(true);
  }

  const up = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">🚛</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Freight Carrier Booked</h2>
        <p className="text-gray-500">Large Pack pickup scheduled. Tracking information will update automatically.</p>
        <button onClick={onCancel} className="mt-6 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          Return to Case
        </button>
      </div>
    );
  }

  if (!cleared) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">🧪</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Contamination Report Not Cleared</h2>
        <p className="text-gray-500 max-w-md mx-auto">
          Freight cannot be booked for {returnCase.caseNumber} until the Contamination Report has been submitted and
          approved. This is a regulatory gate and cannot be bypassed.
        </p>
        <button onClick={onCancel} className="mt-6 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors">
          Return to Case
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Large Pack Freight Booking</h2>
        <p className="text-sm text-gray-500 mt-1">Schedule crated pickup from customer site for {returnCase.caseNumber}</p>
      </div>

      {/* Contamination cleared banner */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-6 flex items-center gap-2 text-sm">
        <span className="text-lg">✅</span>
        <span className="text-green-800 font-medium">Contamination Report {returnCase.contaminationReport?.reportNumber} approved — clear to book freight.</span>
      </div>

      {/* Large Pack reference */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Large Pack Shipment</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><p className="text-xs text-gray-400 font-medium uppercase">Pickup From</p><p className="font-semibold">{returnCase.customerName}</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Packaging</p><p className="font-semibold">{PACKAGING_LABELS[lp.packagingType]}</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Weight</p><p className="font-semibold">{lp.grossWeightKg} kg · {lp.numberOfPackages} pkg</p></div>
          <div><p className="text-xs text-gray-400 font-medium uppercase">Destination</p><p className="font-semibold">{returnCase.factorySite.replace('_', ' ')}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {lp.liftgateRequired && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Liftgate required</span>}
          {!lp.forkliftAvailableAtSite && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">No forklift on site</span>}
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Dims {lp.dimensionsCm} cm</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Courier selection */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Select Freight Carrier</h3>
          <div className="grid grid-cols-2 gap-3">
            {COURIERS.map((c) => (
              <label key={c.id} className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all
                ${provider === c.id ? c.color + ' border-opacity-100' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                <input type="radio" name="courier" value={c.id} checked={provider === c.id} onChange={() => setProvider(c.id)} className="sr-only" />
                <span className="text-2xl">{c.icon}</span>
                <span className="font-semibold text-gray-800 text-sm">{c.name}</span>
                {provider === c.id && <span className="ml-auto text-sm">✓</span>}
              </label>
            ))}
          </div>
        </div>

        {/* Schedule */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">Schedule</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Estimated Pickup <span className="text-red-500">*</span></label>
              <input type="datetime-local" className={inputClass} value={form.estimatedPickup} onChange={(e) => up('estimatedPickup', e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Estimated Delivery to Factory <span className="text-red-500">*</span></label>
              <input type="datetime-local" className={inputClass} value={form.estimatedDelivery} onChange={(e) => up('estimatedDelivery', e.target.value)} required />
            </div>
          </div>
        </div>

        {/* Contact & Instructions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="font-semibold text-gray-800 mb-4">On-Site Contact & Handling Instructions</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Site Contact Name</label>
                <input className={inputClass} value={form.contactName} onChange={(e) => up('contactName', e.target.value)} placeholder="Person to meet driver" />
              </div>
              <div>
                <label className={labelClass}>Contact Phone</label>
                <input className={inputClass} value={form.contactPhone} onChange={(e) => up('contactPhone', e.target.value)} placeholder="+1-555-0000" />
              </div>
            </div>
            <div>
              <label className={labelClass}>Special Handling Instructions</label>
              <textarea className={`${inputClass} resize-none`} rows={3} value={form.specialInstructions} onChange={(e) => up('specialInstructions', e.target.value)} placeholder="Liftgate, pallet jack, keep upright, fragile optics, contamination cert in pouch on crate..." />
            </div>
            <div>
              <label className={labelClass}>Booked By</label>
              <input className={inputClass} value={form.assignedBy} onChange={(e) => up('assignedBy', e.target.value)} placeholder="Your name (Customer Care)" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pb-8">
          <button type="button" onClick={onCancel} className="text-gray-500 hover:text-gray-700 font-medium text-sm px-4 py-2.5 rounded-lg hover:bg-gray-100 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={!provider || !form.estimatedPickup || !form.estimatedDelivery} className="bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg font-medium text-sm transition-colors shadow-sm">
            Book Carrier & Schedule Pickup 🚛
          </button>
        </div>
      </form>
    </div>
  );
}
