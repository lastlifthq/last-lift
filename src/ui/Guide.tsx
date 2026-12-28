import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BankExercise } from '../library/exercises';
import { LinkButton } from './components';
import { color } from './theme';

/** What an exercise is, which muscles it works and how to do it. */
export function Guide({ exercise }: { exercise: BankExercise }) {
  const tags = [exercise.kind === 'Full body' || exercise.kind === 'Core' ? exercise.kind : exercise.kind === 'Legs' ? 'Leg day' : `${exercise.kind} day`, exercise.equipment];
  return (
    <View style={styles.guide}>
      <Text style={styles.text}>{exercise.about}</Text>
      <View style={styles.tags}>
        {exercise.main.map((m) => <Tag key={m} label={m} tone="main" />)}
        {exercise.helps.map((m) => <Tag key={m} label={m} tone="helps" />)}
      </View>
      <Text style={styles.key}>Filled tags do most of the work. Outlined ones help.</Text>
      <Text style={styles.key}>{tags.join(', ')}</Text>
      <Text accessibilityRole="header" style={styles.heading}>How to do it</Text>
      {exercise.steps.map((step, index) => (
        <View key={step} style={styles.step}>
          <Text style={styles.number}>{index + 1}</Text>
          <Text style={[styles.text, styles.stepText]}>{step}</Text>
        </View>
      ))}
      <View style={styles.watch}>
        <Text style={styles.watchTitle}>Watch for</Text>
        <Text style={styles.text}>{exercise.watchFor}</Text>
      </View>
    </View>
  );
}

/** The guide in a window of its own, for reading without adding anything. */
export function GuideSheet({ exercise, onClose }: { exercise: BankExercise | null; onClose: () => void }) {
  return (
    <Modal visible={exercise !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetList}>
        <View style={styles.sheetTop}>
          <Text accessibilityRole="header" style={styles.sheetName}>{exercise?.name}</Text>
          <LinkButton label="Done" onPress={onClose} />
        </View>
        {exercise && <Guide exercise={exercise} />}
      </ScrollView>
    </Modal>
  );
}

function Tag({ label, tone }: { label: string; tone: 'main' | 'helps' }) {
  return (
    <View style={[styles.tag, tone === 'main' && styles.tagMain]}
      accessible accessibilityLabel={tone === 'main' ? `Mainly works ${label}` : `Also works ${label}`}>
      <Text style={[styles.tagText, tone === 'main' && styles.tagTextMain]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: color.floor },
  sheetList: { padding: 16, paddingBottom: 48, gap: 12 },
  sheetTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sheetName: { flex: 1, fontSize: 22, fontWeight: '800', color: color.ink },
  guide: { gap: 10 },
  text: { fontSize: 17, lineHeight: 24, color: color.ink },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  tag: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1.5, borderColor: color.blue },
  tagMain: { backgroundColor: color.blue },
  tagText: { fontSize: 15, fontWeight: '700', color: color.blue },
  tagTextMain: { color: color.onBlue },
  key: { fontSize: 15, color: color.soft },
  heading: { fontSize: 20, fontWeight: '800', color: color.ink, marginTop: 6 },
  step: { flexDirection: 'row', gap: 10 },
  number: { width: 20, fontSize: 17, lineHeight: 24, fontWeight: '800', color: color.blue },
  stepText: { flex: 1 },
  watch: { backgroundColor: color.floor, borderRadius: 12, padding: 14, gap: 4, marginTop: 4 },
  watchTitle: { fontSize: 16, fontWeight: '800', color: color.ink },
});
