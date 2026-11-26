import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
    if (!email || !password) { Alert.alert('Missing fields', 'Please enter email and password.'); return; }
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) router.replace('/(tabs)');
  };

  const handleDemo = async () => {
    await dispatch(loginDemo());
    router.replace('/(tabs)');
  };

  return (
    <LinearGradient colors={['#1A1A2E', '#16213E', '#0F3460']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

            {/* Logo & Brand */}
            <View style={styles.brandWrap}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>✈</Text>
              </View>
              <Text style={styles.brandName}>YatraWay</Text>
              <Text style={styles.brandTagline}>Your luxury travel companion</Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Welcome back</Text>
              <Text style={styles.cardSub}>Sign in to continue your journey</Text>

              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>⚠️ {error}</Text>
                </View>
              ) : null}

              <View style={styles.inputWrap}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ananya@example.com"
                  placeholderTextColor={COLORS.text4}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(t) => { setEmail(t); dispatch(clearError()); }}
                />
              </View>

              <View style={styles.inputWrap}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, borderWidth: 0 }]}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.text4}
                    secureTextEntry={!showPass}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPass(p => !p)} style={styles.eyeBtn}>
                    <Text style={{ fontSize: 16 }}>{showPass ? '🙈' : '👁️'}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Sign In</Text>}
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity style={styles.demoBtn} onPress={handleDemo} activeOpacity={0.85}>
                <Text style={styles.demoBtnText}>🚀  Try Demo Account</Text>
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={() => router.push('/auth/register')}>
                <Text style={styles.switchText}>
                  Don't have an account? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Sign Up</Text>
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
  scroll: { flexGrow: 1, alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  brandWrap: { alignItems: 'center', marginBottom: 32 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, ...SHADOW.lg,
  },
  logoText: { fontSize: 32, color: '#fff' },
  brandName: { fontSize: 28, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  brandTagline: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  card: {
    width: '100%', backgroundColor: COLORS.bgCard, borderRadius: 24,
    padding: 28, ...SHADOW.lg,
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text1, marginBottom: 4 },
  cardSub: { fontSize: 14, color: COLORS.text3, marginBottom: 20 },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { color: COLORS.red, fontSize: 13, fontWeight: '600' },
  inputWrap: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text2, marginBottom: 7 },
  input: {
    backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: 13, fontSize: 15, color: COLORS.text1,
    borderWidth: 1, borderColor: COLORS.border,
  },
  passRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    paddingRight: 8,
  },
  eyeBtn: { padding: 8 },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 8, ...SHADOW.md,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, color: COLORS.text3, fontSize: 13 },
  demoBtn: {
    backgroundColor: COLORS.surface, borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  demoBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.text2 },
  switchText: { fontSize: 14, color: COLORS.text3 },
});
