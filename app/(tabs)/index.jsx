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

  const displayName = userInfo?.name || 'Ananya';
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
      // Keep default Bangalore, India gracefully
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
    showToast('🔔 Notification: Bali trip is 12 days away!', 'info');
  };

  const handleHeart = (id) => {
    dispatch(toggleFav(id));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handleSearch = () => {
    router.push({ pathname: '/(tabs)/explore', params: { q: search.trim() } });
  };

  const handleNewsletter = () => {
    if (!newsletterEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast('🎉 Subscribed to YatraWay updates!');
    setTimeout(() => {
      setNewsletterEmail('');
      setSubscribed(false);
    }, 3500);
  };

  const recommended = DESTINATIONS.slice(4, 8);
  const nextTrip = trips[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      {/* TOP BAR */}
      <View style={styles.topbar}>
        <View>
          <Text style={styles.greetingSub}>YATRAWAY LUXURY</Text>
          <Text style={styles.greeting}>Welcome, {displayName} 👋</Text>
          <Text style={{ fontSize: 12, color: COLORS.text3, marginTop: 1 }}>
            {userInfo?.email || 'ananya@example.com'}
          </Text>
        </View>
        <View style={styles.topbarRight}>
          <TouchableOpacity style={styles.bellBtn} onPress={handleNotificationBell} activeOpacity={0.8}>
            <Ionicons name="notifications-outline" size={20} color={COLORS.text1} />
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* SEARCH BAR */}
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={COLORS.text3} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations, experiences..."
            placeholderTextColor={COLORS.text4}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchGoBtn} onPress={handleSearch}>
            <Ionicons name="arrow-forward" size={15} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* HERO CARD */}
        <LinearGradient colors={['#1A1A2E', '#16213E', '#0F3460']} style={styles.heroCard}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroH1}>EXPLORE{'\n'}MORE{'\n'}LIVE MORE</Text>
            <Text style={styles.heroCursive}>The world is waiting for you</Text>
            <View style={styles.collectBadge}>
              <Text style={styles.collectStar}>★</Text>
              <Text style={styles.collectText}>COLLECT MOMENTS</Text>
            </View>
          </View>
          <View style={styles.heroRight}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400&q=80' }}
              style={[styles.postcard, styles.postcard1]}
            />
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&q=80' }}
              style={[styles.postcard, styles.postcard2]}
            />
          </View>
        </LinearGradient>

        {/* BIOMETRIC PROTECTED DATA VAULT */}
        <BiometricVault userInfo={userInfo} onToast={showToast} />

        {/* LIVE LOCATION & NEXT TRIP WIDGET */}
        <View style={styles.widgetCard}>
          <TouchableOpacity style={styles.widgetRow} onPress={handleCopyLocation} activeOpacity={0.8}>
            <View style={[styles.widgetIcon, { backgroundColor: COLORS.amberLight }]}>
              <Ionicons name="location" size={18} color={COLORS.amber} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.widgetLbl}>Current Location (tap to copy)</Text>
              <Text style={styles.widgetVal} numberOfLines={1}>
                {locLoading ? 'Detecting GPS...' : cityName}
              </Text>
            </View>
            <TouchableOpacity onPress={fetchCurrentLocation} style={styles.refreshLocBtn}>
              <Ionicons name="refresh" size={16} color={COLORS.text3} />
            </TouchableOpacity>
          </TouchableOpacity>

          <View style={styles.widgetDivider} />

          <TouchableOpacity style={styles.widgetRow} onPress={() => router.push('/(tabs)/trips')} activeOpacity={0.8}>
            <View style={[styles.widgetIcon, { backgroundColor: COLORS.blueLight }]}>
              <Ionicons name="airplane" size={18} color={COLORS.blue} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.widgetLbl}>Your Next Trip</Text>
              <Text style={styles.widgetVal} numberOfLines={1}>{nextTrip?.dest || 'Bali, Indonesia'}</Text>
            </View>
            <View style={styles.daysBadge}>
              <Text style={styles.daysBadgeText}>12 Days</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.planBtn}
            onPress={() => router.push('/(tabs)/explore')}
            activeOpacity={0.88}
          >
            <Ionicons name="compass-outline" size={18} color="#FFF" />
            <Text style={styles.planBtnText}>Plan Journey</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* RECOMMENDED FOR YOU */}
        <View style={styles.secHeader}>
          <Text style={styles.secTitle}>Recommended For You</Text>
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
                    <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={17} color={isFav ? COLORS.red : '#FFF'} />
                  </TouchableOpacity>
                  <View style={styles.tagPill}>
                    <Text style={styles.tagPillText}>{item.tag}</Text>
                  </View>
                </View>
                <View style={styles.recBody}>
                  <Text style={styles.recName} numberOfLines={1}>{item.name.split('—')[0].trim()}</Text>
                  <Text style={styles.recRegion} numberOfLines={1}>{item.region}</Text>
                  <View style={styles.recFooter}>
                    <Text style={styles.recRating}>★ {item.rating} <Text style={styles.recReviews}>({item.reviews})</Text></Text>
                    <Text style={styles.recPrice}>₹{(item.priceINR / 1000).toFixed(0)}k</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* PLAN YOUR NEXT ADVENTURE */}
        <View style={styles.secHeader}>
          <Text style={styles.secTitle}>Plan Your Next Adventure</Text>
        </View>
        <LinearGradient colors={['#0C1B2A', '#183654']} style={styles.advCard}>
          <Text style={styles.advTitle}>Plan your dream trip today!</Text>
          <Text style={styles.advSub}>Tell us your preferences and we'll craft the perfect journey for you.</Text>
          <View style={styles.advSteps}>
            <View style={styles.advStep}>
              <Text style={styles.advStepIcon}>🗺️</Text>
              <Text style={styles.advStepLbl}>DESTINATION</Text>
            </View>
            <View style={styles.advStep}>
              <Text style={styles.advStepIcon}>📅</Text>
              <Text style={styles.advStepLbl}>DATES</Text>
            </View>
            <View style={styles.advStep}>
              <Text style={styles.advStepIcon}>✈️</Text>
              <Text style={styles.advStepLbl}>STYLE</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.advBtn} onPress={() => router.push('/(tabs)/trips')} activeOpacity={0.85}>
            <Text style={styles.advBtnText}>Let's Plan Your Trip →</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* QUOTE CARD */}
        <View style={styles.quoteCard}>
          <Text style={styles.quoteText}>
            "One day you'll leave this world behind, so live a life you will remember."
          </Text>
          <Text style={styles.quoteAuthor}>~ The Nights</Text>
        </View>

        {/* UPCOMING TRIPS */}
        <View style={styles.secHeader}>
          <Text style={styles.secTitle}>Your Upcoming Trips</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/trips')}>
            <Text style={styles.viewAll}>View All →</Text>
          </TouchableOpacity>
        </View>
        {trips.slice(0, 2).map((trip) => (
          <TouchableOpacity
            key={trip._id}
            style={styles.tripCard}
            activeOpacity={0.9}
            onPress={() => router.push('/(tabs)/trips')}
          >
            <Image source={{ uri: trip.img }} style={styles.tripImg} />
            <View style={styles.tripInfo}>
              <Text style={styles.tripStatus}>{trip.statusTag}</Text>
              <Text style={styles.tripName} numberOfLines={1}>{trip.dest}</Text>
              <Text style={styles.tripDates}>{trip.dates}</Text>
              <View style={styles.progBg}>
                <View style={[styles.progFill, { width: `${trip.progress || 50}%` }]} />
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* TRAVEL INSPIRATION */}
        <View style={styles.secHeader}>
          <Text style={styles.secTitle}>Travel Inspiration</Text>
          <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/explore', params: { tab: 'experiences' } })}>
            <Text style={styles.viewAll}>View All →</Text>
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
                <Text style={styles.blogDate}>{exp.date} · {exp.readTime}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* NEWSLETTER */}
        <View style={styles.nlCard}>
          <Text style={styles.nlTitle}>GET TRAVEL UPDATES</Text>
          <Text style={styles.nlDesc}>Subscribe for curated travel tips, hidden gems, and exclusive deals.</Text>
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
              <Text style={styles.nlBtnText}>{subscribed ? '✓ DONE' : 'JOIN'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  topbar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 12,
  },
  greetingSub: { fontSize: 10, fontWeight: '800', color: COLORS.primary, letterSpacing: 1.5 },
  greeting: { fontSize: 22, fontWeight: '800', color: COLORS.text1 },
  topbarRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bellBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.bgCard,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  bellDot: {
    position: 'absolute', top: 9, right: 10, width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.red,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: COLORS.primary },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.bgCard,
    borderRadius: 14, paddingLeft: 14, paddingRight: 6, paddingVertical: 6,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 18, ...SHADOW.sm,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: COLORS.text1, paddingVertical: 6 },
  searchGoBtn: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  heroCard: {
    borderRadius: 22, padding: 20, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 18, overflow: 'hidden', ...SHADOW.lg,
  },
  heroLeft: { flex: 1, paddingRight: 8 },
  heroH1: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', lineHeight: 26, letterSpacing: 0.6 },
  heroCursive: { fontSize: 12, color: COLORS.primaryLight, marginTop: 6, fontStyle: 'italic' },
  collectBadge: {
    marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(212,168,67,0.18)', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(212,168,67,0.4)',
  },
  collectStar: { color: COLORS.primary, fontSize: 12 },
  collectText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  heroRight: { width: 118, height: 125, position: 'relative' },
  postcard: {
    width: 78, height: 96, borderRadius: 10, borderWidth: 2, borderColor: '#FFF',
    position: 'absolute',
  },
  postcard1: { top: 4, left: 0, transform: [{ rotate: '-8deg' }] },
  postcard2: { bottom: 4, right: 0, transform: [{ rotate: '8deg' }] },
  widgetCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 22, ...SHADOW.sm,
  },
  widgetRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  widgetIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  widgetLbl: { fontSize: 11, color: COLORS.text3, fontWeight: '500' },
  widgetVal: { fontSize: 14, fontWeight: '700', color: COLORS.text1, marginTop: 1 },
  refreshLocBtn: { padding: 6 },
  widgetDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  daysBadge: { backgroundColor: COLORS.surface, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  daysBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.text2 },
  planBtn: {
    marginTop: 14, backgroundColor: COLORS.bgDark, borderRadius: 12, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  planBtnText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  secHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12,
  },
  secTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text1 },
  viewAll: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  hScroll: { paddingBottom: 18, gap: 14 },
  recCard: {
    width: 195, backgroundColor: COLORS.bgCard, borderRadius: 18, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  recImgWrap: { height: 136, position: 'relative' },
  recImg: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute', top: 10, right: 10, width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center',
  },
  tagPill: {
    position: 'absolute', bottom: 8, left: 8, backgroundColor: 'rgba(26,26,46,0.82)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8,
  },
  tagPillText: { color: COLORS.primaryLight, fontSize: 9, fontWeight: '800', letterSpacing: 0.7 },
  recBody: { padding: 12 },
  recName: { fontSize: 15, fontWeight: '700', color: COLORS.text1 },
  recRegion: { fontSize: 11, color: COLORS.text3, marginTop: 2 },
  recFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  recRating: { fontSize: 12, fontWeight: '700', color: COLORS.amber },
  recReviews: { color: COLORS.text3, fontWeight: '400' },
  recPrice: { fontSize: 13, fontWeight: '800', color: COLORS.text1 },
  advCard: { borderRadius: 20, padding: 20, marginBottom: 14, ...SHADOW.md },
  advTitle: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  advSub: { fontSize: 13, color: 'rgba(255,255,255,0.72)', marginTop: 6, lineHeight: 19 },
  advSteps: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16 },
  advStep: {
    flex: 1, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)',
    marginHorizontal: 4, paddingVertical: 10, borderRadius: 12,
  },
  advStepIcon: { fontSize: 18, marginBottom: 4 },
  advStepLbl: { fontSize: 9, fontWeight: '700', color: COLORS.primaryLight, letterSpacing: 0.6 },
  advBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 13, alignItems: 'center',
  },
  advBtnText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  quoteCard: {
    backgroundColor: COLORS.surface, borderRadius: 16, padding: 18, marginBottom: 22,
    borderWidth: 1, borderColor: COLORS.border, alignItems: 'center',
  },
  quoteText: { fontSize: 13, fontStyle: 'italic', color: COLORS.text2, textAlign: 'center', lineHeight: 20 },
  quoteAuthor: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 6 },
  tripCard: {
    flexDirection: 'row', backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 10,
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 12, gap: 12, ...SHADOW.sm,
  },
  tripImg: { width: 82, height: 82, borderRadius: 12 },
  tripInfo: { flex: 1, justifyContent: 'center' },
  tripStatus: { fontSize: 10, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.8 },
  tripName: { fontSize: 15, fontWeight: '700', color: COLORS.text1, marginTop: 2 },
  tripDates: { fontSize: 12, color: COLORS.text3, marginTop: 2 },
  progBg: { height: 5, backgroundColor: COLORS.surface, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  blogCard: {
    width: 220, backgroundColor: COLORS.bgCard, borderRadius: 16, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  blogImg: { width: '100%', height: 115 },
  blogBody: { padding: 12 },
  blogCat: { fontSize: 10, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase' },
  blogTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text1, marginTop: 4 },
  blogDate: { fontSize: 11, color: COLORS.text3, marginTop: 6 },
  nlCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, padding: 20,
    borderWidth: 1, borderColor: COLORS.border, marginTop: 6, ...SHADOW.sm,
  },
  nlTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text1, letterSpacing: 0.6 },
  nlDesc: { fontSize: 12, color: COLORS.text3, marginTop: 4, lineHeight: 18 },
  nlRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  nlInput: {
    flex: 1, backgroundColor: COLORS.surface, borderRadius: 11, paddingHorizontal: 12,
    paddingVertical: 10, fontSize: 13, color: COLORS.text1, borderWidth: 1, borderColor: COLORS.border,
  },
  nlBtn: {
    backgroundColor: COLORS.primary, borderRadius: 11, paddingHorizontal: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  nlBtnText: { color: '#FFF', fontSize: 12, fontWeight: '800' },
});
