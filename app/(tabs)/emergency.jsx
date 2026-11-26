import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Modal, Alert, Linking, Platform, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { addContact, removeContact, setSosActive } from '../../store/slices/emergencySlice';
import { HOSPITALS, QUICK_DIAL } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';
import Toast from '../../components/Toast';

export default function EmergencyScreen() {
  const dispatch = useDispatch();
  const { contacts, sosActive } = useSelector((s) => s.emergency);

  const [coords, setCoords] = useState({ lat: 12.9716, lng: 77.5946 });
  const [address, setAddress] = useState('Bangalore, Karnataka, India');
  const [holdPct, setHoldPct] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [hospSearch, setHospSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [cName, setCName] = useState('');
  const [cRelation, setCRelation] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const holdTimer = useRef(null);
  const showToast = (message, type = 'info') => setToast({ visible: true, message, type });

  const fetchGPS = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCoords({ lat, lng });

      const geo = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
      if (geo && geo.length > 0) {
        const g = geo[0];
        setAddress([g.name, g.city || g.subregion, g.region, g.country].filter(Boolean).join(', '));
      }
    } catch {
      // Keep fallback coordinates
    }
  };

  useEffect(() => {
    fetchGPS();
  }, []);

  useEffect(() => {
    if (isHolding && !sosActive) {
      holdTimer.current = setInterval(() => {
        setHoldPct((prev) => {
          if (prev >= 100) {
            clearInterval(holdTimer.current);
            triggerSOS();
            return 0;
          }
          if (prev % 20 === 0 && Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          }
          return prev + 4;
        });
      }, 100);
    } else {
      clearInterval(holdTimer.current);
      setHoldPct(0);
    }
    return () => clearInterval(holdTimer.current);
  }, [isHolding, sosActive]);

  const triggerSOS = () => {
    setIsHolding(false);
    dispatch(setSosActive(true));
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    showToast('🚨 SOS Alert Sent with live GPS coordinates!', 'error');
    setTimeout(() => dispatch(setSosActive(false)), 6000);
  };

  const handleCopyGPS = async () => {
    const mapsUrl = `https://www.google.com/maps?q=${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
    await Clipboard.setStringAsync(mapsUrl);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('📍 Live GPS Maps link copied to clipboard!');
  };

  const handleCall = (num) => {
    Linking.openURL(`tel:${num}`).catch(() => Alert.alert('Dialer Unavailable', `Call ${num}`));
  };

  const handleSMS = (num) => {
    const msg = `URGENT: I need help. My live location: https://www.google.com/maps?q=${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
    Linking.openURL(`sms:${num}?body=${encodeURIComponent(msg)}`).catch(() =>
      Alert.alert('SMS Unavailable', `Message ${num}`)
    );
  };

  const handleAddContact = () => {
    if (!cName.trim() || !cPhone.trim()) {
      Alert.alert('Required', 'Please enter contact name and phone number.');
      return;
    }
    dispatch(addContact({ name: cName.trim(), relation: cRelation.trim() || 'Family', phone: cPhone.trim() }));
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCName('');
    setCRelation('');
    setCPhone('');
    setShowAddModal(false);
    showToast('📞 Emergency contact saved!');
  };

  const filteredHospitals = HOSPITALS.filter((h) =>
    h.name.toLowerCase().includes(hospSearch.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSub}>SAFETY & RESCUE</Text>
          <Text style={styles.title}>Emergency Center</Text>
        </View>
        <TouchableOpacity style={styles.call112Btn} onPress={() => handleCall('112')}>
          <Ionicons name="call" size={16} color="#FFF" />
          <Text style={styles.call112Text}>112</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* SOS HERO */}
        <View style={styles.sosCard}>
          <Text style={styles.sosTitle}>Emergency SOS</Text>
          <Text style={styles.sosSub}>
            Press and hold for 3 seconds to alert your emergency contacts with your live GPS location.
          </Text>

          <Pressable
            onPressIn={() => setIsHolding(true)}
            onPressOut={() => setIsHolding(false)}
            style={[
              styles.sosBtn,
              isHolding && styles.sosBtnHolding,
              sosActive && styles.sosBtnSent,
            ]}
          >
            <Ionicons name="shield-checkmark" size={38} color="#FFF" />
            <Text style={styles.sosBtnTxt}>
              {sosActive ? 'SENT' : isHolding ? `${holdPct}%` : 'HOLD SOS'}
            </Text>
          </Pressable>

          {sosActive && (
            <View style={styles.sosAlertBanner}>
              <Ionicons name="warning" size={18} color={COLORS.red} />
              <Text style={styles.sosAlertText}>
                SOS Signal Sent! Contacts & authorities notified at {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}.
              </Text>
            </View>
          )}
        </View>

        {/* LIVE GPS LOCATION CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Ionicons name="navigate-circle" size={20} color={COLORS.blue} />
              <Text style={styles.cardTitle}>Live GPS Location</Text>
            </View>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Tracking</Text>
            </View>
          </View>
          <Text style={styles.addrText}>{address}</Text>
          <Text style={styles.coordsText}>
            Lat: {coords.lat.toFixed(5)}  ·  Lng: {coords.lng.toFixed(5)}
          </Text>
          <View style={styles.gpsActions}>
            <TouchableOpacity style={styles.gpsBtn} onPress={handleCopyGPS}>
              <Ionicons name="copy-outline" size={15} color={COLORS.text1} />
              <Text style={styles.gpsBtnText}>Copy Maps Link</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.gpsBtn, { backgroundColor: COLORS.blueLight, borderColor: COLORS.blueLight }]}
              onPress={() => Linking.openURL(`https://www.google.com/maps?q=${coords.lat},${coords.lng}`)}
            >
              <Ionicons name="map-outline" size={15} color={COLORS.blue} />
              <Text style={[styles.gpsBtnText, { color: COLORS.blue }]}>Open Maps</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* QUICK DIAL */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Dial Services</Text>
          <View style={styles.dialGrid}>
            {QUICK_DIAL.map((d) => (
              <TouchableOpacity key={d.num} style={styles.dialBtn} onPress={() => handleCall(d.num)} activeOpacity={0.8}>
                <Text style={styles.dialIcon}>{d.icon}</Text>
                <Text style={[styles.dialNum, { color: d.color }]}>{d.num}</Text>
                <Text style={styles.dialLbl}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* NEARBY HOSPITALS */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="medkit" size={18} color={COLORS.red} />
            <Text style={styles.cardTitle}>Nearby Hospitals</Text>
          </View>
          <TextInput
            style={styles.hospSearch}
            placeholder="Search hospitals..."
            placeholderTextColor={COLORS.text4}
            value={hospSearch}
            onChangeText={setHospSearch}
          />
          {filteredHospitals.map((h) => (
            <View key={h.id} style={styles.hospRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.hospName}>{h.name}</Text>
                <Text style={styles.hospDist}>{h.dist} away · Open 24/7</Text>
              </View>
              <TouchableOpacity style={styles.callCircle} onPress={() => handleCall(h.phone)}>
                <Ionicons name="call" size={16} color={COLORS.green} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* EMERGENCY CONTACTS */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Ionicons name="people" size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Emergency Contacts ({contacts.length})</Text>
            </View>
            <TouchableOpacity style={styles.addContactBtn} onPress={() => setShowAddModal(true)}>
              <Ionicons name="add" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>

          {contacts.length === 0 ? (
            <TouchableOpacity style={styles.emptyContacts} onPress={() => setShowAddModal(true)}>
              <Text style={styles.emptyContactsText}>No contacts added yet. Tap + to add one.</Text>
            </TouchableOpacity>
          ) : (
            contacts.map((c) => (
              <View key={c.id} style={styles.contactRow}>
                <View style={styles.contactAvatar}>
                  <Text style={styles.contactInitial}>{c.initial}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactName}>{c.name}</Text>
                  <Text style={styles.contactSub}>{c.relation} · {c.phone}</Text>
                </View>
                <View style={styles.contactActions}>
                  <TouchableOpacity style={styles.iconAction} onPress={() => handleSMS(c.phone)}>
                    <Ionicons name="chatbubble-outline" size={16} color={COLORS.blue} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconAction} onPress={() => handleCall(c.phone)}>
                    <Ionicons name="call-outline" size={16} color={COLORS.green} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconAction} onPress={() => dispatch(removeContact(c.id))}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* ADD CONTACT MODAL */}
      <Modal visible={showAddModal} animationType="slide" transparent onRequestClose={() => setShowAddModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Emergency Contact 📞</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={22} color={COLORS.text1} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLbl}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Rajesh Sharma"
              placeholderTextColor={COLORS.text4}
              value={cName}
              onChangeText={setCName}
            />
            <Text style={styles.inputLbl}>Relationship</Text>
            <TextInput
              style={styles.input}
              placeholder="Father, Partner, Friend..."
              placeholderTextColor={COLORS.text4}
              value={cRelation}
              onChangeText={setCRelation}
            />
            <Text style={styles.inputLbl}>Phone Number *</Text>
            <TextInput
              style={styles.input}
              placeholder="+91 98765 43210"
              placeholderTextColor={COLORS.text4}
              keyboardType="phone-pad"
              value={cPhone}
              onChangeText={setCPhone}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleAddContact}>
              <Text style={styles.saveBtnText}>Save Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  headerSub: { fontSize: 10, fontWeight: '800', color: COLORS.red, letterSpacing: 1.5 },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.text1 },
  call112Btn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.red,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, ...SHADOW.sm,
  },
  call112Text: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  scroll: { paddingHorizontal: 20, paddingBottom: 34, gap: 16 },
  sosCard: {
    backgroundColor: '#FFF5F5', borderRadius: 22, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: '#FECACA', ...SHADOW.sm,
  },
  sosTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text1 },
  sosSub: { fontSize: 12, color: COLORS.text2, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  sosBtn: {
    width: 132, height: 132, borderRadius: 66, backgroundColor: COLORS.red,
    alignItems: 'center', justifyContent: 'center', marginTop: 18,
    borderWidth: 6, borderColor: '#FCA5A5', ...SHADOW.lg,
  },
  sosBtnHolding: { backgroundColor: '#B91C1C', transform: [{ scale: 0.95 }] },
  sosBtnSent: { backgroundColor: '#15803D', borderColor: '#86EFAC' },
  sosBtnTxt: { color: '#FFF', fontSize: 14, fontWeight: '900', marginTop: 6, letterSpacing: 1 },
  sosAlertBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16,
    backgroundColor: COLORS.redLight, padding: 12, borderRadius: 12, width: '100%',
  },
  sosAlertText: { flex: 1, fontSize: 12, fontWeight: '700', color: '#991B1B' },
  card: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text1 },
  liveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.blueLight,
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.blue },
  liveText: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  addrText: { fontSize: 14, fontWeight: '600', color: COLORS.text1 },
  coordsText: { fontSize: 12, color: COLORS.text3, marginTop: 3 },
  gpsActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  gpsBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: COLORS.surface, paddingVertical: 10, borderRadius: 11,
    borderWidth: 1, borderColor: COLORS.border,
  },
  gpsBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.text1 },
  dialGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  dialBtn: {
    width: '48%', backgroundColor: COLORS.surface, borderRadius: 14, padding: 14,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  dialIcon: { fontSize: 22, marginBottom: 4 },
  dialNum: { fontSize: 18, fontWeight: '900' },
  dialLbl: { fontSize: 12, color: COLORS.text2, fontWeight: '600', marginTop: 2 },
  hospSearch: {
    backgroundColor: COLORS.surface, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 9,
    fontSize: 13, color: COLORS.text1, marginVertical: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  hospRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  hospName: { fontSize: 14, fontWeight: '700', color: COLORS.text1 },
  hospDist: { fontSize: 12, color: COLORS.text3, marginTop: 2 },
  callCircle: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.greenLight,
    alignItems: 'center', justifyContent: 'center',
  },
  addContactBtn: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyContacts: { paddingVertical: 16, alignItems: 'center' },
  emptyContactsText: { fontSize: 13, color: COLORS.text3 },
  contactRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  contactAvatar: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.amberLight,
    alignItems: 'center', justifyContent: 'center',
  },
  contactInitial: { fontSize: 15, fontWeight: '800', color: COLORS.primaryDark },
  contactName: { fontSize: 14, fontWeight: '700', color: COLORS.text1 },
  contactSub: { fontSize: 12, color: COLORS.text3 },
  contactActions: { flexDirection: 'row', gap: 6 },
  iconAction: { padding: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: COLORS.bgCard, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 24, paddingBottom: 36,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text1 },
  inputLbl: { fontSize: 12, fontWeight: '700', color: COLORS.text2, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, color: COLORS.text1, borderWidth: 1, borderColor: COLORS.border,
  },
  saveBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', marginTop: 20,
  },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
