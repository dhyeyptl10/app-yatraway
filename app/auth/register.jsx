import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError } from '../../store/slices/authSlice';
import { COLORS, SHADOW } from '../../constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);

  const handleRegister = async () => {
    if (!name || !email || !password) { Alert.alert('Missing fields', 'Please fill in all fields.'); return; }
    if (password.length < 6) { Alert.alert('Weak password', 'Password must be at least 6 characters.'); return; }
    const result = await dispatch(register({ name, email, password }));
    if (register.fulfilled.match(result)) router.replace('/(tabs)');
  };

  return (
    <LinearGradient colors={['#1A1A2E', '#16213E', '#0F3460']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

            <View style={styles.brandWrap}>
              <View style={styles.logoCircle}>
                <Text style={{ fontSize: 32, color: '#fff' }}>✈</Text>
              </View>
              <Text style={styles.brandName}>Create Account</Text>
              <Text style={styles.brandTagline}>Join millions of explorers</Text>
            </View>

            <View style={styles.card}>
              {error ? (
                <View style={styles.errorBox}><Text style={styles.errorText}>⚠️ {error}</Text></View>
              ) : null}

              {[
                { label: 'Full Name', value: name, setter: setName, placeholder: 'Ananya Sharma', type: 'default' },
                { label: 'Email', value: email, setter: setEmail, placeholder: 'you@example.com', type: 'email-address' },
                { label: 'Password', value: password, setter: setPassword, placeholder: '••••••••', type: 'default', secure: true },
              ].map((f) => (
                <View key={f.label} style={styles.inputWrap}>
                  <Text style={styles.label}>{f.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={f.placeholder}
                    placeholderTextColor={COLORS.text4}
                    keyboardType={f.type}
                    autoCapitalize={f.type === 'email-address' ? 'none' : 'words'}
                    secureTextEntry={!!f.secure}
                    value={f.value}
                    onChangeText={(t) => { f.setter(t); dispatch(clearError()); }}
                  />
                </View>
              ))}

              <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Create Account</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={() => router.back()}>
                <Text style={{ fontSize: 14, color: COLORS.text3 }}>
                  Already have an account? <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Sign In</Text>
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
  logoCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12, ...SHADOW.lg },
  brandName: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  brandTagline: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  card: { width: '100%', backgroundColor: COLORS.bgCard, borderRadius: 24, padding: 28, ...SHADOW.lg },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { color: COLORS.red, fontSize: 13, fontWeight: '600' },
  inputWrap: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text2, marginBottom: 7 },
  input: { backgroundColor: COLORS.surface, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: COLORS.text1, borderWidth: 1, borderColor: COLORS.border },
  primaryBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 8, ...SHADOW.md },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
