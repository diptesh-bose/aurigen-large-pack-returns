import type { ReturnCase } from '../types';
import { contaminationCleared } from '../types';
import { STAGE_CONFIG, PRIORITY_CONFIG, PACKAGING_LABELS, FACTORY_SITES } from '../data/mockData';
import { ProgressTracker } from './workflow/ProgressTracker';

interface Props {
  returnCase: ReturnCase;
  onBack: () => void;
  onOpenContamination: (id: string) => void;
  onOpenReview: (id: string) => void;
  onOpenCourier: (id: string) => void;
  onAdvanceStage: (id: string) => void;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-gray-800 mt-0.5">{value || '—'}</p>
    </div>
  );
}

function Badge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${bg} ${color}`}>{label}</span>;
}

function IntegrationCard({ name, icon, color, record }: { name: string; icon: string; color: string; record: { status: string; [key: string]: string } | null }) {
  const status = record?.status ?? 'pending';
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className={`w-7 h-7 rounded flex items-center justify-center text-sm font-bold text-white ${color}`}>{icon}</span>
        <span className="font-semibold text-sm text-gray-800">{name}</span>
        <span className={`ml-auto text-xs font-medium px-2 py-0.5 rounded-full
          ${status === 'synced' ? 'bg-green-100 text-green-700' : status === 'error' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
          {status === 'synced' ? '✓ Synced' : status === 'error' ? '✗ Error' : '⏳ Pending'}
        </span>
      </div>
      {record && status === 'synced' && (
        <div className="space-y-1">
          {Object.entries(record)
            .filter(([k, v]) => k !== 'status' && k !== 'syncedAt' && v)
            .slice(0, 3)
            .map(([k, v]) => (
              <div key={k} className="flex justify-between text-xs">
                <span className="text-gray-400 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                <span className="font-medium text-gray-700 font-mono">{v}</span>
              </div>
            ))}
        </div>
      )}
      {status === 'pending' && <p className="text-xs text-gray-400">Awaiting sync...</p>}
    </div>
  );
}

