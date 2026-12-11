import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Mail, MapPin, Phone } from 'lucide-react-native';
import { api } from '@/lib/api';
import { colors, radius, shadow } from '@/lib/theme';
import { useConfig } from '@/lib/useConfig';
import { Button, Input, Notice } from '@/components/ui';

export default function Contact() {
  const config = useConfig();
  const contact = config.data?.contact;
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function send() {
    setResult(null);
    if (!f.name.trim() || !f.phone.trim() || !f.message.trim()) return setResult({ ok: false, text: 'Champ obligatoire' });
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return setResult({ ok: false, text: "S'il vous plaît, mettez une adresse email valide." });
    setPending(true);
    try {
      const res = await api<{ message: string }>('/feedback', { body: { ...f, email: f.email.trim() || undefined }, auth: false });
      setResult({ ok: true, text: res.message || 'Message envoyé ✔' });
      setF({ name: '', email: '', phone: '', message: '' });
    } catch (e) {
      setResult({ ok: false, text: e instanceof Error ? e.message : 'Erreur réseau' });
    } finally {
      setPending(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.gray50 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: 'Contact' }} />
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
            <Text>Lun – Ven : 8h – 20h</Text>
          </View>
          {contact?.phone ? (
            <Pressable style={styles.row} onPress={() => Linking.openURL(`tel:${contact.phone!.replace(/\s/g, '')}`)}>
              <Phone size={18} color={colors.orange} />
              <Text style={{ fontWeight: '500' }}>Téléphone : <Text style={{ color: colors.blue600 }}>{contact.phone}</Text></Text>
            </Pressable>
          ) : null}
          {contact?.email ? (
            <Pressable style={styles.row} onPress={() => Linking.openURL(`mailto:${contact.email}`)}>
              <Mail size={18} color={colors.orange} />
              <Text style={{ fontWeight: '500', flexShrink: 1 }}>Email : <Text style={{ color: colors.blue600 }}>{contact.email}</Text></Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.card}>
          <Input label="Votre nom*" value={f.name} onChangeText={set('name')} />
          <Input label="Votre adresse (email)" placeholder="Email" value={f.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Contacts (tél.)*" placeholder="+33 X XX XX XX XX" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Input label="Message*" placeholder="Écrivez votre message…" value={f.message} onChangeText={set('message')} multiline numberOfLines={5} style={{ minHeight: 110, textAlignVertical: 'top' }} />
          {result ? <Notice tone={result.ok ? 'success' : 'error'} text={result.text} /> : null}
          <Button title={pending ? 'Envoi…' : 'ENVOYER'} variant="blue" loading={pending} onPress={send} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 16, gap: 12, ...shadow.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
