import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Mail, MapPin, Phone } from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors, radius, shadow } from '@/lib/theme';
import { useConfig } from '@/lib/useConfig';
import { Button, Input, Notice } from '@/components/ui';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

export default function Contact() {
  const config = useConfig();
  const t = useT(garageMessages);
  const contact = config.data?.contact;
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function send() {
    setResult(null);
    if (!f.name.trim() || !f.phone.trim() || !f.message.trim()) return setResult({ ok: false, text: t('requiredField') });
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return setResult({ ok: false, text: t('invalidEmail') });
    setPending(true);
    try {
      const res = await api<{ message: string }>('/feedback', { body: { ...f, email: f.email.trim() || undefined }, auth: false });
      setResult({ ok: true, text: res.message || t('messageSent') });
      setF({ name: '', email: '', phone: '', message: '' });
    } catch (e) {
      setResult({ ok: false, text: e instanceof Error ? e.message : t('networkError') });
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.appBg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: t('contactTitle') }} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.row}>
            <MapPin size={18} color={colors.orange} />
            <View>
              <Text style={{ fontWeight: '600' }}>PARTSLINE</Text>
              <Text style={{ color: colors.gray700 }}>17 bis Rue Gay Lussac, 95500 Gonesse</Text>
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#22c55e', marginHorizontal: 5 }} />
            <Text>{t('openingHours')}</Text>
          </View>
          {contact?.phone ? (
            <Pressable style={styles.row} onPress={() => Linking.openURL(`tel:${contact.phone!.replace(/\s/g, '')}`)}>
              <Phone size={18} color={colors.orange} />
              <Text style={{ fontWeight: '500' }}>{t('phoneLabel')}<Text style={{ color: colors.blue600 }}>{contact.phone}</Text></Text>
            </Pressable>
          ) : null}
          {contact?.email ? (
            <Pressable style={styles.row} onPress={() => Linking.openURL(`mailto:${contact.email}`)}>
              <Mail size={18} color={colors.orange} />
              <Text style={{ fontWeight: '500', flexShrink: 1 }}>{t('emailLabel')}<Text style={{ color: colors.blue600 }}>{contact.email}</Text></Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.card}>
          <Input label={t('yourName')} value={f.name} onChangeText={set('name')} />
          <Input label={t('yourEmail')} placeholder={t('emailPlaceholder')} value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Input label={t('yourPhone')} placeholder="+33 X XX XX XX XX" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Input label={t('messageLabel')} placeholder={t('messagePlaceholder')} value={f.message} onChangeText={set('message')} multiline numberOfLines={5} style={{ minHeight: 110, textAlignVertical: 'top' }} />
          {result ? <Notice tone={result.ok ? 'success' : 'error'} text={result.text} /> : null}
          <Button title={pending ? t('sending') : t('send')} variant="blue" loading={pending} onPress={send} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 16, gap: 12, ...shadow.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
