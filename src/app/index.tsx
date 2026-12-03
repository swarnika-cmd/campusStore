import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset } from '@/constants/theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header: brand identity, campus badge, tagline, and location */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.brandName}>CampusStore</Text>
          <View style={styles.campusBadge}>
            <Text style={styles.campusBadgeText}>North Campus</Text>
          </View>
        </View>

        <Text style={styles.tagline}>Ready for your next class</Text>

        <View style={styles.locationRow}>
          <Text style={styles.locationDot}>●</Text>
          <Text style={styles.locationText}>
            Main Quad · Library &amp; Hostel Blocks A–D
          </Text>
        </View>
      </View>

      {/* Scrollable main content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search area (uncontrolled in Assignment 1) */}
        <View style={styles.searchSection}>
          <Text style={styles.searchLabel}>Find campus essentials</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles, desk gear..."
            placeholderTextColor="#64748B"
            returnKeyType="search"
          />
        </View>

        {/* Shop by Category introductory section */}
        <View style={styles.categoryIntroCard}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionBody}>
            Browse everyday college supplies curated for lecture halls, study
            sessions, and dorm life. From spiral notebooks and insulated bottles
            to late-night study snacks and room organizers, everything is
            grouped for quick campus browsing.
          </Text>
          <Text style={styles.sectionNote}>
            Category cards and interactive browsing arrive in the next
            milestone.
          </Text>
        </View>

        {/* Campus quick guide to verify scrolling on smaller phones */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Campus Browsing Guide</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Study &amp; Class</Text>
            <Text style={styles.infoValue}>
              Notebooks, pens, calculators, desk lamps
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dorm &amp; Hydration</Text>
            <Text style={styles.infoValue}>
              Steel flasks, extension cords, storage bins
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Quick Fuel</Text>
            <Text style={styles.infoValue}>
              Trail mix, instant noodles, cold brew cans
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F6FA',
  },
  header: {
    backgroundColor: '#13294B',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  campusBadge: {
    backgroundColor: '#24477A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  campusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DBEAFE',
  },
  tagline: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '500',
    color: '#E2E8F0',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  locationDot: {
    fontSize: 10,
    color: '#34D399',
  },
  locationText: {
    fontSize: 13,
    color: '#CBD5E1',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: BottomTabInset + 24,
    gap: 16,
  },
  searchSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  searchInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  categoryIntroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  sectionBody: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
  },
  sectionNote: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  infoRow: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13294B',
  },
  infoValue: {
    fontSize: 13,
    color: '#475569',
  },
});