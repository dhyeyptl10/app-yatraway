import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { toggleFav } from '../../store/slices/favoritesSlice';
import { addTrip } from '../../store/slices/tripsSlice';
import { DESTINATIONS } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';
import Toast from '../../components/Toast';

export default function DestinationDetailScreen() {
  const { id } = useLocalSearchParams();
  const dispatch = useDispatch();
  const { ids: favIds } = useSelector((s) => s.favorites);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const dest = DESTINATIONS.find((d) => d.id === id) || DESTINATIONS[0];
  const isFav = favIds.includes(dest.id);

  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const handleHeart = () => {
    dispatch(toggleFav(dest.id));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handleCopyDetails = async () => {
    const summary = `${dest.name} (${dest.region})\nDuration: ${dest.duration}\nBest Season: ${dest.bestSeason}\nSafety: ${dest.safetyScore}\nPrice: ₹${dest.priceINR.toLocaleString('en-IN')}`;
    await Clipboard.setStringAsync(summary);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('📋 Destination details copied to clipboard!', 'info');
  };

  const handleAddTrip = () => {
    dispatch(
      addTrip({
        _id: `trip-${dest.id}-${Date.now()}`,
        dest: dest.name.split('—')[0].trim(),
        subtitle: dest.region,
        statusTag: 'PLANNING',
        status: 'Planning',
        dates: dest.bestSeason,
        days: parseInt(dest.duration, 10) || 6,
        budgetINR: dest.priceINR,
        progress: 10,
        img: dest.img,
        desc: dest.description,
        cities: [],
      })
    );
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`✈️ Added ${dest.name.split('—')[0].trim()} to My Trips!`);
  };

  return (
    <View style={styles.container}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* HERO IMAGE */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: dest.img }} style={styles.heroImg} />
          <SafeAreaView style={styles.topOverlay} edges={['top']}>
            <TouchableOpacity style={styles.roundBtn} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={20} color="#FFF" />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={styles.roundBtn} onPress={handleCopyDetails}>
                <Ionicons name="share-outline" size={20} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.roundBtn} onPress={handleHeart}>
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? COLORS.red : '#FFF'} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>{dest.tag}</Text>
          </View>
        </View>

        {/* BODY */}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{dest.name}</Text>
            <Text style={styles.rating}>★ {dest.rating} ({dest.reviews})</Text>
          </View>
          <Text style={styles.region}>📍 {dest.region}, {dest.country}</Text>

          {/* META PILLS */}
          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>Duration</Text>
              <Text style={styles.metaVal}>{dest.duration}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>Safety Score</Text>
              <Text style={[styles.metaVal, { color: COLORS.green }]}>{dest.safetyScore}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>Best Season</Text>
              <Text style={styles.metaVal}>{dest.bestSeason}</Text>
            </View>
          </View>

          <Text style={styles.secTitle}>Overview</Text>
          <Text style={styles.desc}>{dest.description}</Text>

          <Text style={styles.secTitle}>Curated Highlights</Text>
          <View style={styles.highlightsWrap}>
            {dest.highlights.map((h) => (
              <View key={h} style={styles.highlightRow}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.primary} />
                <Text style={styles.highlightText}>{h}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* BOTTOM BAR */}
      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <View>
          <Text style={styles.priceLbl}>Package Price</Text>
          <Text style={styles.priceVal}>₹{dest.priceINR.toLocaleString('en-IN')}</Text>
        </View>
        <TouchableOpacity style={styles.ctaBtn} onPress={handleAddTrip} activeOpacity={0.88}>
          <Ionicons name="airplane" size={18} color="#FFF" />
          <Text style={styles.ctaText}>Add to My Trips</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  heroWrap: { height: 320, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  topOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 10,
  },
  roundBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.48)',
    alignItems: 'center', justifyContent: 'center',
  },
  tagBadge: {
    position: 'absolute', bottom: 16, left: 20, backgroundColor: 'rgba(26,26,46,0.86)',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10,
  },
  tagText: { color: COLORS.primaryLight, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  body: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  name: { flex: 1, fontSize: 22, fontWeight: '800', color: COLORS.text1 },
  rating: { fontSize: 13, fontWeight: '800', color: COLORS.amber, marginTop: 4 },
  region: { fontSize: 13, color: COLORS.text3, marginTop: 4 },
  metaGrid: { flexDirection: 'row', gap: 10, marginVertical: 18 },
  metaBox: {
    flex: 1, backgroundColor: COLORS.bgCard, borderRadius: 14, padding: 12,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  metaLbl: { fontSize: 10, color: COLORS.text3, fontWeight: '600' },
  metaVal: { fontSize: 12, color: COLORS.text1, fontWeight: '800', marginTop: 3 },
  secTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text1, marginBottom: 8, marginTop: 6 },
  desc: { fontSize: 14, color: COLORS.text2, lineHeight: 22, marginBottom: 16 },
  highlightsWrap: { gap: 10 },
  highlightRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.bgCard,
    padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  highlightText: { fontSize: 13, fontWeight: '600', color: COLORS.text1, flex: 1 },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: COLORS.bgCard, borderTopWidth: 1, borderTopColor: COLORS.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14, ...SHADOW.lg,
  },
  priceLbl: { fontSize: 11, color: COLORS.text3 },
  priceVal: { fontSize: 20, fontWeight: '900', color: COLORS.text1 },
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary,
    paddingHorizontal: 20, paddingVertical: 13, borderRadius: 14, ...SHADOW.md,
  },
  ctaText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
});
