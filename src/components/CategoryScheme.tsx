import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Line } from 'react-native-svg';
import { imageSource } from '@/lib/config';
import { colors } from '@/lib/theme';
import type { Scheme, SchemeMarker } from '@/lib/types';
import { useT } from '@/i18n';
import { productMessages } from '@/i18n/messages/product';
import { CopyButton } from './product-bits';

const SIDE_LABEL = { L: 'schemeSideLeft', R: 'schemeSideRight' } as const;
const markerKey = (schemeId: number, m: SchemeMarker, i: number) => `${schemeId}-${m.number}-${i}`;

function SchemeFigure({
  scheme,
  selectedKey,
  onSelect,
  onClear,
}: {
  scheme: Scheme;
  selectedKey: string | null;
  onSelect: (key: string, codeNorms: string[]) => void;
  onClear: (key: string) => void;
}) {
  const t = useT(productMessages);
  const { width } = useWindowDimensions();
  const [ratio, setRatio] = useState<number | null>(null);
  // Сцена 2:1 (як на сайті), картинка вписана в неї.
  const stageH = width / 2;
  const fitted = ratio
    ? ratio > 2
      ? { w: width, h: width / ratio }
      : { w: stageH * ratio, h: stageH }
    : { w: width, h: stageH };
  const entries = scheme.markers.map((marker, i) => ({ marker, key: markerKey(scheme.id, marker, i) }));
  const selected = entries.find((e) => e.key === selectedKey);
  const chips = [...entries]
    .sort((a, b) => a.marker.number - b.marker.number)
    .filter((e, i, list) => i === 0 || list[i - 1].marker.number !== e.marker.number);
  const toggle = (key: string, m: SchemeMarker) =>
    selected?.marker.number === m.number ? onClear(selected.key) : onSelect(key, m.codeNorms.filter(Boolean));

  return (
    <View style={styles.figure}>
      <View style={{ height: stageH, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: fitted.w, height: fitted.h }}>
          <Image
            source={imageSource(scheme.imageUrl, width)}
            style={StyleSheet.absoluteFill}
            contentFit="fill"
            onLoad={(e) => e.source.width && e.source.height && setRatio(e.source.width / e.source.height)}
          />
          <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
            {entries.map(({ marker, key }) => (
              <Line
                key={key}
                x1={marker.labelX}
                y1={marker.labelY}
                x2={marker.pointX}
                y2={marker.pointY}
                stroke={key === selectedKey ? colors.yellow : colors.neutral800}
                strokeWidth={key === selectedKey ? 0.6 : 0.3}
              />
            ))}
          </Svg>
          {entries.map(({ marker, key }) => {
            const active = key === selectedKey;
            return (
              <Pressable
                key={key}
                hitSlop={8}
                onPress={() => toggle(key, marker)}
                style={[
                  styles.label,
                  { left: `${marker.labelX}%`, top: `${marker.labelY}%` },
                  active ? styles.labelActive : null,
                ]}>
                <Text style={styles.labelText}>{marker.number}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {chips.length > 0 ? (
        <View style={styles.caption}>
          <Text style={{ fontSize: 12, color: colors.gray500 }}>{t('schemeTapHint')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {chips.map(({ marker, key }) => {
              const active = selected?.marker.number === marker.number;
              return (
                <Pressable key={key} onPress={() => toggle(key, marker)} style={[styles.chip, active && styles.labelActive]}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.neutral950 }}>{marker.number}</Text>
                </Pressable>
              );
            })}
          </View>
          {selected && selected.marker.crossCodes.length > 0 ? (
            <View style={styles.codes}>
              {selected.marker.side ? (
                <Text style={{ fontWeight: '500', color: colors.gray900 }}>{t(SIDE_LABEL[selected.marker.side])}</Text>
              ) : null}
              <Text style={{ fontSize: 12, color: colors.gray500, marginBottom: 4 }}>{t('schemeMarker', { number: selected.marker.number })}</Text>
              {selected.marker.crossCodes.map((code, i) => (
                <View key={`${code}-${i}`} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontWeight: '500', color: colors.gray900, flexShrink: 1 }}>{code}</Text>
                  <CopyButton value={code} />
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/** Схеми вузлів для обраного авто з маркерами-фільтрами (як components/category/CategoryScheme.tsx). */
export function CategoryScheme(props: {
  schemes: Scheme[];
  selectedKey: string | null;
  onSelect: (key: string, codeNorms: string[]) => void;
  onClear: (key: string) => void;
}) {
  const t = useT(productMessages);
  if (!props.schemes.length) return null;
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 16, fontWeight: '600', paddingHorizontal: 16, marginBottom: 12 }}>{t('scheme')}</Text>
      <View style={{ gap: 16 }}>
        {props.schemes.map((s) => (
          <SchemeFigure key={s.id} scheme={s} {...props} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.gray200, backgroundColor: colors.white },
  label: {
    position: 'absolute',
    width: 18,
    height: 18,
    marginLeft: -9,
    marginTop: -9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.neutral800,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelActive: { backgroundColor: colors.yellow, borderColor: colors.yellow },
  labelText: { fontSize: 9, fontWeight: '700', color: colors.neutral950 },
  caption: { borderTopWidth: 1, borderTopColor: colors.gray200, padding: 12, gap: 12 },
  chip: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.neutral800, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  codes: { borderRadius: 8, backgroundColor: 'rgba(255,204,0,0.15)', borderWidth: 1, borderColor: 'rgba(255,204,0,0.5)', padding: 10, gap: 2 },
});
