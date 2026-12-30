import { initPaymentSheet, initStripe, presentPaymentSheet } from '@stripe/stripe-react-native';
import { api } from './api';
import { translate } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

export type PaymentResult = { status: 'succeeded' | 'canceled' | 'failed'; message?: string };

let initializedKey: string | null = null;

/** Оплата карткою через Stripe PaymentSheet (той самий PaymentIntent, що й на сайті). */
export async function payOrder(orderId: number, orderToken: string, customer?: { name?: string; email?: string | null; phone?: string }): Promise<PaymentResult> {
  const intent = await api<{ clientSecret: string; publishableKey: string | null }>(`/orders/${orderId}/payment`, {
    method: 'POST',
    body: { token: orderToken },
  });
  if (!intent.publishableKey) return { status: 'failed', message: translate(shopMessages, 'paymentUnavailable') };
  if (initializedKey !== intent.publishableKey) {
    await initStripe({ publishableKey: intent.publishableKey, urlScheme: 'partsline', merchantIdentifier: 'merchant.net.partsline' });
    initializedKey = intent.publishableKey;
  }
  const init = await initPaymentSheet({
    merchantDisplayName: 'PARTSLINE',
    paymentIntentClientSecret: intent.clientSecret,
    returnURL: 'partsline://stripe-redirect',
    allowsDelayedPaymentMethods: false,
    defaultBillingDetails: { name: customer?.name, email: customer?.email ?? undefined, phone: customer?.phone },
    appearance: { colors: { primary: '#FF6B00' }, shapes: { borderRadius: 10 } },
  });
  if (init.error) return { status: 'failed', message: init.error.message };
  const res = await presentPaymentSheet();
  if (res.error) {
    return res.error.code === 'Canceled' ? { status: 'canceled' } : { status: 'failed', message: res.error.message || translate(shopMessages, 'paymentFailed') };
  }
  return { status: 'succeeded' };
}
