import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, CheckCircle2, Circle, CircleCheck, Clock, XCircle } from 'lucide-react-native';
import { api, ApiError } from '@/lib/api';
import { useMarkAppointmentNotificationsSeen } from '@/lib/appointment-notifications';
import { imageSource } from '@/lib/config';
import { colors, radius, shadow } from '@/lib/theme';
import type { Appointment, AvailabilityDay, ServiceType } from '@/lib/types';
import { useAuth } from '@/store/auth';
import { Button, ErrorView, Input, Loading, Notice } from '@/components/ui';
import { translate, useT, type Translator } from '@/i18n';
import { commonMessages } from '@/i18n/messages/common';
import { garageMessages } from '@/i18n/messages/garage';
import { dayShort, monthShort } from '@/lib/format';

const STEPS = ['stepServices', 'stepDateTime', 'stepInfo', 'stepConfirmation'] as const;
const PENDING_KEY = 'partsline-pending-appointment-id';
const POLL_MS = 10_000;

type GarageT = Translator<keyof typeof garageMessages.fr>;
type GarageKey = keyof typeof garageMessages.fr;

/** «Dimanche 14 décembre 2026» мовою інтерфейсу. */
const longDate = (d: Date, locale: string) => {
  const s = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** "2026-12-14" → Date у локальному календарі (без зсуву часового поясу). */
const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
/** Дата/час у часовому поясі майстерні (Europe/Paris). */
const parisParts = (iso: string, locale: string) => {
  const fmt = new Intl.DateTimeFormat(locale, { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  const p = Object.fromEntries(fmt.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { date: `${p.day}/${p.month}/${p.year}`, time: `${p.hour}:${p.minute}` };
};

type Info = { appointmentName: string; phone: string; carNumber: string; description: string };

export default function Service() {
  const token = useAuth((s) => s.token);
  const qc = useQueryClient();
  const t = useT(garageMessages);
  useMarkAppointmentNotificationsSeen();
  const services = useQuery({ queryKey: ['services'], queryFn: () => api<{ services: ServiceType[]; max: number }>('/appointments/services') });
  const avail = useQuery({ queryKey: ['availability'], queryFn: () => api<{ days: AvailabilityDay[] }>('/appointments/availability', { query: { days: 60 } }) });
  const mine = useQuery({
    queryKey: ['appointments', 'upcoming'],
    queryFn: () => api<{ appointments: Appointment[]; prefill: { name: string; phone: string } }>('/appointments'),
    enabled: !!token,
  });

  const [step, setStep] = useState(1);
  const [ids, setIds] = useState<number[]>([]);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<{ time: string; startDate: string } | null>(null);
  const [info, setInfo] = useState<Info>({ appointmentName: '', phone: '', carNumber: '', description: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof Info, GarageKey>>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<Appointment | null>(null);
  const [guestDone, setGuestDone] = useState(false);

  const max = services.data?.max ?? 3;
  const list = services.data?.services ?? [];
  const names = list.filter((s) => ids.includes(s.id)).map((s) => s.name);
  const days = avail.data?.days ?? [];
  const day = days.find((d) => d.date === date) ?? null;

  // Як на сайті: календар відкривається на найближчому вільному дні.
  useEffect(() => {
    if (step !== 2 || (date && days.some((d) => d.date === date && d.available))) return;
    const first = days.find((d) => !d.closed && d.available);
    if (first) setDate(first.date);
  }, [step, days, date]);

  // Автозаповнення ім'я/телефон з акаунта.
  useEffect(() => {
    const p = mine.data?.prefill;
    if (!p) return;
    setInfo((i) => ({ ...i, appointmentName: i.appointmentName || p.name, phone: i.phone || p.phone.replace(/^\+33/, '') }));
  }, [mine.data]);

  // Відновлення незавершеного запису (як localStorage на сайті).
  useEffect(() => {
    if (!token) return;
    AsyncStorage.getItem(PENDING_KEY).then((stored) => {
      const id = Number(stored);
      if (!stored || !Number.isInteger(id)) return;
      api<{ appointment: Appointment }>(`/appointments/${id}`)
        .then(({ appointment }) => {
          setCreated(appointment);
          setStep(4);
        })
        .catch(() => AsyncStorage.removeItem(PENDING_KEY));
    });
  }, [token]);

  // Опитування статусу кожні 10 с, поки персонал не підтвердить.
  useEffect(() => {
    if (step !== 4 || !created || created.status !== null || !token) return;
    const t = setInterval(() => {
      api<{ appointment: Appointment }>(`/appointments/${created.id}`)
        .then(({ appointment }) => {
          if (appointment.status) {
            setCreated(appointment);
            qc.invalidateQueries({ queryKey: ['appointments'] });
          }
        })
        .catch(() => {});
    }, POLL_MS);
    return () => clearInterval(t);
  }, [step, created, token, qc]);

  function toggle(id: number) {
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= max ? cur : [...cur, id]));
  }

  async function submit() {
    setError(null);
    const digits = info.phone.replace(/\D/g, '');
    const e: typeof errors = {};
    if (!info.appointmentName.trim()) e.appointmentName = 'errNameRequired';
    if (!digits) e.phone = 'errPhoneRequired';
    else if (digits.length !== 9) e.phone = 'errPhoneFormat';
    if (!info.carNumber.trim()) e.carNumber = 'errPlateRequired';
    setErrors(e);
    if (Object.keys(e).length || !slot) return;
    setBusy(true);
    try {
      const res = await api<{ id: number | null; message: string }>('/appointments', {
        body: { ...info, appointmentName: info.appointmentName.trim(), carNumber: info.carNumber.trim(), phone: `+33${digits}`, serviceTypeIds: ids, startDate: slot.startDate },
      });
      qc.invalidateQueries({ queryKey: ['availability'] });
      if (token && res.id) {
        AsyncStorage.setItem(PENDING_KEY, String(res.id)).catch(() => {});
        const { appointment } = await api<{ appointment: Appointment }>(`/appointments/${res.id}`).catch(() => ({
          appointment: {
            id: res.id!, status: null, source: 'CLIENT' as const, startDate: slot.startDate, endDate: slot.startDate,
            carNumber: info.carNumber, name: info.appointmentName, phone: `+33${digits}`, description: info.description,
            serviceTypeIds: ids, serviceTypeName: names.join(', '),
          },
        }));
        setCreated(appointment);
        qc.invalidateQueries({ queryKey: ['appointments'] });
      } else {
        setGuestDone(true);
      }
      setStep(4);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : translate(commonMessages, 'serverError'));
      if (err instanceof ApiError && /créneau|disponible/i.test(err.message)) avail.refetch();
    } finally {
      setBusy(false);
    }
  }

  function finish() {
    AsyncStorage.removeItem(PENDING_KEY).catch(() => {});
    setCreated(null);
    setGuestDone(false);
    setStep(1);
    setIds([]);
    setDate(null);
    setSlot(null);
    setInfo((i) => ({ appointmentName: mine.data?.prefill.name ?? i.appointmentName, phone: (mine.data?.prefill.phone ?? '').replace(/^\+33/, ''), carNumber: '', description: '' }));
    avail.refetch();
    mine.refetch();
  }

  if (services.isLoading || avail.isLoading) return <Loading />;
  if (services.error || avail.error) {
    return <ErrorView message={((services.error || avail.error) as Error).message} onRetry={() => { services.refetch(); avail.refetch(); }} />;
  }

  const upcoming = (mine.data?.appointments ?? []).filter((a) => a.status !== 'REJECTED' && a.id !== created?.id);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.appBg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={avail.isRefetching} onRefresh={() => { avail.refetch(); mine.refetch(); }} />}
      >
        {upcoming.length && step !== 4 ? <Upcoming list={upcoming} t={t} /> : null}

        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={{ color: colors.gray500, textAlign: 'center' }}>{t('serviceIntro')}</Text>
        </View>

        <StepBar step={step} t={t} />

        {step === 1 ? (
          <Section title={t('step1Title')} subtitle={t.plural('upToServices', max, { n: ids.length })} badge={t('selectedBadge', { n: ids.length, max })}>
            {list.length === 0 ? <Text style={{ color: colors.gray500 }}>{t('noServices')}</Text> : null}
            {list.map((s) => {
              const sel = ids.includes(s.id);
              const disabled = !sel && ids.length >= max;
              return (
                <Pressable key={s.id} onPress={() => toggle(s.id)} disabled={disabled} style={[styles.service, sel && styles.serviceSel, disabled && { opacity: 0.5 }]}>
                  {s.fileUrl ? <Image source={imageSource(s.fileUrl, 40)} style={{ width: 40, height: 40 }} contentFit="contain" /> : null}
                  <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: colors.gray900 }}>{s.name}</Text>
                  {sel ? <CheckCircle2 size={22} color={colors.brandRed} /> : <Circle size={22} color={colors.gray400} />}
                </Pressable>
              );
            })}
          </Section>
        ) : null}

        {step === 2 ? (
          <>
            <Notice tone="info" text={t('selectedServices', { names: names.join(', ') })} />
            <Section title={t('step2Title')}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {days.map((d) => {
                  const dt = parseYmd(d.date);
                  const off = d.closed || !d.available;
                  const sel = d.date === date;
                  return (
                    <Pressable
                      key={d.date}
                      disabled={off}
                      onPress={() => { setDate(d.date); setSlot(null); }}
                      style={[styles.day, sel && styles.daySel, off && { opacity: 0.35 }]}
                    >
                      <Text style={[styles.dayW, sel && { color: colors.white }]}>{dayShort(dt)}</Text>
                      <Text style={[styles.dayN, sel && { color: colors.white }]}>{dt.getDate()}</Text>
                      <Text style={[styles.dayW, sel && { color: colors.white }]}>{monthShort(dt)}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Text style={{ fontWeight: '600', marginTop: 8 }}>{t('selectTime')}</Text>
              {day ? (
                <>
                  <Text style={{ color: colors.gray500 }}>
                    {longDate(parseYmd(day.date), t.locale)}
                  </Text>
                  <View style={styles.slots}>
                    {day.slots.map((s) => {
                      const sel = slot?.startDate === s.startDate;
                      return (
                        <Pressable key={s.time} disabled={!s.available} onPress={() => setSlot(s)} style={[styles.slot, sel && styles.daySel, !s.available && styles.slotOff]}>
                          <Text style={[{ fontWeight: '600', color: colors.gray900 }, sel && { color: colors.white }, !s.available && { color: colors.gray400, textDecorationLine: 'line-through' }]}>{s.time}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : (
                <Text style={{ color: colors.gray500 }}>{t('chooseDateFirst')}</Text>
              )}
            </Section>
          </>
        ) : null}

        {step === 3 ? (
          <Section title={t('step3Title')} subtitle={t('step3Subtitle')}>
            <Input label={t('nameLabel')} value={info.appointmentName} onChangeText={(v) => setInfo({ ...info, appointmentName: v })} error={errors.appointmentName && t(errors.appointmentName)} />
            <Input label={t('contactNumberLabel')} prefix="+33" placeholder="xxxxxxxxx" value={info.phone} onChangeText={(v) => setInfo({ ...info, phone: v.replace(/[^\d\s]/g, '') })} keyboardType="phone-pad" maxLength={12} error={errors.phone && t(errors.phone)} />
            <Input label={t('plateNumberLabel')} placeholder="AA-123-BB" value={info.carNumber} onChangeText={(v) => setInfo({ ...info, carNumber: v.toUpperCase() })} autoCapitalize="characters" error={errors.carNumber && t(errors.carNumber)} />
            <Input label={t('descriptionLabel')} value={info.description} onChangeText={(v) => setInfo({ ...info, description: v })} multiline numberOfLines={3} style={{ minHeight: 80, textAlignVertical: 'top' }} />
            {[errors.appointmentName, errors.phone, errors.carNumber].some(Boolean) ? null : error ? <Notice text={error} /> : null}
          </Section>
        ) : null}

        {step === 4 && created ? <Confirmation a={created} t={t} /> : null}
        {step === 4 && guestDone ? (
          <Section title={t('requestSent')}>
            <View style={[styles.status, { backgroundColor: colors.green50, borderColor: '#bbf7d0' }]}>
              <CircleCheck size={44} color="#16a34a" />
              <Text style={{ textAlign: 'center', color: colors.gray700 }}>
                {t('guestRequestText')}
              </Text>
            </View>
          </Section>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {step === 1 ? <Button title={t('next')} variant="brand" style={{ flex: 1 }} disabled={!ids.length} onPress={() => setStep(2)} /> : null}
          {step === 2 ? (
            <>
              <Button title={t('back')} variant="outline" style={{ flex: 1 }} onPress={() => setStep(1)} />
              <Button title={t('next')} variant="brand" style={{ flex: 1 }} disabled={!slot} onPress={() => setStep(3)} />
            </>
          ) : null}
          {step === 3 ? (
            <>
              <Button title={t('back')} variant="outline" style={{ flex: 1 }} onPress={() => setStep(2)} />
              <Button title={busy ? t('saving') : t('confirm')} variant="brand" style={{ flex: 1.4 }} loading={busy} onPress={submit} />
            </>
          ) : null}
          {step === 4 && (guestDone || (created && created.status !== null)) ? (
            <>
              {guestDone ? <Button title={t('backHome')} variant="outline" style={{ flex: 1 }} onPress={() => { finish(); router.navigate('/'); }} /> : null}
              <Button title={guestDone ? t('newRequest') : t('finish')} variant="brand" style={{ flex: 1 }} onPress={finish} />
            </>
          ) : null}
        </View>
        {!token && step === 1 ? (
          <Pressable onPress={() => router.push('/auth/login')}>
            <Text style={{ textAlign: 'center', color: colors.blue600 }}>{t('loginToTrack')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StepBar({ step, t }: { step: number; t: GarageT }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {STEPS.map((s, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <View key={s} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <View style={[styles.stepDot, (active || done) && { backgroundColor: colors.brandRed, borderColor: colors.brandRed }]}>
              <Text style={{ color: active || done ? colors.white : colors.gray500, fontWeight: '700', fontSize: 12 }}>{n}</Text>
            </View>
            <Text style={{ fontSize: 11, color: active ? colors.gray900 : colors.gray500, fontWeight: active ? '600' : '400', textAlign: 'center' }} numberOfLines={2}>{t(s)}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Section({ title, subtitle, badge, children }: { title: string; subtitle?: string; badge?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: colors.gray900 }}>{title}</Text>
          {subtitle ? <Text style={{ fontSize: 13, color: colors.gray500 }}>{subtitle}</Text> : null}
        </View>
        {badge ? <Text style={styles.badge}>{badge}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const STATUS = {
  pending: { Icon: Clock, color: '#f59e0b', bg: colors.amber50, border: colors.amber200, title: 'statusPendingTitle', message: 'statusPendingMessage' },
  ACCEPTED: { Icon: CheckCircle2, color: '#16a34a', bg: colors.green50, border: '#bbf7d0', title: 'statusAcceptedTitle', message: 'statusAcceptedMessage' },
  REJECTED: { Icon: XCircle, color: colors.red600, bg: colors.red50, border: '#fecaca', title: 'statusRejectedTitle', message: 'statusRejectedMessage' },
} as const;

function Confirmation({ a, t }: { a: Appointment; t: GarageT }) {
  const key = a.status ?? 'pending';
  const c = STATUS[key];
  const p = parisParts(a.startDate, t.locale);
  const rows: [string, string][] = [
    ...(a.serviceTypeName ? [[a.serviceTypeIds.length > 1 ? t('rowServices') : t('rowService'), a.serviceTypeName] as [string, string]] : []),
    [t('rowDate'), p.date],
    [t('rowTime'), p.time],
    [t('rowName'), a.name],
    [t('rowPhone'), a.phone],
    [t('rowPlate'), a.carNumber],
  ];
  return (
    <Section title={t('step4Title')}>
      <View style={[styles.status, { backgroundColor: c.bg, borderColor: c.border }]}>
        <c.Icon size={44} color={c.color} />
        <Text style={{ fontWeight: '600', fontSize: 16 }}>{t(c.title)}</Text>
        <Text style={{ textAlign: 'center', color: colors.gray700 }}>{t(c.message)}</Text>
      </View>
      <View style={styles.recap}>
        <Text style={{ fontWeight: '600', marginBottom: 4 }}>{t('summary')}</Text>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <Text style={{ color: colors.gray600 }}>{k}</Text>
            <Text style={{ fontWeight: '500', flexShrink: 1, textAlign: 'right' }}>{v}</Text>
          </View>
        ))}
      </View>
      {key === 'pending' ? <Text style={{ fontSize: 12, color: colors.gray500, textAlign: 'center' }}>{t('autoUpdate')}</Text> : null}
    </Section>
  );
}

function Upcoming({ list, t }: { list: Appointment[]; t: GarageT }) {
  return (
    <View style={[styles.section, { borderColor: colors.green100, borderWidth: 1 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CalendarCheck size={18} color={colors.green700} />
        <Text style={{ fontWeight: '700' }}>{list.length > 1 ? t('upcomingPlural') : t('upcomingSingle')}</Text>
      </View>
      {list.map((a) => {
        const p = parisParts(a.startDate, t.locale);
        const label = a.source === 'ADMIN' ? t('scheduledByGarage') : a.status === 'ACCEPTED' ? t('confirmed') : t('statusPendingTitle');
        return (
          <View key={a.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Text style={{ flex: 1 }}>{p.date} · {p.time}{a.serviceTypeName ? ` — ${a.serviceTypeName}` : ''}</Text>
            <Text style={{ fontSize: 12, color: a.status === 'ACCEPTED' || a.source === 'ADMIN' ? colors.green700 : colors.amber700 }}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { backgroundColor: colors.white, borderRadius: radius['2xl'], padding: 14, gap: 10, ...shadow.card },
  badge: { backgroundColor: '#FDE8E8', color: colors.brandRed, fontSize: 12, fontWeight: '600', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.sm, overflow: 'hidden' },
  service: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.gray200, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.white },
  serviceSel: { borderColor: colors.brandRed, backgroundColor: '#fff5f5' },
  day: { width: 62, paddingVertical: 10, alignItems: 'center', borderRadius: radius.xl, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white, gap: 2 },
  daySel: { backgroundColor: colors.brandRed, borderColor: colors.brandRed },
  dayW: { fontSize: 12, color: colors.gray500 },
  dayN: { fontSize: 20, fontWeight: '700', color: colors.gray900 },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '22.5%', paddingVertical: 10, alignItems: 'center', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white },
  slotOff: { backgroundColor: colors.gray100 },
  stepDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.gray300, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  status: { alignItems: 'center', gap: 8, borderRadius: radius.xl, borderWidth: 1, padding: 16 },
  recap: { backgroundColor: colors.gray50, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.gray100, padding: 12, gap: 8 },
});
