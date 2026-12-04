import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { login, loginDemo, clearError } from '../../store/slices/authSlice';
import { COLORS, SHADOW } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing fields', 'Please enter email and password.');
      return;
    }
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) router.replace('/(tabs)');
  };

  const handleDemo = async () => {
    await dispatch(loginDemo());
    router.replace('/(tabs)');
  };

  return (
    <LinearGradient colors={['#0B1F3A', '#003580', '#0052CC']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            {/* Brand Header */}
            <View style={styles.brandWrap}>
              <View style={styles.logoCircle}>
                <Ionicons name="airplane" size={30} color="#FFF" />
              </View>
              <Text style={styles.brandName}>
                Yatra<Text style={{ color: COLORS.gold }}>Way</Text>
              </Text>
              <Text style={styles.brandTagline}>Flights · Hotels · Holidays · Safety Vault</Text>
            </View>

            {/* Login Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Sign in to YatraWay</Text>
              <Text style={styles.cardSub}>Unlock deals, trips & your biometric vault</Text>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.red} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <View style={styles.inputWrap}>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="mail-outline" size={18} color={COLORS.text3} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="ananya@example.com"
                    placeholderTextColor={COLORS.text4}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={(t) => { setEmail(t); dispatch(clearError()); }}
                  />
                </View>
              </View>

              <View style={styles.inputWrap}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={18} color={COLORS.text3} />
                  <TextInput
                    style={styles.inputField}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.text4}
                    secureTextEntry={!showPass}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPass((p) => !p)} style={styles.eyeBtn}>
                    <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.text3} />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.88}>
                <LinearGradient colors={['#0052CC', '#003580']} style={styles.primaryGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>CONTINUE</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.demoBtn} onPress={handleDemo} activeOpacity={0.85}>
                <Ionicons name="flash" size={17} color={COLORS.primary} />
                <Text style={styles.demoBtnText}>Instant Demo Login (Ananya)</Text>
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 22, alignItems: 'center' }} onPress={() => router.push('/auth/register')}>
                <Text style={styles.switchText}>
                  New to YatraWay? <Text style={{ color: COLORS.primary, fontWeight: '800' }}>Create Account</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: 36, paddingHorizontal: 20 },
  brandWrap: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 68, height: 68, borderRadius: 22,
    backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, ...SHADOW.lg,
  },
  brandName: { fontSize: 30, fontWeight: '900', color: '#fff', letterSpacing: 0.6 },
  brandTagline: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4, fontWeight: '500' },
  card: {
    width: '100%', backgroundColor: COLORS.bgCard, borderRadius: 24,
    padding: 24, ...SHADOW.lg,
  },
  cardTitle: { fontSize: 21, fontWeight: '800', color: COLORS.text1 },
  cardSub: { fontSize: 13, color: COLORS.text3, marginTop: 3, marginBottom: 20 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.redLight, borderRadius: 12, padding: 12, marginBottom: 16,
  },
  errorText: { color: COLORS.red, fontSize: 12, fontWeight: '700', flex: 1 },
  inputWrap: { marginBottom: 15 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.text2, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 14,
    borderWidth: 1, borderColor: COLORS.border,
  },
  inputField: { flex: 1, paddingVertical: 13, fontSize: 14, color: COLORS.text1 },
  eyeBtn: { padding: 4 },
  primaryBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8, ...SHADOW.md },
  primaryGrad: { paddingVertical: 15, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 18 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, color: COLORS.text3, fontSize: 11, fontWeight: '700' },
  demoBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: COLORS.primaryLight, borderRadius: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  demoBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
  switchText: { fontSize: 13, color: COLORS.text3 },
});
