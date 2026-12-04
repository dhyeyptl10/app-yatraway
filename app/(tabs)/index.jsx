import { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput, Image,
  StyleSheet, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import * as Location from 'expo-location';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { toggleFav } from '../../store/slices/favoritesSlice';
import { DESTINATIONS, EXPERIENCES } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';
import Toast from '../../components/Toast';
import BiometricVault from '../../components/BiometricVault';

const QUICK_SERVICES = [
  { id: 'flights', label: 'Flights', icon: 'airplane', color: '#0052CC', bg: '#EBF3FF', route: '/(tabs)/trips' },
  { id: 'hotels', label: 'Hotels', icon: 'bed', color: '#EB2026', bg: '#FEE2E2', route: '/(tabs)/trips' },
  { id: 'holidays', label: 'Holidays', icon: 'sunny', color: '#D97706', bg: '#FEF3C7', route: '/(tabs)/explore' },
  { id: 'mountains', label: 'Hills', icon: 'trail-sign', color: '#0D9488', bg: '#CCFBF1', cat: 'Mountains' },
  { id: 'beach', label: 'Beaches', icon: 'umbrella', color: '#0284C7', bg: '#E0F2FE', cat: 'Beach' },
  { id: 'heritage', label: 'Heritage', icon: 'business', color: '#7C3AED', bg: '#EDE9FE', cat: 'Heritage' },
  { id: 'guides', label: 'Guides', icon: 'book', color: '#16A34A', bg: '#DCFCE7', tab: 'experiences' },
  { id: 'sos', label: 'SOS Help', icon: 'shield-checkmark', color: '#EB2026', bg: '#FEE2E2', route: '/(tabs)/emergency' },
];

const OFFERS = [
  {
    id: 'off-1',
    badge: 'DOMESTIC',
    title: 'Up to 25% OFF on Ladakh & Kerala',
    sub: 'Exclusive getaway deals for YatraWay members',
    code: 'YATRA25',
    colors: ['#003580', '#0052CC'],
  },
  {
    id: 'off-2',
    badge: 'INTL FLIGHTS',
    title: 'Flat ₹5,000 OFF on Bali & Maldives',
    sub: 'Zero convenience fee on first international trip',
    code: 'FLYGLOBAL',
    colors: ['#991B1B', '#EB2026'],
  },
  {
    id: 'off-3',
    badge: 'LUXURY STAYS',
    title: 'Free Breakfast + Room Upgrade',
    sub: 'Valid on 5-star heritage palaces & resorts',
    code: 'ROYALSTAY',
    colors: ['#065F46', '#0D9488'],
  },
];

export default function HomeScreen() {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((s) => s.auth);
  const { items: trips } = useSelector((s) => s.trips);
  const { ids: favIds } = useSelector((s) => s.favorites);

  const [search, setSearch] = useState('');
  const [cityName, setCityName] = useState('Bangalore, India');
  const [coords, setCoords] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const displayName = userInfo?.name || 'Ananya Sharma';
  const firstName = displayName.split(' ')[0];

  const showToast = (message, type = 'success') => {
    setToast({ visible: true, message, type });
  };

  const fetchCurrentLocation = async () => {
    try {
      setLocLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      const geo = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      if (geo && geo.length > 0) {
        const place = geo[0];
        const city = place.city || place.subregion || place.region || 'Bangalore';
        const country = place.country || 'India';
        setCityName(`${city}, ${country}`);
      }
    } catch {
      // Keep fallback
    } finally {
      setLocLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentLocation();
  }, []);

  const handleCopyLocation = async () => {
    const text = coords
      ? `${cityName} (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
      : cityName;
    await Clipboard.setStringAsync(text);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`📍 Copied: ${text}`, 'info');
  };

  const handleCopyPromo = async (code) => {
    await Clipboard.setStringAsync(code);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`🎟️ Promo code ${code} copied!`);
  };

  const handleNotificationBell = async () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '✈️ Bali Trip Reminder',
            body: 'Your next adventure to Bali, Indonesia is 12 days away!',
          },
          trigger: null,
        });
      }
    }
    showToast('🔔 Bali trip is 12 days away!', 'info');
  };

  const handleHeart = (id) => {
    dispatch(toggleFav(id));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handleSearch = () => {
    router.push({ pathname: '/(tabs)/explore', params: { q: search.trim() } });
  };

  const handleServicePress = (item) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    if (item.route) {
      router.push(item.route);
    } else if (item.tab) {
      router.push({ pathname: '/(tabs)/explore', params: { tab: item.tab } });
    } else if (item.cat) {
      router.push({ pathname: '/(tabs)/explore', params: { cat: item.cat } });
    }
  };

  const handleNewsletter = () => {
    if (!newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('🎉 Subscribed to YatraWay travel deals!');
    setTimeout(() => {
      setNewsletterEmail('');
      setSubscribed(false);
    }, 3500);
  };

  const recommended = DESTINATIONS.slice(0, 6);
  const nextTrip = trips[0];

  return (
    <View style={styles.root}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* MAKEMYTRIP-STYLE ROYAL BLUE HEADER */}
        <LinearGradient colors={['#0B1F3A', '#003580', '#0052CC']} style={styles.heroHeader}>
          <SafeAreaView edges={['top']}>
            {/* Top Bar */}
            <View style={styles.topbar}>
              <View style={{ flex: 1 }}>
                <View style={styles.brandRow}>
                  <View style={styles.brandBadge}>
                    <Ionicons name="airplane" size={12} color="#FFF" />
                  </View>
                  <Text style={styles.brandTxt}>YatraWay</Text>
                </View>
                <Text style={styles.greeting} numberOfLines={1}>Welcome, {firstName} 👋</Text>
                <Text style={styles.emailTxt} numberOfLines={1}>
                  {userInfo?.email || 'ananya@example.com'}
                </Text>
              </View>

              <View style={styles.topbarRight}>
                <TouchableOpacity style={styles.bellBtn} onPress={handleNotificationBell} activeOpacity={0.8}>
                  <Ionicons name="notifications-outline" size={19} color="#FFF" />
                  <View style={styles.bellDot} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/(tabs)/profile')} activeOpacity={0.85}>
                  <Image
                    source={{ uri: userInfo?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&q=80' }}
                    style={styles.avatar}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Live GPS Location Strip */}
            <TouchableOpacity style={styles.gpsStrip} onPress={handleCopyLocation} activeOpacity={0.85}>
              <Ionicons name="location" size={14} color={COLORS.gold} />
              <Text style={styles.gpsText} numberOfLines={1}>
                {locLoading ? 'Detecting GPS location...' : cityName}
              </Text>
              <TouchableOpacity onPress={fetchCurrentLocation} hitSlop={8}>
                <Ionicons name="refresh" size={14} color="rgba(255,255,255,0.75)" />
              </TouchableOpacity>
            </TouchableOpacity>

            {/* Floating Search Bar */}
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={COLORS.primary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Where to? Search Ladakh, Bali, Kerala..."
                placeholderTextColor={COLORS.text4}
                value={search}
                onChangeText={setSearch}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
              <TouchableOpacity style={styles.searchGoBtn} onPress={handleSearch}>
                <Text style={styles.searchGoTxt}>GO</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* BODY CONTENT */}
        <View style={styles.body}>
          {/* QUICK SERVICES GRID (MakeMyTrip Icon Grid) */}
          <View style={styles.servicesCard}>
            <View style={styles.servicesGrid}>
              {QUICK_SERVICES.map((svc) => (
                <TouchableOpacity
                  key={svc.id}
                  style={styles.serviceItem}
                  onPress={() => handleServicePress(svc)}
                  activeOpacity={0.75}
                >
                  <View style={[styles.serviceIconBox, { backgroundColor: svc.bg }]}>
                    <Ionicons name={svc.icon} size={20} color={svc.color} />
                  </View>
                  <Text style={styles.serviceLabel} numberOfLines={1}>{svc.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* BIOMETRIC PROTECTED DATA VAULT */}
          <BiometricVault userInfo={userInfo} onToast={showToast} />

          {/* SUPER OFFERS CAROUSEL */}
          <View style={styles.secHeader}>
            <View>
              <Text style={styles.secTitle}>Super Offers For You</Text>
              <Text style={styles.secSub}>Tap any deal to copy promo code</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.viewAll}>All Deals →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {OFFERS.map((offer) => (
              <TouchableOpacity
                key={offer.id}
                activeOpacity={0.9}
                onPress={() => handleCopyPromo(offer.code)}
              >
                <LinearGradient colors={offer.colors} style={styles.offerCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                  <View style={styles.offerBadge}>
                    <Text style={styles.offerBadgeTxt}>{offer.badge}</Text>
                  </View>
                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerSub}>{offer.sub}</Text>
                  <View style={styles.offerCodeRow}>
                    <Text style={styles.offerCodeTxt}>CODE: {offer.code}</Text>
                    <Ionicons name="copy-outline" size={14} color="#FFF" />
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* HANDPICKED DESTINATIONS */}
          <View style={styles.secHeader}>
            <View>
              <Text style={styles.secTitle}>Handpicked Escapes</Text>
              <Text style={styles.secSub}>Top-rated stays & curated packages</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {recommended.map((item) => {
              const isFav = favIds.includes(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.recCard}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/destination/${item.id}`)}
                >
                  <View style={styles.recImgWrap}>
                    <Image source={{ uri: item.img }} style={styles.recImg} />
                    <TouchableOpacity style={styles.heartBtn} onPress={() => handleHeart(item.id)}>
                      <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={17} color={isFav ? COLORS.accent : '#FFF'} />
                    </TouchableOpacity>
                    <View style={styles.dealRibbon}>
                      <Text style={styles.dealRibbonTxt}>20% OFF</Text>
                    </View>
                    <View style={styles.ratingBadge}>
                      <Text style={styles.ratingBadgeTxt}>★ {item.rating}</Text>
                    </View>
                  </View>
                  <View style={styles.recBody}>
                    <Text style={styles.recName} numberOfLines={1}>{item.name.split('—')[0].trim()}</Text>
                    <Text style={styles.recRegion} numberOfLines={1}>{item.region}</Text>
                    <View style={styles.recFooter}>
                      <View>
                        <Text style={styles.recOldPrice}>₹{Math.round(item.priceINR * 1.2).toLocaleString('en-IN')}</Text>
                        <Text style={styles.recPrice}>₹{item.priceINR.toLocaleString('en-IN')}</Text>
                      </View>
                      <Text style={styles.perPerson}>per person</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* NEXT TRIP BANNER */}
          {nextTrip && (
            <>
              <View style={styles.secHeader}>
                <Text style={styles.secTitle}>Your Upcoming Trip</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/trips')}>
                  <Text style={styles.viewAll}>Manage →</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.tripCard}
                activeOpacity={0.9}
                onPress={() => router.push('/(tabs)/trips')}
              >
                <Image source={{ uri: nextTrip.img }} style={styles.tripImg} />
                <View style={styles.tripInfo}>
                  <View style={styles.tripPill}>
                    <Text style={styles.tripPillTxt}>{nextTrip.statusTag}</Text>
                  </View>
                  <Text style={styles.tripName} numberOfLines={1}>{nextTrip.dest}</Text>
                  <Text style={styles.tripDates}>{nextTrip.dates} · {nextTrip.days} Days</Text>
                  <View style={styles.progBg}>
                    <View style={[styles.progFill, { width: `${nextTrip.progress || 50}%` }]} />
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.text3} />
              </TouchableOpacity>
            </>
          )}

          {/* TRAVEL INSPIRATION */}
          <View style={styles.secHeader}>
            <Text style={styles.secTitle}>Travel Inspiration</Text>
            <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'experiences' } })}>
              <Text style={styles.viewAll}>Read All →</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {EXPERIENCES.slice(0, 3).map((exp) => (
              <TouchableOpacity
                key={exp.id}
                style={styles.blogCard}
                activeOpacity={0.9}
                onPress={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'experiences' } })}
              >
                <Image source={{ uri: exp.img }} style={styles.blogImg} />
                <View style={styles.blogBody}>
                  <Text style={styles.blogCat}>{exp.category}</Text>
                  <Text style={styles.blogTitle} numberOfLines={2}>{exp.title}</Text>
                  <Text style={styles.blogDate}>{exp.readTime}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* NEWSLETTER */}
          <View style={styles.nlCard}>
            <View style={styles.nlHead}>
              <Ionicons name="mail-unread-outline" size={20} color={COLORS.primary} />
              <Text style={styles.nlTitle}>Get Exclusive Flight & Hotel Alerts</Text>
            </View>
            <View style={styles.nlRow}>
              <TextInput
                style={styles.nlInput}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.text4}
                keyboardType="email-address"
                autoCapitalize="none"
                value={newsletterEmail}
                onChangeText={setNewsletterEmail}
              />
              <TouchableOpacity style={styles.nlBtn} onPress={handleNewsletter} activeOpacity={0.85}>
                <Text style={styles.nlBtnText}>{subscribed ? '✓ DONE' : 'SUBSCRIBE'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 28 },
  heroHeader: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  topbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 10, paddingBottom: 10,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  brandBadge: {
    width: 20, height: 20, borderRadius: 6, backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  brandTxt: { fontSize: 12, fontWeight: '900', color: '#FFF', letterSpacing: 0.6 },
  greeting: { fontSize: 21, fontWeight: '800', color: '#FFFFFF' },
  emailTxt: { fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 1 },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute', top: 8, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.accent,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: COLORS.gold },
  gpsStrip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, marginBottom: 14,
  },
  gpsText: { fontSize: 11, color: '#FFF', fontWeight: '600', maxWidth: 230 },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 14, paddingLeft: 14, paddingRight: 6, paddingVertical: 6,
    ...SHADOW.lg,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: COLORS.text1, paddingVertical: 6 },
  searchGoBtn: {
    backgroundColor: COLORS.accent, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  searchGoTxt: { color: '#FFF', fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  body: { paddingHorizontal: 16, paddingTop: 16 },
  servicesCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 8,
    marginBottom: 18, borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  serviceItem: { width: '25%', alignItems: 'center', paddingVertical: 8 },
  serviceIconBox: {
    width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 5,
  },
  serviceLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text2 },
  secHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10,
  },
  secTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text1 },
  secSub: { fontSize: 11, color: COLORS.text3, marginTop: 1 },
  viewAll: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  hScroll: { paddingBottom: 18, gap: 12 },
  offerCard: {
    width: 245, borderRadius: 18, padding: 16, ...SHADOW.md,
  },
  offerBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 8,
  },
  offerBadgeTxt: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  offerTitle: { fontSize: 15, fontWeight: '800', color: '#FFF', lineHeight: 20 },
  offerSub: { fontSize: 11, color: 'rgba(255,255,255,0.82)', marginTop: 4 },
  offerCodeRow: {
    marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.22)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
  },
  offerCodeTxt: { color: '#FFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  recCard: {
    width: 196, backgroundColor: COLORS.bgCard, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  recImgWrap: { height: 132, position: 'relative' },
  recImg: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center',
  },
  dealRibbon: {
    position: 'absolute', top: 8, left: 8, backgroundColor: COLORS.accent,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
  },
  dealRibbonTxt: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  ratingBadge: {
    position: 'absolute', bottom: 8, left: 8, backgroundColor: COLORS.green,
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
  },
  ratingBadgeTxt: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  recBody: { padding: 12 },
  recName: { fontSize: 14, fontWeight: '800', color: COLORS.text1 },
  recRegion: { fontSize: 11, color: COLORS.text3, marginTop: 2 },
  recFooter: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
  recOldPrice: { fontSize: 10, color: COLORS.text4, textDecorationLine: 'line-through' },
  recPrice: { fontSize: 15, fontWeight: '900', color: COLORS.text1 },
  perPerson: { fontSize: 10, color: COLORS.text3 },
  tripCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgCard, borderRadius: 16,
    padding: 12, borderWidth: 1, borderColor: COLORS.border, marginBottom: 18, gap: 12, ...SHADOW.sm,
  },
  tripImg: { width: 74, height: 74, borderRadius: 12 },
  tripInfo: { flex: 1 },
  tripPill: {
    backgroundColor: COLORS.primaryLight, alignSelf: 'flex-start',
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6,
  },
  tripPillTxt: { fontSize: 9, fontWeight: '800', color: COLORS.primary },
  tripName: { fontSize: 15, fontWeight: '800', color: COLORS.text1, marginTop: 4 },
  tripDates: { fontSize: 11, color: COLORS.text3, marginTop: 2 },
  progBg: { height: 5, backgroundColor: COLORS.surface, borderRadius: 3, marginTop: 7, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  blogCard: {
    width: 210, backgroundColor: COLORS.bgCard, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  blogImg: { width: '100%', height: 110 },
  blogBody: { padding: 12 },
  blogCat: { fontSize: 10, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  blogTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text1, marginTop: 4 },
  blogDate: { fontSize: 11, color: COLORS.text3, marginTop: 5 },
  nlCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  nlHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  nlTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text1 },
  nlRow: { flexDirection: 'row', gap: 8 },
  nlInput: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 10, paddingHorizontal: 12,
    paddingVertical: 10, fontSize: 13, color: COLORS.text1, borderWidth: 1, borderColor: COLORS.border,
  },
  nlBtn: {
    backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  nlBtnText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
});
