import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, TextInput,
  StyleSheet, Modal, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { addTrip, deleteTrip } from '../../store/slices/tripsSlice';
import { BOOKINGS } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';
import Toast from '../../components/Toast';

export default function TripsScreen() {
  const dispatch = useDispatch();
  const { items: trips } = useSelector((s) => s.trips);

  const [activeTab, setActiveTab] = useState('trips');
  const [filter, setFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDest, setNewDest] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDates, setNewDates] = useState('');
  const [newBudget, setNewBudget] = useState('');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const filteredTrips = trips.filter((t) => filter === 'All' || t.status === filter);

  const handleCopyRef = async (refCode) => {
    await Clipboard.setStringAsync(refCode);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`📋 Copied Booking Ref: ${refCode}`, 'info');
  };

  const handleCreateTrip = () => {
    if (!newDest.trim()) {
      Alert.alert('Destination required', 'Please enter a destination name.');
      return;
    }
    const trip = {
      _id: `trip-${Date.now()}`,
      dest: newDest.trim(),
      subtitle: newSubtitle.trim() || 'Custom Itinerary',
      statusTag: 'PLANNING',
      status: 'Planning',
      dates: newDates.trim() || 'Flexible Dates',
      days: 7,
      budgetINR: parseInt(newBudget, 10) || 45000,
      progress: 15,
      img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
      desc: 'Custom planned journey on YatraWay.',
      cities: [],
    };
    dispatch(addTrip(trip));
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setShowAddModal(false);
    setNewDest('');
    setNewSubtitle('');
    setNewDates('');
    setNewBudget('');
    showToast('✈️ New trip added to your planner!');
  };

  const handleDeleteTrip = (id, name) => {
    Alert.alert('Remove Trip', `Remove "${name}" from your trips?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          dispatch(deleteTrip(id));
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          showToast('Trip removed', 'info');
        },
      },
    ]);
  };

  return (
    <View style={styles.safe}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      <LinearGradient colors={['#0B1F3A', '#003580', '#0052CC']} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>My Journeys & Tickets</Text>
            {activeTab === 'trips' && (
              <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
                <Ionicons name="add" size={18} color="#FFF" />
                <Text style={styles.addBtnText}>New Trip</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.segment}>
            <TouchableOpacity
              style={[styles.segBtn, activeTab === 'trips' && styles.segBtnActive]}
              onPress={() => setActiveTab('trips')}
            >
              <Text style={[styles.segText, activeTab === 'trips' && styles.segTextActive]}>
                My Trips ({trips.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, activeTab === 'bookings' && styles.segBtnActive]}
              onPress={() => setActiveTab('bookings')}
            >
              <Text style={[styles.segText, activeTab === 'bookings' && styles.segTextActive]}>
                Bookings ({BOOKINGS.length})
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {activeTab === 'trips' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
            {['All', 'Upcoming', 'Planning', 'Wishlist'].map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.pill, filter === f && styles.pillActive]}
                onPress={() => setFilter(f)}
              >
                <Text style={[styles.pillText, filter === f && styles.pillTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {filteredTrips.map((trip) => (
              <View key={trip._id} style={styles.tripCard}>
                <Image source={{ uri: trip.img }} style={styles.tripImg} />
                <View style={styles.tripBody}>
                  <View style={styles.tripTop}>
                    <View style={styles.statusTag}>
                      <Text style={styles.statusTagText}>{trip.statusTag || trip.status}</Text>
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteTrip(trip._id, trip.dest)}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.text3} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.tripTitle}>{trip.dest}</Text>
                  <Text style={styles.tripSub}>{trip.subtitle}</Text>
                  <View style={styles.tripMetaRow}>
                    <Text style={styles.tripMeta}>📅 {trip.dates}</Text>
                    <Text style={styles.tripMeta}>💰 ₹{(trip.budgetINR || 0).toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.progWrap}>
                    <View style={styles.progHeader}>
                      <Text style={styles.progLbl}>Itinerary Progress</Text>
                      <Text style={styles.progPct}>{trip.progress || 0}%</Text>
                    </View>
                    <View style={styles.progBg}>
                      <View style={[styles.progFill, { width: `${trip.progress || 0}%` }]} />
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {BOOKINGS.map((bk) => (
            <View key={bk.id} style={styles.bkCard}>
              <Image source={{ uri: bk.img }} style={styles.bkImg} />
              <View style={styles.bkBody}>
                <View style={styles.bkTop}>
                  <Text style={styles.bkType}>{bk.icon} {bk.type}</Text>
                  <View style={[styles.bkStatus, bk.status === 'Pending' && { backgroundColor: COLORS.amberLight }]}>
                    <Text style={[styles.bkStatusText, bk.status === 'Pending' && { color: COLORS.amber }]}>
                      {bk.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.bkTitle}>{bk.title}</Text>
                <Text style={styles.bkSub}>{bk.subtitle}</Text>
                <Text style={styles.bkMeta}>{bk.dates} · {bk.time}</Text>
                <Text style={styles.bkTerm}>{bk.terminal}</Text>

                <View style={styles.bkFooter}>
                  <Text style={styles.bkPrice}>{bk.price}</Text>
                  <TouchableOpacity style={styles.copyRefBtn} onPress={() => handleCopyRef(bk.ref)}>
                    <Ionicons name="copy-outline" size={14} color={COLORS.primaryDark} />
                    <Text style={styles.copyRefText}>{bk.ref}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ADD TRIP MODAL */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Plan New Trip ✈️</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.text1} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLbl}>Destination *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Kyoto, Japan"
              placeholderTextColor={COLORS.text4}
              value={newDest}
              onChangeText={setNewDest}
            />

            <Text style={styles.inputLbl}>Cities / Route</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Tokyo → Kyoto → Osaka"
              placeholderTextColor={COLORS.text4}
              value={newSubtitle}
              onChangeText={setNewSubtitle}
            />

            <Text style={styles.inputLbl}>Dates</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 10 Nov — 20 Nov 2026"
              placeholderTextColor={COLORS.text4}
              value={newDates}
              onChangeText={setNewDates}
            />

            <Text style={styles.inputLbl}>Estimated Budget (₹)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 85000"
              placeholderTextColor={COLORS.text4}
              keyboardType="numeric"
              value={newBudget}
              onChangeText={setNewBudget}
            />

            <TouchableOpacity style={styles.saveTripBtn} onPress={handleCreateTrip}>
              <Text style={styles.saveTripText}>Create Trip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 18, paddingTop: 6, paddingBottom: 16,
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22, marginBottom: 8,
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 12 },
  title: { fontSize: 21, fontWeight: '800', color: '#FFFFFF' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.accent,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, ...SHADOW.sm,
  },
  addBtnText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  segment: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, padding: 4,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF', ...SHADOW.sm },
  segText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  segTextActive: { color: COLORS.primaryDark, fontWeight: '800' },
  filterScroll: { maxHeight: 42, marginBottom: 10 },
  filterContent: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.bgDark, borderColor: COLORS.bgDark },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.text2 },
  pillTextActive: { color: COLORS.primaryLight, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 30, gap: 16 },
  tripCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
  },
  tripImg: { width: '100%', height: 155 },
  tripBody: { padding: 16 },
  tripTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusTag: { backgroundColor: COLORS.surface, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusTagText: { fontSize: 10, fontWeight: '800', color: COLORS.primaryDark, letterSpacing: 0.8 },
  tripTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text1, marginTop: 8 },
  tripSub: { fontSize: 13, color: COLORS.text3, marginTop: 2 },
  tripMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  tripMeta: { fontSize: 12, color: COLORS.text2, fontWeight: '600' },
  progWrap: { marginTop: 12 },
  progHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  progLbl: { fontSize: 11, color: COLORS.text3 },
  progPct: { fontSize: 11, fontWeight: '800', color: COLORS.primaryDark },
  progBg: { height: 6, backgroundColor: COLORS.surface, borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  bkCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  bkImg: { width: '100%', height: 125 },
  bkBody: { padding: 15 },
  bkTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bkType: { fontSize: 12, fontWeight: '700', color: COLORS.text2 },
  bkStatus: { backgroundColor: COLORS.greenLight, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 8 },
  bkStatusText: { fontSize: 11, fontWeight: '700', color: '#15803D' },
  bkTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text1, marginTop: 6 },
  bkSub: { fontSize: 13, color: COLORS.text2, marginTop: 2 },
  bkMeta: { fontSize: 12, color: COLORS.text3, marginTop: 6 },
  bkTerm: { fontSize: 11, color: COLORS.primaryDark, fontWeight: '700', marginTop: 2 },
  bkFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  bkPrice: { fontSize: 16, fontWeight: '800', color: COLORS.text1 },
  copyRefBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.surface,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border,
  },
  copyRefText: { fontSize: 11, fontWeight: '700', color: COLORS.text1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: COLORS.bgCard, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 24, paddingBottom: 36,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: COLORS.text1 },
  inputLbl: { fontSize: 12, fontWeight: '700', color: COLORS.text2, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, color: COLORS.text1, borderWidth: 1, borderColor: COLORS.border,
  },
  saveTripBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', marginTop: 20, ...SHADOW.md,
  },
  saveTripText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
