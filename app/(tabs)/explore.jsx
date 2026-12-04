import { useState, useMemo, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Image,
  StyleSheet, Modal, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import * as Haptics from 'expo-haptics';
import { toggleFav } from '../../store/slices/favoritesSlice';
import { DESTINATIONS, EXPERIENCES } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';

const CATEGORIES = ['All', 'India', 'International', 'Beach', 'Mountains', 'Heritage', 'Wellness'];

export default function ExploreScreen() {
  const params = useLocalSearchParams();
  const dispatch = useDispatch();
  const { ids: favIds } = useSelector((s) => s.favorites);

  const [activeTab, setActiveTab] = useState(params.tab === 'experiences' ? 'experiences' : 'destinations');
  const [search, setSearch] = useState(params.q || '');
  const [category, setCategory] = useState(params.cat || 'All');
  const [selectedExp, setSelectedExp] = useState(null);

  useEffect(() => {
    if (params.q !== undefined) setSearch(params.q);
    if (params.tab === 'experiences') setActiveTab('experiences');
    if (params.cat) {
      setActiveTab('destinations');
      setCategory(params.cat);
    }
  }, [params.q, params.tab, params.cat]);

  const filteredDest = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q);
      const matchCat =
        category === 'All' ||
        (category === 'India' && d.isIndia) ||
        (category === 'International' && !d.isIndia) ||
        d.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category]);

  const filteredExp = useMemo(() => {
    const q = search.toLowerCase();
    return EXPERIENCES.filter(
      (e) => !q || e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
    );
  }, [search]);

  const handleHeart = (id) => {
    dispatch(toggleFav(id));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  return (
    <View style={styles.root}>
      {/* ROYAL BLUE HEADER */}
      <LinearGradient colors={['#0B1F3A', '#003580', '#0052CC']} style={styles.headerGrad}>
        <SafeAreaView edges={['top']}>
          <Text style={styles.title}>Explore Packages & Guides</Text>

          <View style={styles.segment}>
            <TouchableOpacity
              style={[styles.segBtn, activeTab === 'destinations' && styles.segBtnActive]}
              onPress={() => setActiveTab('destinations')}
            >
              <Text style={[styles.segText, activeTab === 'destinations' && styles.segTextActive]}>
                Holidays ({DESTINATIONS.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, activeTab === 'experiences' && styles.segBtnActive]}
              onPress={() => setActiveTab('experiences')}
            >
              <Text style={[styles.segText, activeTab === 'experiences' && styles.segTextActive]}>
                Travel Guides ({EXPERIENCES.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={COLORS.primary} />
            <TextInput
              style={styles.searchInput}
              placeholder={activeTab === 'destinations' ? 'Search Ladakh, Bali, Maldives...' : 'Search guides, stories...'}
              placeholderTextColor={COLORS.text4}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.text3} />
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      {activeTab === 'destinations' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsScroll} contentContainerStyle={styles.pillsContent}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.pill, category === cat && styles.pillActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {filteredDest.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>🗺️</Text>
                <Text style={styles.emptyTitle}>No packages found</Text>
                <Text style={styles.emptySub}>Try another search or category filter</Text>
              </View>
            ) : (
              filteredDest.map((item) => {
                const isFav = favIds.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.destCard}
                    activeOpacity={0.92}
                    onPress={() => router.push(`/destination/${item.id}`)}
                  >
                    <View style={styles.destImgWrap}>
                      <Image source={{ uri: item.img }} style={styles.destImg} />
                      <TouchableOpacity style={styles.heartBtn} onPress={() => handleHeart(item.id)}>
                        <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={18} color={isFav ? COLORS.accent : '#FFF'} />
                      </TouchableOpacity>
                      <View style={styles.tagBadge}>
                        <Text style={styles.tagBadgeText}>{item.tag}</Text>
                      </View>
                      <View style={styles.safetyBadge}>
                        <Ionicons name="shield-checkmark" size={12} color={COLORS.green} />
                        <Text style={styles.safetyText}>{item.safetyScore} Safe</Text>
                      </View>
                    </View>
                    <View style={styles.destBody}>
                      <View style={styles.destTopRow}>
                        <Text style={styles.destName} numberOfLines={1}>{item.name}</Text>
                        <View style={styles.ratingBox}>
                          <Text style={styles.ratingTxt}>★ {item.rating}</Text>
                        </View>
                      </View>
                      <Text style={styles.destRegion}>{item.region} · {item.duration}</Text>
                      <Text style={styles.destDesc} numberOfLines={2}>{item.description}</Text>

                      <View style={styles.perkRow}>
                        <Text style={styles.perkChip}>✓ Free Cancellation</Text>
                        <Text style={styles.perkChip}>✓ Verified Stays</Text>
                      </View>

                      <View style={styles.destFooter}>
                        <View>
                          <Text style={styles.oldPrice}>₹{Math.round(item.priceINR * 1.2).toLocaleString('en-IN')}</Text>
                          <Text style={styles.priceVal}>
                            ₹{item.priceINR.toLocaleString('en-IN')}{' '}
                            <Text style={styles.perLbl}>/ person</Text>
                          </Text>
                        </View>
                        <View style={styles.exploreCta}>
                          <Text style={styles.exploreCtaText}>View Deal</Text>
                          <Ionicons name="arrow-forward" size={14} color="#FFF" />
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.list, { paddingTop: 14 }]}>
          {filteredExp.map((exp) => (
            <TouchableOpacity
              key={exp.id}
              style={styles.expCard}
              activeOpacity={0.92}
              onPress={() => setSelectedExp(exp)}
            >
              <Image source={{ uri: exp.img }} style={styles.expImg} />
              <View style={styles.expBody}>
                <View style={styles.expMeta}>
                  <Text style={styles.expCat}>{exp.category}</Text>
                  <Text style={styles.expDate}>{exp.date} · {exp.readTime}</Text>
                </View>
                <Text style={styles.expTitle}>{exp.title}</Text>
                <Text style={styles.expDesc} numberOfLines={2}>{exp.desc}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* EXPERIENCE ARTICLE MODAL */}
      <Modal visible={!!selectedExp} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedExp(null)}>
        {selectedExp && (
          <SafeAreaView style={styles.modalSafe}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalCat}>{selectedExp.category}</Text>
              <TouchableOpacity onPress={() => setSelectedExp(null)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={COLORS.text1} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Image source={{ uri: selectedExp.img }} style={styles.modalImg} />
              <Text style={styles.modalTitle}>{selectedExp.title}</Text>
              <Text style={styles.modalDate}>{selectedExp.date} · {selectedExp.readTime}</Text>
              <Text style={styles.modalBody}>{selectedExp.desc}</Text>
              <Text style={styles.modalBody}>
                Whether you are travelling solo or with companions, planning ahead with local safety insights, curated boutique stays, and flexible day-by-day itineraries transforms a good trip into an unforgettable story.
              </Text>
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  headerGrad: {
    paddingHorizontal: 18, paddingBottom: 16,
    borderBottomLeftRadius: 22, borderBottomRightRadius: 22,
  },
  title: { fontSize: 21, fontWeight: '800', color: '#FFFFFF', marginTop: 8, marginBottom: 12 },
  segment: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, padding: 4,
    marginBottom: 12,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF', ...SHADOW.sm },
  segText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  segTextActive: { color: COLORS.primaryDark, fontWeight: '800' },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    ...SHADOW.md,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: COLORS.text1 },
  pillsScroll: { maxHeight: 50, marginTop: 10, marginBottom: 4 },
  pillsContent: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.text2 },
  pillTextActive: { color: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 28, gap: 14 },
  destCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
  },
  destImgWrap: { height: 185, position: 'relative' },
  destImg: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center',
  },
  tagBadge: {
    position: 'absolute', top: 12, left: 12, backgroundColor: COLORS.accent,
    paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7,
  },
  tagBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  safetyBadge: {
    position: 'absolute', bottom: 10, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  safetyText: { fontSize: 11, fontWeight: '700', color: COLORS.text1 },
  destBody: { padding: 15 },
  destTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  destName: { flex: 1, fontSize: 16, fontWeight: '800', color: COLORS.text1 },
  ratingBox: {
    backgroundColor: COLORS.green, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6,
  },
  ratingTxt: { fontSize: 11, fontWeight: '800', color: '#FFF' },
  destRegion: { fontSize: 12, color: COLORS.text3, marginTop: 3 },
  destDesc: { fontSize: 12, color: COLORS.text2, marginTop: 6, lineHeight: 18 },
  perkRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  perkChip: {
    fontSize: 10, fontWeight: '700', color: COLORS.green,
    backgroundColor: COLORS.greenLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
  },
  destFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  oldPrice: { fontSize: 11, color: COLORS.text4, textDecorationLine: 'line-through' },
  priceVal: { fontSize: 18, fontWeight: '900', color: COLORS.text1 },
  perLbl: { fontSize: 11, fontWeight: '500', color: COLORS.text3 },
  exploreCta: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primary,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 11,
  },
  exploreCtaText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  expCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  expImg: { width: '100%', height: 160 },
  expBody: { padding: 14 },
  expMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expCat: { fontSize: 10, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  expDate: { fontSize: 11, color: COLORS.text3 },
  expTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text1, marginTop: 5 },
  expDesc: { fontSize: 12, color: COLORS.text2, marginTop: 5, lineHeight: 18 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text1 },
  emptySub: { fontSize: 13, color: COLORS.text3, marginTop: 4 },
  modalSafe: { flex: 1, backgroundColor: COLORS.bg },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  modalCat: { fontSize: 12, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  closeBtn: { padding: 4 },
  modalScroll: { padding: 20 },
  modalImg: { width: '100%', height: 220, borderRadius: 16, marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text1 },
  modalDate: { fontSize: 12, color: COLORS.text3, marginTop: 6, marginBottom: 14 },
  modalBody: { fontSize: 15, color: COLORS.text2, lineHeight: 24, marginBottom: 14 },
});
