import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

type ButtonTone = 'primary' | 'secondary';

export function Screen({ children }: { children: ReactNode }) {
  return <View style={styles.screen}>{children}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export function Button({
  label,
  tone = 'primary',
  onPress,
  icon,
}: {
  label: string;
  tone?: ButtonTone;
  onPress: () => void;
  icon?: ReactNode;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.buttonBase, tone === 'secondary' ? styles.buttonSecondary : styles.buttonPrimary, pressed && styles.pressed]}>
      {icon ? <View style={styles.buttonIcon}>{icon}</View> : null}
      <Text style={[styles.buttonLabel, tone === 'secondary' && styles.buttonLabelSecondary]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'accent' | 'success' }) {
  return (
    <View style={[styles.chip, tone === 'accent' && styles.chipAccent, tone === 'success' && styles.chipSuccess]}>
      <Text style={styles.chipLabel}>{label}</Text>
    </View>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

export function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card>
      <View style={styles.statRow}>
        <View style={styles.statIcon}>{icon}</View>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
    </Card>
  );
}

export const TabBar = {
  tabBar: {
    backgroundColor: '#0b1220',
    borderTopColor: '#1e293b',
    borderTopWidth: 1,
    height: 70,
    paddingTop: 10,
    paddingBottom: 10,
  } as const,
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#08101b',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 16,
  },
  sectionTitleRow: { marginTop: 6, marginBottom: 4 },
  sectionTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  sectionSubtitle: { color: '#94a3b8', marginTop: 4, fontSize: 12 },
  buttonBase: {
    minHeight: 46,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonPrimary: { backgroundColor: '#7dd3fc' },
  buttonSecondary: { backgroundColor: '#111827', borderWidth: 1, borderColor: '#243244' },
  buttonIcon: { marginRight: 2 },
  buttonLabel: { color: '#03111d', fontWeight: '800' },
  buttonLabelSecondary: { color: '#e2e8f0' },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
  chip: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#243244',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipAccent: { backgroundColor: '#0c1f2b', borderColor: '#155e75' },
  chipSuccess: { backgroundColor: '#0c2218', borderColor: '#166534' },
  chipLabel: { color: '#cbd5e1', fontSize: 12, fontWeight: '700' },
  field: { gap: 8, flex: 1 },
  fieldLabel: { color: '#cbd5e1', fontSize: 12, fontWeight: '700' },
  statRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
  },
  statLabel: { color: '#94a3b8', fontSize: 12, fontWeight: '700' },
  statValue: { color: '#f8fafc', fontSize: 28, fontWeight: '800', marginTop: 12 },
});
