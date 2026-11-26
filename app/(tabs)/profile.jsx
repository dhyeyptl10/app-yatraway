import { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, TextInput,
  StyleSheet, Modal, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { logout, updateProfile } from '../../store/slices/authSlice';
import { DESTINATIONS, STATS } from '../../constants/data';
import { COLORS, SHADOW } from '../../constants/theme';
import Toast from '../../components/Toast';

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((s) => s.auth);
  const { ids: favIds } = useSelector((s) => s.favorites);

  const [editVisible, setEditVisible] = useState(false);
  const [cameraVisible, setCameraVisible] = useState(false);
  const [facing, setFacing] = useState('front');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [name, setName] = useState(userInfo?.name || 'Ananya Sharma');
  const [bio, setBio] = useState(userInfo?.bio || 'Collect moments, one boarding pass at a time.');
  const [location, setLocation] = useState(userInfo?.location || 'Bangalore, India');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => setToast({ visible: true, message, type });

  const avatarUri =
    userInfo?.avatar ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&q=85&auto=format&fit=crop';

  const savedDestinations = DESTINATIONS.filter((d) => favIds.includes(d.id));

  const handleCopyId = async () => {
    const travelId = `YW-${(userInfo?.id || '2026').slice(-6).toUpperCase()}`;
    await Clipboard.setStringAsync(travelId);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    showToast(`🪪 Travel ID copied: ${travelId}`, 'info');
  };

  const handleOpenCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        Alert.alert('Camera Permission', 'Please allow camera access in Settings to take a photo.');
        return;
      }
    }
    setCameraVisible(true);
  };

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        await dispatch(updateProfile({ avatar: photo.uri }));
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setCameraVisible(false);
        showToast('📸 Profile photo updated!');
      }
    } catch {
      Alert.alert('Camera Error', 'Could not capture photo.');
    }
  };

  const handlePickGallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      await dispatch(updateProfile({ avatar: res.assets[0].uri }));
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      showToast('🖼️ Avatar updated from gallery!');
    }
  };

  const handleAvatarTap = () => {
    Alert.alert('Update Profile Photo', 'Choose an option', [
      { text: 'Take Photo (Camera)', onPress: handleOpenCamera },
      { text: 'Choose from Gallery', onPress: handlePickGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSaveProfile = async () => {
    await dispatch(updateProfile({ name, bio, location }));
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setEditVisible(false);
    showToast('✨ Profile updated!');
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
          router.replace('/auth/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((p) => ({ ...p, visible: false }))}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* PROFILE HERO */}
        <View style={styles.heroCard}>
          <TouchableOpacity onPress={handleAvatarTap} activeOpacity={0.85} style={styles.avatarWrap}>
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
            <View style={styles.camBadge}>
              <Ionicons name="camera" size={14} color="#FFF" />
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>{userInfo?.name || name}</Text>
          <Text style={styles.email}>{userInfo?.email || 'ananya@example.com'}</Text>
          <Text style={styles.loc}>📍 {userInfo?.location || location}</Text>
          <Text style={styles.bio}>"{userInfo?.bio || bio}"</Text>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.editBtn} onPress={() => setEditVisible(true)}>
              <Ionicons name="create-outline" size={15} color="#FFF" />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.idBtn} onPress={handleCopyId}>
              <Ionicons name="copy-outline" size={15} color={COLORS.text1} />
              <Text style={styles.idBtnText}>Copy Travel ID</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* STATS GRID */}
        <Text style={styles.secTitle}>Travel Milestones</Text>
        <View style={styles.statsGrid}>
          {STATS.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLbl}>{s.label}</Text>
              <Text style={styles.statChange}>{s.change}</Text>
            </View>
          ))}
        </View>

        {/* SAVED FAVORITES */}
        <View style={styles.secHeader}>
          <Text style={styles.secTitle}>Saved Favorites ({savedDestinations.length})</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.linkText}>Explore →</Text>
          </TouchableOpacity>
        </View>

        {savedDestinations.length === 0 ? (
          <View style={styles.emptyFav}>
            <Text style={styles.emptyFavText}>Tap ❤️ on any destination to save it here.</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 10 }}>
            {savedDestinations.map((d) => (
              <TouchableOpacity
                key={d.id}
                style={styles.favCard}
                onPress={() => router.push(`/destination/${d.id}`)}
              >
                <Image source={{ uri: d.img }} style={styles.favImg} />
                <Text style={styles.favName} numberOfLines={1}>{d.name.split('—')[0].trim()}</Text>
                <Text style={styles.favPrice}>₹{d.priceINR.toLocaleString('en-IN')}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* SETTINGS & ACTIONS */}
        <Text style={[styles.secTitle, { marginTop: 14 }]}>Account & Preferences</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuRow} onPress={handleOpenCamera}>
            <Ionicons name="camera-outline" size={20} color={COLORS.primary} />
            <Text style={styles.menuText}>Take New Avatar with Camera</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.text3} />
          </TouchableOpacity>
          <View style={styles.menuDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={() => router.push('/(tabs)/emergency')}>
            <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.green} />
            <Text style={styles.menuText}>Emergency & Safety Center</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.text3} />
          </TouchableOpacity>
          <View style={styles.menuDivider} />
          <TouchableOpacity style={styles.menuRow} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.red} />
            <Text style={[styles.menuText, { color: COLORS.red }]}>Sign Out</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.red} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* EDIT PROFILE MODAL */}
      <Modal visible={editVisible} animationType="slide" transparent onRequestClose={() => setEditVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile ✨</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.text1} />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLbl}>Full Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
            <Text style={styles.inputLbl}>Location</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} />
            <Text style={styles.inputLbl}>Travel Bio</Text>
            <TextInput style={[styles.input, { height: 76 }]} multiline value={bio} onChangeText={setBio} />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* EXPO CAMERA MODAL */}
      <Modal visible={cameraVisible} animationType="slide" onRequestClose={() => setCameraVisible(false)}>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing}>
            <SafeAreaView style={styles.camControls}>
              <TouchableOpacity style={styles.camClose} onPress={() => setCameraVisible(false)}>
                <Ionicons name="close" size={26} color="#FFF" />
              </TouchableOpacity>
              <View style={styles.camBottom}>
                <TouchableOpacity
                  style={styles.flipBtn}
                  onPress={() => setFacing((f) => (f === 'front' ? 'back' : 'front'))}
                >
                  <Ionicons name="camera-reverse-outline" size={24} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.shutterBtn} onPress={handleTakePhoto}>
                  <View style={styles.shutterInner} />
                </TouchableOpacity>
                <View style={{ width: 46 }} />
              </View>
            </SafeAreaView>
          </CameraView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  heroCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 22, padding: 22, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border, marginBottom: 22, ...SHADOW.md,
  },
  avatarWrap: { position: 'relative', marginBottom: 12 },
  avatar: { width: 92, height: 92, borderRadius: 46, borderWidth: 3, borderColor: COLORS.primary },
  camBadge: {
    position: 'absolute', bottom: 0, right: 0, width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#FFF',
  },
  name: { fontSize: 21, fontWeight: '800', color: COLORS.text1 },
  email: { fontSize: 12, color: COLORS.text3, marginTop: 2 },
  loc: { fontSize: 12, color: COLORS.primaryDark, fontWeight: '700', marginTop: 6 },
  bio: { fontSize: 13, color: COLORS.text2, fontStyle: 'italic', textAlign: 'center', marginTop: 8, lineHeight: 19 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 16, width: '100%' },
  editBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: COLORS.bgDark, paddingVertical: 11, borderRadius: 12,
  },
  editBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  idBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: COLORS.surface, paddingVertical: 11, borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  idBtnText: { color: COLORS.text1, fontSize: 13, fontWeight: '700' },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text1, marginBottom: 10 },
  linkText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 },
  statCard: {
    width: '48%', backgroundColor: COLORS.bgCard, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: COLORS.border, ...SHADOW.sm,
  },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statVal: { fontSize: 22, fontWeight: '900', color: COLORS.text1 },
  statLbl: { fontSize: 12, fontWeight: '700', color: COLORS.text2 },
  statChange: { fontSize: 11, color: COLORS.green, fontWeight: '600', marginTop: 2 },
  emptyFav: {
    backgroundColor: COLORS.surface, borderRadius: 14, padding: 18, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  emptyFavText: { fontSize: 13, color: COLORS.text3 },
  favCard: {
    width: 145, backgroundColor: COLORS.bgCard, borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: COLORS.border, paddingBottom: 10, ...SHADOW.sm,
  },
  favImg: { width: '100%', height: 95, marginBottom: 8 },
  favName: { fontSize: 13, fontWeight: '700', color: COLORS.text1, paddingHorizontal: 10 },
  favPrice: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark, paddingHorizontal: 10, marginTop: 2 },
  menuCard: {
    backgroundColor: COLORS.bgCard, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border,
    overflow: 'hidden', ...SHADOW.sm,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  menuText: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text1 },
  menuDivider: { height: 1, backgroundColor: COLORS.border },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: COLORS.bgCard, borderTopLeftRadius: 26, borderTopRightRadius: 26,
    padding: 24, paddingBottom: 36,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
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
  camControls: { flex: 1, justifyContent: 'space-between', padding: 20 },
  camClose: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  camBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16 },
  flipBtn: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', justifyContent: 'center',
  },
  shutterBtn: {
    width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: '#FFF',
    alignItems: 'center', justifyContent: 'center',
  },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFF' },
});
