import { useState, useMemo, useEffect } from 'react';
import type { ReturnCase, ContaminationReport, CourierAssignment, ViewName, WorkflowStage, TimelineEvent, Role } from './types';
import { loadCases, saveCases, resetDatabase } from './data/store';
import { Dashboard } from './components/dashboard/Dashboard';
import { ReturnsList } from './components/ReturnsList';
import { ReturnDetail } from './components/ReturnDetail';
import { NewReturnForm } from './components/forms/NewReturnForm';
import { ContaminationReportForm } from './components/forms/ContaminationReportForm';
import { ContaminationReviewForm } from './components/forms/ContaminationReviewForm';
import { CourierAssignmentForm } from './components/forms/CourierAssignmentForm';

const NAV = [
  { id: 'dashboard' as ViewName, label: 'Dashboard', icon: '📊' },
  { id: 'returns_list' as ViewName, label: 'All Returns', icon: '📋' },
];

let timelineCounter = 1000;
function makeEvent(stage: WorkflowStage, actor: string, role: Role, action: string, notes = ''): TimelineEvent {
  return { id: `t-${++timelineCounter}`, timestamp: new Date().toISOString(), stage, actor, role, action, notes };
}

export default function App() {
  const [cases, setCases] = useState<ReturnCase[]>(loadCases);
  const [view, setView] = useState<ViewName>('dashboard');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    saveCases(cases);
  }, [cases]);

  function handleResetData() {
    setCases(resetDatabase());
    setSelectedId(null);
    setView('dashboard');
  }

  const selectedCase = useMemo(() => cases.find((c) => c.id === selectedId) ?? null, [cases, selectedId]);

  function patchCase(id: string, fn: (c: ReturnCase) => ReturnCase) {
    setCases((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));
  }

  // ---- Workflow actions ----

  function handleNewReturn(newCase: ReturnCase) {
    setCases((prev) => [newCase, ...prev]);
    setSelectedId(newCase.id);
    setView('return_detail');
  }

  function handleSubmitContamination(caseId: string, report: ContaminationReport) {
    patchCase(caseId, (c) => ({
      ...c,
      stage: 'contamination_report',
      updatedAt: new Date().toISOString(),
      contaminationReport: report,
      timeline: [
        ...c.timeline,
        makeEvent('contamination_report', report.completedBy, 'customer_care', 'Contamination Report submitted by customer', `${report.reportNumber} — awaiting Aurigen review.`),
      ],
    }));
  }

  function handleApproveContamination(caseId: string, reviewedBy: string, reviewNotes: string) {
    patchCase(caseId, (c) => {
      if (!c.contaminationReport) return c;
      const now = new Date().toISOString();
      const reviewed: ContaminationReport = {
        ...c.contaminationReport,
        status: 'approved',
        reviewedBy,
        reviewedAt: now,
        reviewNotes,
      };
      return {
        ...c,
        updatedAt: now,
        stage: 'customer_care_review',
        assignedCustomerCare: reviewedBy,
        contaminationReport: reviewed,
        largePack: { ...c.largePack, contaminationCertAffixed: true },
        timeline: [
          ...c.timeline,
          makeEvent('contamination_report', reviewedBy, 'customer_care', 'Contamination Report approved', `${reviewed.reportNumber} cleared. Regulatory gate passed.${reviewNotes ? ' Notes: ' + reviewNotes : ''}`),
        ],
      };
    });
    setView('return_detail');
  }

  function handleRejectContamination(caseId: string, reviewedBy: string, reviewNotes: string) {
    patchCase(caseId, (c) => {
      if (!c.contaminationReport) return c;
      const now = new Date().toISOString();
      const reviewed: ContaminationReport = {
        ...c.contaminationReport,
        status: 'rejected',
        reviewedBy,
        reviewedAt: now,
        reviewNotes,
      };
      return {
        ...c,
        updatedAt: now,
        stage: 'contamination_report',
        contaminationReport: reviewed,
        timeline: [
          ...c.timeline,
          makeEvent('contamination_report', reviewedBy, 'customer_care', 'Contamination Report rejected', `${reviewed.reportNumber} returned to customer. Reason: ${reviewNotes}`),
        ],
      };
    });
    setView('return_detail');
  }

  function handleSubmitCourier(caseId: string, assignment: CourierAssignment) {
    patchCase(caseId, (c) => ({
      ...c,
      updatedAt: new Date().toISOString(),
      stage: 'pickup',
      courierAssignment: assignment,
      timeline: [
        ...c.timeline,
        makeEvent('freight_booking', assignment.assignedBy || 'Customer Care', 'customer_care', `${assignment.provider} freight booked for Large Pack`, `Tracking ${assignment.trackingNumber}. Pickup scheduled.`),
      ],
    }));
  }

  // Generic forward transitions for stages that just need a confirmation click
  function handleAdvanceStage(caseId: string) {
    patchCase(caseId, (c) => {
      const now = new Date().toISOString();
      switch (c.stage) {
        case 'customer_care_review':
          return {
            ...c,
            updatedAt: now,
            stage: 'freight_booking',
            erpRecord: c.erpRecord ? { ...c.erpRecord, status: 'synced', syncedAt: c.erpRecord.syncedAt || now } : c.erpRecord,
            timeline: [...c.timeline, makeEvent('customer_care_review', c.assignedCustomerCare || 'Customer Care', 'customer_care', 'Warranty validated & approved', 'Cleared for Large Pack freight booking.')],
          };
        case 'pickup':
          return {
            ...c,
            updatedAt: now,
            stage: 'in_transit',
            timeline: [...c.timeline, makeEvent('in_transit', c.courierAssignment?.provider ?? 'Carrier', 'courier', `In transit to ${c.factorySite.replace('_', ' ')} factory`, 'Crate collected and moving.')],
          };
        case 'in_transit':
          return {
            ...c,
            updatedAt: now,
            stage: 'factory_delivery',
            timeline: [...c.timeline, makeEvent('factory_delivery', `Goods-In, ${c.factorySite.replace('_', ' ')}`, 'factory', 'Delivered to factory', 'Crate received. Contamination cert checked against RMA.')],
          };
        case 'factory_delivery':
          return {
            ...c,
            updatedAt: now,
            stage: 'inspection',
            timeline: [...c.timeline, makeEvent('inspection', `Repair Centre, ${c.factorySite.replace('_', ' ')}`, 'factory', 'Inspection started', 'Fault diagnosis underway.')],
          };
        case 'inspection':
          return {
            ...c,
            updatedAt: now,
            stage: 'completed',
            erpRecord: c.erpRecord ? { ...c.erpRecord, creditMemoNumber: c.erpRecord.creditMemoNumber || `CM-2026-${Math.floor(Math.random() * 9000 + 1000)}` } : c.erpRecord,
            timeline: [...c.timeline, makeEvent('completed', `Repair Centre, ${c.factorySite.replace('_', ' ')}`, 'factory', 'Case closed — repair complete', 'Instrument repaired and returned. ERP updated.')],
          };
        default:
          return c;
      }
    });
  }

  function openCase(id: string) {
    setSelectedId(id);
    setView('return_detail');
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <button onClick={() => setView('dashboard')} className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold">
                AG
              </div>
              <div className="text-left hidden sm:block">
                <div className="font-bold text-gray-900 leading-tight text-sm">Aurigen Service</div>
                <div className="text-xs text-gray-500">Large Pack Returns Workflow</div>
              </div>
            </button>

            <nav className="flex items-center gap-1">
              {NAV.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setView(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    view === tab.id || (tab.id === 'returns_list' && view === 'return_detail')
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
              <button
                onClick={() => setView('new_return')}
                className="ml-2 flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                <span>+</span>
                <span className="hidden sm:inline">New Return</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {view === 'dashboard' && (
          <Dashboard cases={cases} onSelectCase={openCase} onNewReturn={() => setView('new_return')} />
        )}

        {view === 'returns_list' && (
          <ReturnsList cases={cases} onSelectCase={openCase} onNewReturn={() => setView('new_return')} />
        )}

        {view === 'return_detail' && selectedCase && (
          <ReturnDetail
            returnCase={selectedCase}
            onBack={() => setView('returns_list')}
            onOpenContamination={() => setView('contamination_report')}
            onOpenReview={() => setView('contamination_review')}
            onOpenCourier={() => setView('courier_assignment')}
            onAdvanceStage={handleAdvanceStage}
          />
        )}

        {view === 'new_return' && (
          <NewReturnForm onSubmit={handleNewReturn} onCancel={() => setView('dashboard')} />
        )}

        {view === 'contamination_review' && selectedCase && selectedCase.contaminationReport && (
          <ContaminationReviewForm
            returnCase={selectedCase}
            onApprove={handleApproveContamination}
            onReject={handleRejectContamination}
            onCancel={() => setView('return_detail')}
          />
        )}

        {view === 'contamination_report' && selectedCase && (
          <ContaminationReportForm
            returnCase={selectedCase}
            onSubmit={handleSubmitContamination}
            onCancel={() => setView('return_detail')}
          />
        )}

        {view === 'courier_assignment' && selectedCase && (
          <CourierAssignmentForm
            returnCase={selectedCase}
            onSubmit={handleSubmitCourier}
            onCancel={() => setView('return_detail')}
          />
        )}
      </main>

      <footer className="border-t border-gray-200 mt-12 py-4 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
          <span>Aurigen Large Pack Returns · Return Trigger → Pickup → Delivery → Factory</span>
          <span>🧪 Contamination Report is a mandated regulatory gate on every return</span>
          <button onClick={handleResetData} className="text-gray-400 hover:text-red-600 underline transition-colors" title="Clear saved data and restore demo cases">
            ↺ Reset demo data
          </button>
        </div>
      </footer>
    </div>
  );
}
