import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { CircleCheck, CreditCard, MapPin } from 'lucide-react-native';
import { api, ApiError } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { payOrder } from '@/lib/payment';
import { colors, radius } from '@/lib/theme';
import { useConfig } from '@/lib/useConfig';
import type { Address } from '@/lib/types';
import { useAuth } from '@/store/auth';
import { cartTotal, useCart } from '@/store/cart';
import { Stepper } from '@/components/Stepper';
import { Totals } from '@/components/Totals';
import { Button, Input, Notice } from '@/components/ui';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

const STEPS = ['stepCart', 'stepDelivery', 'stepCustomer', 'stepPayment'] as const;
type Delivery = 'HOME' | 'PICKUP';
type Customer = { firstName: string; lastName: string; phone: string; email: string; country: string; city: string; street: string; house: string; zip: string };
const EMPTY: Customer = { firstName: '', lastName: '', phone: '', email: '', country: '', city: '', street: '', house: '', zip: '' };
type CreatedOrder = { id: number; accessToken: string; totals: { subtotal: number; delivery: number; total: number } };

/** Кроки 2–4 оформлення замовлення (як app/cart/page.tsx). */
export default function Checkout() {
  const qc = useQueryClient();
  const t = useT(shopMessages);
  const { items, clear } = useCart();
  const token = useAuth((s) => s.token);
  const config = useConfig();
  const [step, setStep] = useState(2);
  const [delivery, setDelivery] = useState<Delivery>('HOME');
  const [c, setC] = useState<Customer>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const [paid, setPaid] = useState(false);
  const deliveryPrice = config.data?.deliveryPrice ?? 0;
  const net = cartTotal(items);

  // Автозаповнення з акаунта (як /api/checkout/prefill).
  useEffect(() => {
    if (!token) return;
    api<{ user: { email: string; phone: string | null; firstName: string | null; lastName: string | null }; address: Address | null }>('/account/me')
      .then(({ user, address }) =>
        setC((prev) => ({
          firstName: prev.firstName || user.firstName || '',
          lastName: prev.lastName || user.lastName || '',
          phone: prev.phone || user.phone || '',
          email: prev.email || user.email || '',
          country: prev.country || address?.country || '',
          city: prev.city || address?.city || '',
          street: prev.street || address?.street || '',
          house: prev.house || address?.house || '',
          zip: prev.zip || address?.zip || '',
        })),
      )
      .catch(() => {});
  }, [token]);

  const set = (k: keyof Customer) => (v: string) => setC((p) => ({ ...p, [k]: v }));

  async function submitOrder() {
    setError(null);
    if (!c.firstName.trim() || !c.lastName.trim()) return setError(t('enterName'));
    setBusy(true);
    try {
      const created = await api<CreatedOrder>('/orders', {
        body: {
          deliveryType: delivery,
          paymentMethod: 'CARD',
          items: items.map((i) => ({ productId: i.id, qty: i.qty })),
          customer: {
            name: `${c.firstName.trim()} ${c.lastName.trim()}`.trim() || 'Client',
            phone: c.phone.replace(/\s/g, ''),
            email: c.email.trim(),
            ...(delivery === 'HOME' ? { country: c.country, city: c.city, street: c.street, house: c.house, zip: c.zip } : {}),
          },
        },
      });
      setOrder(created);
      setStep(4);
      qc.invalidateQueries({ queryKey: ['orders'] });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('orderCreateFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!order) return;
    setError(null);
    setBusy(true);
    try {
      const res = await payOrder(order.id, order.accessToken, {
        name: `${c.firstName} ${c.lastName}`.trim(),
        email: c.email || null,
        phone: c.phone,
      });
      if (res.status === 'succeeded') {
        setPaid(true);
        clear();
      } else if (res.status === 'failed') {
        setError(res.message || t('paymentFailed'));
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t('paymentFailed'));
    } finally {
      setBusy(false);
    }
  }

  if (paid && order) {
    return (
      <View style={styles.done}>
        <CircleCheck size={64} color={colors.green700} />
        <Text style={{ fontSize: 22, fontWeight: '700' }}>{t('paymentSuccess')}</Text>
        <Text style={{ color: colors.gray600 }}>{t('orderNumber', { id: order.id })}</Text>
        <Button title={t('myOrders')} variant="black" onPress={() => router.replace(token ? '/account/orders' : '/')} style={{ alignSelf: 'stretch' }} />
        <Button title={t('home')} variant="outline" onPress={() => router.replace('/')} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  if (!items.length && !order) {
    return (
      <View style={styles.done}>
        <Text style={{ fontSize: 16, color: colors.gray600 }}>{t('cartEmpty')}</Text>
        <Button title={t('home')} variant="black" onPress={() => router.replace('/')} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.appBg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stepper steps={STEPS.map((k) => t(k))} current={step} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {step === 2 ? (
          <>
            <Text style={styles.h}>{t('stepDelivery')}</Text>
            <Radio
              checked={delivery === 'PICKUP'}
              onPress={() => setDelivery('PICKUP')}
              title={t('pickupOption', { price: formatPrice(0) })}
            />
            {delivery === 'PICKUP' ? (
              <View style={styles.pickup}>
                <MapPin size={18} color={colors.orange} />
                <View>
                  <Text style={{ fontWeight: '600' }}>{t('warehouseAddress')}</Text>
                  <Text style={{ color: colors.gray600 }}>17 bis Rue Gay Lussac, 95500 Gonesse</Text>
                </View>
              </View>
            ) : null}
            <Radio checked={delivery === 'HOME'} onPress={() => setDelivery('HOME')} title={t('homeDeliveryOption', { price: formatPrice(deliveryPrice) })} />
            <Totals net={net} delivery={delivery === 'PICKUP' ? 0 : deliveryPrice} deliveryLabel={delivery === 'PICKUP' ? t('pickupGonesse') : undefined} />
            <View style={styles.actions}>
              <Button title={t('back')} variant="outline" style={{ flex: 1 }} onPress={() => router.back()} />
              <Button title={t('continue')} style={{ flex: 1 }} onPress={() => setStep(3)} />
            </View>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={styles.h}>{t('stepCustomer')}</Text>
            {!token ? (
              <Pressable onPress={() => router.push('/auth/login')}>
                <Text style={{ color: colors.blue600 }}>{t('haveAccount')}</Text>
              </Pressable>
            ) : null}
            <Input label={t('firstName')} value={c.firstName} onChangeText={set('firstName')} autoComplete="given-name" textContentType="givenName" />
            <Input label={t('lastName')} value={c.lastName} onChangeText={set('lastName')} autoComplete="family-name" textContentType="familyName" />
            <Input label={t('phone')} value={c.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="+33612345678" autoComplete="tel" textContentType="telephoneNumber" />
            <Input label={t('email')} value={c.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
            {delivery === 'HOME' ? (
              <>
                <Input label={t('country')} value={c.country} onChangeText={set('country')} placeholder={t('countryPlaceholder')} autoComplete="country" />
                <Input label={t('city')} value={c.city} onChangeText={set('city')} autoComplete="postal-address-locality" />
                <Input label={t('street')} value={c.street} onChangeText={set('street')} autoComplete="street-address" />
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Input label={t('houseNumber')} value={c.house} onChangeText={set('house')} keyboardType="number-pad" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input label={t('zip')} value={c.zip} onChangeText={set('zip')} keyboardType="number-pad" autoComplete="postal-code" />
                  </View>
                </View>
              </>
            ) : null}
            {error ? <Notice text={error} /> : null}
            <View style={styles.actions}>
              <Button title={t('back')} variant="outline" style={{ flex: 1 }} onPress={() => setStep(2)} />
              <Button title={t('confirmOrder')} style={{ flex: 1.5 }} loading={busy} onPress={submitOrder} />
            </View>
          </>
        ) : null}

        {step === 4 && order ? (
          <>
            <View style={styles.created}>
              <CircleCheck size={28} color={colors.green700} />
              <View>
                <Text style={{ fontSize: 18, fontWeight: '700' }}>{t('orderCreated')}</Text>
                <Text style={{ color: colors.gray600 }}>{t('orderNumber', { id: order.id })}</Text>
              </View>
            </View>
            <Totals net={order.totals.subtotal} delivery={order.totals.delivery} deliveryLabel={delivery === 'PICKUP' ? t('pickupGonesse') : undefined} />
            {error ? <Notice text={error} /> : null}
            <Button title={t('pay', { amount: formatPrice(order.totals.total) })} icon={<CreditCard size={18} color={colors.white} />} loading={busy} onPress={pay} size="lg" />
            <Text style={{ fontSize: 12, color: colors.gray500, textAlign: 'center' }}>{t('securedByStripe')}</Text>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Radio({ checked, onPress, title }: { checked: boolean; onPress: () => void; title: string }) {
  return (
    <Pressable onPress={onPress} style={[styles.radio, checked && { borderColor: colors.orange, backgroundColor: colors.orangeTint }]}>
      <View style={[styles.dot, checked && { borderColor: colors.orange }]}>{checked ? <View style={styles.dotInner} /> : null}</View>
      <Text style={{ flex: 1, fontSize: 15, color: colors.gray900 }}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  h: { fontSize: 20, fontWeight: '600' },
  radio: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.xl, padding: 14, backgroundColor: colors.white },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.gray300, alignItems: 'center', justifyContent: 'center' },
  dotInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.orange },
  pickup: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.gray200 },
  actions: { flexDirection: 'row', gap: 12 },
  created: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.green50, borderRadius: radius.xl, padding: 16 },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, backgroundColor: colors.white },
});
