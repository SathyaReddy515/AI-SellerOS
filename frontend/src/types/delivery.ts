export type DeliveryPartner = 'Amazon FBA' | 'Walmart WFS' | 'FedEx Freight' | 'UPS 3PL';

export type DeliveryComplianceStatus = 'APPROVED' | 'CARRIER_ADJUSTED' | 'ACTION_REQUIRED';

export interface DeliveryReconciliationItem {
  id: string;
  sku: string;
  title: string;
  category: string;
  rawDimensions: string;
  enrichedDimensions: string;
  rawWeight: string;
  enrichedWeight: string; // Dimensional or scaled billing weight
  deliveryPartner: DeliveryPartner;
  status: DeliveryComplianceStatus;
  carrierBarcode: string; // e.g. FNSKU or GTIN-14
  shippingTier: string; // e.g. "Small Standard", "Large Oversize", "Freight Tier 2"
  packagingRequirement: string; // e.g. "Polybag Suffocation Warning", "Team Lift Label"
  discrepancyNote?: string;
  actionRequired?: string;
  isResolved?: boolean;
}

export interface WebhookDispatchLog {
  id: string;
  timestamp: string;
  event: string;
  targetUrl: string;
  status: number;
  payloadSnippet: string;
}

