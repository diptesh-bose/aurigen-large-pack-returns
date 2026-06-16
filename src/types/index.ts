export type WorkflowStage =
  | 'return_trigger'
  | 'contamination_report'
  | 'customer_care_review'
  | 'freight_booking'
  | 'pickup'
  | 'in_transit'
  | 'factory_delivery'
  | 'inspection'
  | 'completed'
  | 'cancelled';

export type Role = 'service_team' | 'customer_care' | 'courier' | 'factory' | 'admin';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export type CourierProvider =
  | 'TransGlobe Freight Courier'
  | 'Velocity Freight Courier'
  | 'RapidHaul Freight Courier'
  | 'Continental Cargo Courier'
  | 'Sterling Freight Courier';

export type PackagingType = 'wooden_crate' | 'pallet_strapped' | 'original_large_pack';

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
}

/**
 * Contamination Report (Certificate of Decontamination).
 * REGULATORY REQUIREMENT — mandated for every Aurigen instrument return.
 * No carrier may be booked and no pickup may occur until this report is
 * completed, signed and approved. A copy must travel affixed to the crate.
 */
export interface ContaminationReport {
  reportNumber: string;
  completedAt: string;
  completedBy: string; // customer's authorized signatory
  signatoryTitle: string;
  instrumentUsage: string; // what samples / materials the instrument processed
  biologicalHazard: boolean;
  chemicalHazard: boolean;
  radioactiveHazard: boolean;
  otherHazard: boolean;
  hazardDescription: string;
  decontaminationMethod: string;
  decontaminationDate: string;
  certifiedFreeOfContamination: boolean; // signed declaration
  reviewedBy: string; // Aurigen service review
  reviewedAt: string;
  reviewNotes: string; // reviewer's notes on decision
  status: 'pending_review' | 'approved' | 'rejected';
  notes: string;
}

/** Large Pack logistics — crated / palletized freight, not parcel. */
export interface LargePackDetails {
  packagingType: PackagingType;
  numberOfPackages: number;
  grossWeightKg: number;
  dimensionsCm: string; // L x W x H per package
  liftgateRequired: boolean;
  forkliftAvailableAtSite: boolean;
  deinstallationBy: 'manufacturer_fse' | 'customer';
  contaminationCertAffixed: boolean; // copy of report attached to crate
}

export interface CourierAssignment {
  provider: CourierProvider;
  trackingNumber: string;
  assignedAt: string;
  assignedBy: string;
  estimatedPickup: string;
  estimatedDelivery: string;
  specialInstructions: string;
  contactName: string;
  contactPhone: string;
}

export interface ErpRecord {
  salesOrderNumber: string;
  materialCode: string;
  plantCode: string;
  storageLocation: string;
  returnOrderNumber: string;
  creditMemoNumber: string;
  syncedAt: string;
  status: 'pending' | 'synced' | 'error';
}

export interface FieldServRecord {
  caseNumber: string;
  workOrderNumber: string;
  assetId: string;
  contractNumber: string;
  syncedAt: string;
  status: 'pending' | 'synced' | 'error';
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  stage: WorkflowStage;
  actor: string;
  role: Role;
  action: string;
  notes: string;
}

export interface ReturnCase {
  id: string;
  caseNumber: string; // RMA number
  createdAt: string;
  updatedAt: string;
  priority: Priority;
  stage: WorkflowStage;

  // Instrument
  productName: string;
  productModel: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyExpiry: string;

  // Customer
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupAddress: Address;

  // Destination factory
  factorySite: string;

  // Return details
  returnReason: string;
  faultDescription: string;
  requestedResolution: 'repair' | 'replace' | 'refund';

  // Assignments
  assignedServiceTeam: string;
  assignedCustomerCare: string;

  // Regulatory gate — always required, never waivable
  contaminationReport: ContaminationReport | null;

  // Large Pack logistics
  largePack: LargePackDetails;
  courierAssignment: CourierAssignment | null;

  // Integration records
  erpRecord: ErpRecord | null;
  fieldServRecord: FieldServRecord | null;

  // Timeline
  timeline: TimelineEvent[];
}

/** The contamination report gate: booked freight / pickup is only legal once approved. */
export function contaminationCleared(c: ReturnCase): boolean {
  return c.contaminationReport !== null && c.contaminationReport.status === 'approved';
}

export type ViewName =
  | 'dashboard'
  | 'returns_list'
  | 'return_detail'
  | 'new_return'
  | 'contamination_report'
  | 'contamination_review'
  | 'courier_assignment';
