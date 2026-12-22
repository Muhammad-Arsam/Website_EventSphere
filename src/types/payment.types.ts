export type PaymentState = 'SUCCESS' | 'PENDING' | 'NEEDS_REFUND' | 'FAILED' | 'EXPIRED';

export interface CheckoutStatus {
  status: PaymentState;
  orderReference: string;
  totalPaid: number;
  subtotal: number;
}

export interface PaymentSettings {
  configured: boolean;
  apiKey: string | null; // masked by the backend
  hasWebhookSecret: boolean;
  webhookUrl: string;
}

export interface PaymentSettingsRequest {
  apiKey?: string;
  secretKey?: string;
  webhookSecret?: string;
}
