import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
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
    if (!name || !email || !password) {
      Alert.alert('Missing fields', 'Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    const result = await dispatch(register({ name, email, password }));
    if (register.fulfilled.match(result)) router.replace('/(tabs)');
  };

  return (
    <LinearGradient colors={['#0B1F3A', '#003580', '#0052CC']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.brandWrap}>
              <View style={styles.logoCircle}>
                <Ionicons name="airplane" size={30} color="#FFF" />
              </View>
              <Text style={styles.brandName}>Join Yatra<Text style={{ color: COLORS.gold }}>Way</Text></Text>
              <Text style={styles.brandTagline}>Smart trips, deals & biometric security</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Create your account</Text>
              <Text style={styles.cardSub}>Start planning your next escape in seconds</Text>

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={COLORS.red} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {[
                { label: 'Full Name', icon: 'person-outline', value: name, setter: setName, placeholder: 'Ananya Sharma', type: 'default' },
                { label: 'Email Address', icon: 'mail-outline', value: email, setter: setEmail, placeholder: 'you@example.com', type: 'email-address' },
                { label: 'Password', icon: 'lock-closed-outline', value: password, setter: setPassword, placeholder: 'Min. 6 characters', type: 'default', secure: true },
              ].map((f) => (
                <View key={f.label} style={styles.inputWrap}>
                  <Text style={styles.label}>{f.label}</Text>
                  <View style={styles.inputRow}>
                    <Ionicons name={f.icon} size={18} color={COLORS.text3} />
                    <TextInput
                      style={styles.inputField}
                      placeholder={f.placeholder}
                      placeholderTextColor={COLORS.text4}
                      keyboardType={f.type}
                      autoCapitalize={f.type === 'email-address' ? 'none' : 'words'}
                      secureTextEntry={!!f.secure}
                      value={f.value}
                      onChangeText={(t) => { f.setter(t); dispatch(clearError()); }}
                    />
                  </View>
                </View>
              ))}

              <TouchableOpacity style={styles.primaryBtn} onPress={handleRegister} disabled={loading} activeOpacity={0.88}>
                <LinearGradient colors={['#0052CC', '#003580']} style={styles.primaryGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>CREATE ACCOUNT</Text>}
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 22, alignItems: 'center' }} onPress={() => router.back()}>
                <Text style={{ fontSize: 13, color: COLORS.text3 }}>
                  Already have an account? <Text style={{ color: COLORS.primary, fontWeight: '800' }}>Sign In</Text>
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
    width: 68, height: 68, borderRadius: 22, backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12, ...SHADOW.lg,
  },
  brandName: { fontSize: 28, fontWeight: '900', color: '#fff', letterSpacing: 0.6 },
  brandTagline: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  card: { width: '100%', backgroundColor: COLORS.bgCard, borderRadius: 24, padding: 24, ...SHADOW.lg },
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
  primaryBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8, ...SHADOW.md },
  primaryGrad: { paddingVertical: 15, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
});