export function ReturnDetail({ returnCase: c, onBack, onOpenContamination, onOpenReview, onOpenCourier, onAdvanceStage }: Props) {
  const stage = STAGE_CONFIG[c.stage];
  const priority = PRIORITY_CONFIG[c.priority];
  const report = c.contaminationReport;
  const cleared = contaminationCleared(c);

  // Determine next action label for the generic advance button
  const nextActionLabel = (() => {
    switch (c.stage) {
      case 'pickup': return 'Mark In Transit →';
      case 'in_transit': return 'Mark Delivered to Factory →';
      case 'factory_delivery': return 'Start Inspection →';
      case 'inspection': return 'Close Case — Mark Completed ✓';
      default: return null;
    }
  })();

  return (
    <div className="space-y-6">
      {/* Back + header */}
      <div>
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4 font-medium transition-colors">
          ← Back to list
        </button>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900">{c.caseNumber}</h1>
              <Badge label={stage.label} color={stage.color} bg={stage.bgColor} />
              <Badge label={priority.label} color={priority.color} bg={priority.bgColor} />
              {!cleared && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 animate-pulse">
                  🧪 Contamination Report {report ? 'Pending Review' : 'Required'}
                </span>
              )}
            </div>
            <p className="text-gray-500 mt-1 text-sm">{c.productName} · {c.productModel} · {c.customerName}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {/* Contamination report actions */}
            {c.stage === 'return_trigger' && !report && (
              <button onClick={() => onOpenContamination(c.id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                🧪 Complete Contamination Report
              </button>
            )}
            {c.stage === 'contamination_report' && report?.status === 'pending_review' && (
              <button onClick={() => onOpenReview(c.id)} className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                🧪 Review & Approve Report
              </button>
            )}
            {c.stage === 'contamination_report' && report?.status === 'rejected' && (
              <button onClick={() => onOpenContamination(c.id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                🧪 Resubmit Report
              </button>
            )}
            {/* CC review */}
            {c.stage === 'customer_care_review' && (
              <button onClick={() => onAdvanceStage(c.id)} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                Approve Warranty & Proceed to Freight →
              </button>
            )}
            {/* Freight booking */}
            {c.stage === 'freight_booking' && !c.courierAssignment && (
              <button onClick={() => onOpenCourier(c.id)} className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                🚛 Book Freight Carrier
              </button>
            )}
            {/* Generic advance */}
            {nextActionLabel && (
              <button onClick={() => onAdvanceStage(c.id)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                {nextActionLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      <ProgressTracker currentStage={c.stage} />

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Contamination Report — the regulatory gate, shown first */}
          <div className={`rounded-xl border p-5 shadow-sm ${cleared ? 'bg-white border-gray-200' : report?.status === 'rejected' ? 'bg-red-50 border-red-300' : 'bg-red-50 border-red-200'}`}>
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-base">🧪</span> Contamination Report
              <span className="text-xs font-normal text-gray-400">— Regulatory requirement (mandated)</span>
              {report?.status === 'approved' && <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">✓ Approved</span>}
              {report?.status === 'pending_review' && <span className="ml-auto text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium animate-pulse">Pending Review</span>}
              {report?.status === 'rejected' && <span className="ml-auto text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded-full font-medium">Rejected</span>}
              {!report && <span className="ml-auto text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded-full font-medium animate-pulse">Required</span>}
            </h3>

            {report ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <InfoRow label="Report #" value={report.reportNumber} />
                  <InfoRow label="Signed By" value={`${report.completedBy}${report.signatoryTitle ? ` (${report.signatoryTitle})` : ''}`} />
                  <InfoRow label="Decon Method" value={report.decontaminationMethod} />
                  <InfoRow label="Decon Date" value={report.decontaminationDate} />
                  <InfoRow label="Reviewed By" value={report.reviewedBy} />
                  <InfoRow label="Instrument Usage" value={report.instrumentUsage} />
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {report.biologicalHazard && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">🦠 Biological</span>}
                  {report.chemicalHazard && <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">⚗️ Chemical</span>}
                  {report.radioactiveHazard && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">☢️ Radioactive</span>}
                  {report.otherHazard && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">⚠️ Other</span>}
                  {!report.biologicalHazard && !report.chemicalHazard && !report.radioactiveHazard && !report.otherHazard && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">No hazards declared</span>
                  )}
                  {report.certifiedFreeOfContamination && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">✓ Certified free of contamination</span>}
                </div>
                {report.hazardDescription && <p className="text-sm text-gray-600"><span className="font-medium">Hazards: </span>{report.hazardDescription}</p>}
                {report.notes && <p className="text-sm text-gray-500 italic">{report.notes}</p>}

                {report.status === 'pending_review' && (
                  <div className="mt-3 flex items-center justify-between text-sm bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <span>⏳</span>
                      <span className="text-yellow-800">Awaiting Aurigen review. Freight cannot be booked until approved.</span>
                    </div>
                    <button onClick={() => onOpenReview(c.id)} className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex-shrink-0">
                      Open Review →
                    </button>
                  </div>
                )}
                {report.status === 'approved' && report.reviewNotes && (
                  <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-green-800 mb-1">Reviewer Notes ({report.reviewedBy})</p>
                    <p className="text-sm text-green-700">{report.reviewNotes}</p>
                  </div>
                )}
                {report.status === 'rejected' && report.reviewNotes && (
                  <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-red-800 mb-1">Rejection Reason ({report.reviewedBy})</p>
                    <p className="text-sm text-red-700">{report.reviewNotes}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-red-700 mb-3">A signed Contamination Report is mandatory before this instrument can be shipped. No carrier can be booked until it is approved.</p>
                <button onClick={() => onOpenContamination(c.id)} className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors">
                  Complete Report Now →
                </button>
              </div>
            )}
          </div>

          {/* Instrument card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-base">🔬</span> Instrument Information
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <InfoRow label="Instrument" value={c.productName} />
              <InfoRow label="Model" value={c.productModel} />
              <InfoRow label="Serial Number" value={c.serialNumber} />
              <InfoRow label="Purchase Date" value={c.purchaseDate} />
              <InfoRow label="Warranty Expiry" value={c.warrantyExpiry} />
              <InfoRow label="Resolution" value={c.requestedResolution.charAt(0).toUpperCase() + c.requestedResolution.slice(1)} />
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Fault Description</p>
              <p className="text-sm text-gray-700 leading-relaxed">{c.faultDescription}</p>
            </div>
          </div>

          {/* Large Pack card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-base">📦</span> Large Pack Logistics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <InfoRow label="Packaging" value={PACKAGING_LABELS[c.largePack.packagingType]} />
              <InfoRow label="Packages" value={String(c.largePack.numberOfPackages)} />
              <InfoRow label="Gross Weight" value={`${c.largePack.grossWeightKg} kg`} />
              <InfoRow label="Dimensions (cm)" value={c.largePack.dimensionsCm} />
              <InfoRow label="De-installation" value={c.largePack.deinstallationBy === 'manufacturer_fse' ? 'Aurigen FSE' : 'Customer'} />
              <InfoRow label="Destination" value={FACTORY_SITES[c.factorySite] ?? c.factorySite} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {c.largePack.liftgateRequired && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Liftgate required</span>}
              {c.largePack.forkliftAvailableAtSite ? (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Forklift on site</span>
              ) : (
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">No forklift on site</span>
              )}
              {c.largePack.contaminationCertAffixed && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">🧪 Cert affixed to crate</span>}
            </div>
          </div>

          {/* Customer card */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-base">🏢</span> Customer & Pickup
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <InfoRow label="Customer" value={c.customerName} />
              <InfoRow label="Customer ID" value={c.customerId} />
              <InfoRow label="Email" value={c.customerEmail} />
              <InfoRow label="Phone" value={c.customerPhone} />
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5">Pickup Address</p>
              <p className="text-sm text-gray-700">
                {c.pickupAddress.street}, {c.pickupAddress.city}, {c.pickupAddress.state} {c.pickupAddress.zip}, {c.pickupAddress.country}
              </p>
            </div>
          </div>

          {/* Courier / freight card */}
          {c.courierAssignment && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span className="text-base">🚛</span> Freight Carrier
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <InfoRow label="Carrier" value={c.courierAssignment.provider} />
                <InfoRow label="Tracking" value={c.courierAssignment.trackingNumber} />
                <InfoRow label="Booked By" value={c.courierAssignment.assignedBy} />
                <InfoRow label="Est. Pickup" value={c.courierAssignment.estimatedPickup ? new Date(c.courierAssignment.estimatedPickup).toLocaleString() : '—'} />
                <InfoRow label="Est. Delivery" value={c.courierAssignment.estimatedDelivery ? new Date(c.courierAssignment.estimatedDelivery).toLocaleString() : '—'} />
                <InfoRow label="Site Contact" value={c.courierAssignment.contactName} />
              </div>
              {c.courierAssignment.specialInstructions && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-xs font-semibold text-yellow-800 mb-1">Special Instructions</p>
                  <p className="text-sm text-yellow-700">{c.courierAssignment.specialInstructions}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Assignments */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>👥</span> Team Assignments
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-700">
                  {c.assignedServiceTeam ? c.assignedServiceTeam[0] : '?'}
                </div>
                <div>
                  <p className="text-xs text-gray-400">Field Service Engineer</p>
                  <p className="text-sm font-medium text-gray-800">{c.assignedServiceTeam || 'Unassigned'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-sm font-bold text-purple-700">
                  {c.assignedCustomerCare ? c.assignedCustomerCare[0] : '?'}
                </div>
                <div>
                  <p className="text-xs text-gray-400">Customer Care</p>
                  <p className="text-sm font-medium text-gray-800">{c.assignedCustomerCare || 'Unassigned'}</p>
                </div>
              </div>
            </div>
          </div>

          <IntegrationCard name="ERP" icon="E" color="bg-blue-800" record={c.erpRecord as unknown as { status: string; [key: string]: string } | null} />
          <IntegrationCard name="FieldServ" icon="F" color="bg-blue-500" record={c.fieldServRecord as unknown as { status: string; [key: string]: string } | null} />

          {/* Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span>📜</span> Activity Timeline
            </h3>
            <div className="space-y-0">
              {[...c.timeline].reverse().map((event, idx, arr) => {
                const roleColors: Record<string, string> = {
                  service_team: 'bg-blue-500',
                  customer_care: 'bg-purple-500',
                  courier: 'bg-teal-500',
                  factory: 'bg-amber-500',
                };
                return (
                  <div key={event.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${roleColors[event.role] ?? 'bg-gray-400'}`} />
                      {idx < arr.length - 1 && <div className="w-px flex-1 bg-gray-200 my-1" />}
                    </div>
                    <div className="pb-4 flex-1">
                      <p className="text-xs text-gray-400">{new Date(event.timestamp).toLocaleString()}</p>
                      <p className="text-sm font-medium text-gray-800 mt-0.5">{event.action}</p>
                      <p className="text-xs text-gray-500">{event.actor}</p>
                      {event.notes && <p className="text-xs text-gray-400 mt-1 italic">{event.notes}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
