import { StyleSheet, Text, View } from 'react-native';

export function formatSavedAt(savedAt: number, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - savedAt) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export function OfflineBanner({ savedAt }: { savedAt: number }) {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.text}>
        Offline: showing the catalogue saved {formatSavedAt(savedAt)}. Pull down to retry.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  text: {
    fontSize: 13,
    color: '#92400E',
  },
});
