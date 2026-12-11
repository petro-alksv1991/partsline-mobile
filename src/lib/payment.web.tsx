import type { PaymentResult } from './payment';

// Stripe PaymentSheet доступний лише в нативному додатку (iOS / Android).
export async function payOrder(): Promise<PaymentResult> {
  return { status: 'failed', message: "Le paiement par carte est disponible dans l'application iOS / Android." };
}
