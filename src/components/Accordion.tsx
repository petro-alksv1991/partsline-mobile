import { useState, type ComponentType, type ReactNode } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

export function AccordionItem({
  title,
  icon: Icon,
  defaultOpen,
  onToggle,
  children,
}: {
  title: ReactNode;
  icon?: ComponentType<{ size?: number; color?: string }>;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <View style={styles.item}>
      <Pressable
        style={styles.trigger}
        onPress={() => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          setOpen(!open);
          onToggle?.(!open);
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
          {Icon ? <Icon size={18} color={colors.gray900} /> : null}
          {typeof title === 'string' ? <Text style={styles.title}>{title}</Text> : title}
        </View>
        <ChevronDown size={18} color={colors.gray500} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
      </Pressable>
      {open ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderWidth: 1, borderColor: colors.gray200, borderRadius: radius.xl, overflow: 'hidden' },
  trigger: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  title: { fontSize: 15, fontWeight: '500', color: colors.gray900 },
  content: { borderTopWidth: 1, borderTopColor: colors.gray200 },
});
