import { useState, useMemo, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Image,
  StyleSheet, Modal, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
  const [category, setCategory] = useState('All');
  const [selectedExp, setSelectedExp] = useState(null);

  useEffect(() => {
    if (params.q) setSearch(params.q);
    if (params.tab === 'experiences') setActiveTab('experiences');
  }, [params.q, params.tab]);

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
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <View style={styles.segment}>
          <TouchableOpacity
            style={[styles.segBtn, activeTab === 'destinations' && styles.segBtnActive]}
            onPress={() => setActiveTab('destinations')}
          >
            <Text style={[styles.segText, activeTab === 'destinations' && styles.segTextActive]}>
              Destinations
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, activeTab === 'experiences' && styles.segBtnActive]}
            onPress={() => setActiveTab('experiences')}
          >
            <Text style={[styles.segText, activeTab === 'experiences' && styles.segTextActive]}>
              Experiences
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SEARCH */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={COLORS.text3} />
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

      {activeTab === 'destinations' ? (
        <>
          {/* CATEGORY PILLS */}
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
                <Text style={styles.emptyTitle}>No destinations found</Text>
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
                        <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={18} color={isFav ? COLORS.red : '#FFF'} />
                      </TouchableOpacity>
                      <View style={styles.tagBadge}>
                        <Text style={styles.tagBadgeText}>{item.tag}</Text>
                      </View>
                      <View style={styles.safetyBadge}>
                        <Ionicons name="shield-checkmark" size={12} color="#22C55E" />
                        <Text style={styles.safetyText}>{item.safetyScore}</Text>
                      </View>
                    </View>
                    <View style={styles.destBody}>
                      <View style={styles.destTopRow}>
                        <Text style={styles.destName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.destRating}>★ {item.rating}</Text>
                      </View>
                      <Text style={styles.destRegion}>{item.region} · {item.duration}</Text>
                      <Text style={styles.destDesc} numberOfLines={2}>{item.description}</Text>
                      <View style={styles.destFooter}>
                        <View>
                          <Text style={styles.priceLbl}>Starting from</Text>
                          <Text style={styles.priceVal}>₹{item.priceINR.toLocaleString('en-IN')}</Text>
                        </View>
                        <View style={styles.exploreCta}>
                          <Text style={styles.exploreCtaText}>View Details</Text>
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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.text1, marginBottom: 12 },
  segment: {
    flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: 12, padding: 4,
    borderWidth: 1, borderColor: COLORS.border,
  },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segBtnActive: { backgroundColor: COLORS.bgCard, ...SHADOW.sm },
  segText: { fontSize: 13, fontWeight: '600', color: COLORS.text3 },
  segTextActive: { color: COLORS.text1, fontWeight: '800' },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 12,
    backgroundColor: COLORS.bgCard, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: COLORS.text1 },
  pillsScroll: { maxHeight: 44, marginBottom: 10 },
  pillsContent: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
  pill: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.border,
  },
  pillActive: { backgroundColor: COLORS.bgDark, borderColor: COLORS.bgDark },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.text2 },
  pillTextActive: { color: COLORS.primaryLight, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 30, gap: 16 },
  destCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 20, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.md,
  },
  destImgWrap: { height: 190, position: 'relative' },
  destImg: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute', top: 12, right: 12, width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center',
  },
  tagBadge: {
    position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(26,26,46,0.85)',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  tagBadgeText: { color: COLORS.primaryLight, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  safetyBadge: {
    position: 'absolute', bottom: 10, left: 12, flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.94)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  safetyText: { fontSize: 11, fontWeight: '700', color: COLORS.text1 },
  destBody: { padding: 16 },
  destTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  destName: { flex: 1, fontSize: 17, fontWeight: '800', color: COLORS.text1 },
  destRating: { fontSize: 13, fontWeight: '800', color: COLORS.amber },
  destRegion: { fontSize: 12, color: COLORS.text3, marginTop: 3 },
  destDesc: { fontSize: 13, color: COLORS.text2, marginTop: 8, lineHeight: 19 },
  destFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  priceLbl: { fontSize: 10, color: COLORS.text3 },
  priceVal: { fontSize: 17, fontWeight: '800', color: COLORS.text1 },
  exploreCta: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.primary,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12,
  },
  exploreCtaText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
  expCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  expImg: { width: '100%', height: 165 },
  expBody: { padding: 14 },
  expMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expCat: { fontSize: 11, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  expDate: { fontSize: 11, color: COLORS.text3 },
  expTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text1, marginTop: 5 },
  expDesc: { fontSize: 13, color: COLORS.text2, marginTop: 5, lineHeight: 19 },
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
