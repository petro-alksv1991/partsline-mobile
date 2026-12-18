import type { PaymentResult } from './payment';
import { translate } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

// Stripe PaymentSheet доступний лише в нативному додатку (iOS / Android).
export async function payOrder(): Promise<PaymentResult> {
  return { status: 'failed', message: translate(shopMessages, 'paymentAppOnly') };
}
