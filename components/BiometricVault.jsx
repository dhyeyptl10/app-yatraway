import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { COLORS, SHADOW } from '../constants/theme';

const SECURITY_LEVEL_LABELS = {
  [LocalAuthentication.SecurityLevel.NONE]: 'None',
  [LocalAuthentication.SecurityLevel.SECRET]: 'Device PIN / Pattern',
  [LocalAuthentication.SecurityLevel.BIOMETRIC_WEAK]: 'Weak Biometric',
  [LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG]: 'Strong Biometric',
};

export default function BiometricVault({ userInfo, onToast }) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState('neutral'); // 'neutral' | 'error' | 'success'

  const [hasHardware, setHasHardware] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(null);
  const [authTypes, setAuthTypes] = useState([]);
  const [enrolledLevel, setEnrolledLevel] = useState(LocalAuthentication.SecurityLevel.NONE);

  // Check device biometric capabilities on mount
  const checkBiometricSupport = useCallback(async () => {
    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const level = await LocalAuthentication.getEnrolledLevelAsync();

      setHasHardware(hardware);
      setIsEnrolled(enrolled);
      setAuthTypes(types || []);
      setEnrolledLevel(level);

      if (!hardware) {
        setStatusMessage('Biometric hardware is not available on this device.');
        setStatusType('error');
      } else if (!enrolled) {
        setStatusMessage('No fingerprint or face authentication is enrolled on this device.');
        setStatusType('error');
      } else {
        setStatusMessage('');
        setStatusType('neutral');
      }
    } catch {
      setHasHardware(false);
      setIsEnrolled(false);
      setStatusMessage('Unable to check biometric hardware capabilities.');
      setStatusType('error');
    }
  }, []);

  useEffect(() => {
    checkBiometricSupport();
  }, [checkBiometricSupport]);

  // Bonus: Automatically lock confidential data when user leaves Home Screen
  useFocusEffect(
    useCallback(() => {
      return () => {
        setIsUnlocked(false);
      };
    }, [])
  );

  // Ensure confidential data is locked and inaccessible after logout
  useEffect(() => {
    if (!userInfo) {
      setIsUnlocked(false);
      setStatusMessage('');
    }
  }, [userInfo]);

  const supportsFingerprint = authTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
  const supportsFace = authTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
  const supportsIris = authTypes.includes(LocalAuthentication.AuthenticationType.IRIS);

  const getSupportedLabel = () => {
    const labels = [];
    if (supportsFingerprint) labels.push('Fingerprint');
    if (supportsFace) labels.push('Face ID');
    if (supportsIris) labels.push('Iris');
    return labels.length > 0 ? labels.join(' · ') : 'Unavailable';
  };

  const handleUnlock = async () => {
    if (!userInfo) return;

    setIsAuthenticating(true);
    setStatusMessage('');

    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      setHasHardware(hardware);
      if (!hardware) {
        setStatusMessage('Biometric hardware is unavailable on this device.');
        setStatusType('error');
        setIsAuthenticating(false);
        return;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsEnrolled(enrolled);
      if (!enrolled) {
        setStatusMessage('No biometrics enrolled. Please set up Fingerprint or Face ID in device settings.');
        setStatusType('error');
        setIsAuthenticating(false);
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock YatraWay Confidential Vault',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      if (result.success) {
        setIsUnlocked(true);
        setStatusMessage('Biometric verification succeeded. Vault unlocked.');
        setStatusType('success');
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }
        onToast?.('🔓 Confidential data unlocked!', 'success');
      } else if (result.error === 'user_cancel' || result.error === 'system_cancel') {
        setIsUnlocked(false);
        setStatusMessage('Authentication cancelled. Confidential data remains locked.');
        setStatusType('error');
      } else {
        setIsUnlocked(false);
        setStatusMessage('Biometric authentication failed. Please try again.');
        setStatusType('error');
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        }
      }
    } catch {
      setIsUnlocked(false);
      setStatusMessage('Biometric authentication error occurred.');
      setStatusType('error');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setStatusMessage('Vault locked. Authenticate to view confidential data.');
    setStatusType('neutral');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onToast?.('🔒 Vault locked securely', 'info');
  };

  if (!userInfo) return null;

  const confidentialData = [
    { label: 'Account Number', value: 'YW-8842-9104-3318', icon: 'card-outline' },
    { label: 'Account Balance', value: '₹2,48,750.00', icon: 'wallet-outline' },
    { label: 'Registered Mobile Number', value: '+91 98765 43210', icon: 'call-outline' },
    {
      label: 'Personal Notes',
      value: 'Passport valid until Nov 2030 · Forex Card PIN stored offline · Bali Emergency Backup',
      icon: 'document-text-outline',
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View style={[styles.lockIconCircle, isUnlocked && styles.lockIconCircleOpen]}>
            <Ionicons
              name={isUnlocked ? 'lock-open' : 'lock-closed'}
              size={18}
              color={isUnlocked ? COLORS.green : COLORS.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Confidential Data Vault</Text>
            <Text style={styles.emailSub} numberOfLines={1}>
              {userInfo.email || 'ananya@example.com'}
            </Text>
          </View>
        </View>

        {/* Auth Status Badge */}
        <View style={[styles.statusBadge, isUnlocked ? styles.badgeUnlocked : styles.badgeLocked]}>
          <View style={[styles.statusDot, { backgroundColor: isUnlocked ? COLORS.green : COLORS.red }]} />
          <Text style={[styles.statusText, { color: isUnlocked ? '#15803D' : '#B91C1C' }]}>
            {isUnlocked ? 'Unlocked' : 'Locked'}
          </Text>
        </View>
      </View>

      {/* Biometric Capability Pills (Bonus: distinct icons for Fingerprint & Face ID) */}
      <View style={styles.capRow}>
        <View style={styles.capPill}>
          <Ionicons
            name={supportsFace && !supportsFingerprint ? 'scan-outline' : 'finger-print'}
            size={14}
            color={COLORS.primaryLight}
          />
          <Text style={styles.capText}>{getSupportedLabel()}</Text>
        </View>

        {supportsFace && supportsFingerprint && (
          <View style={styles.capPill}>
            <Ionicons name="scan-outline" size={14} color={COLORS.primaryLight} />
            <Text style={styles.capText}>Face ID Ready</Text>
          </View>
        )}

        <View style={styles.capPill}>
          <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.primaryLight} />
          <Text style={styles.capText}>
            {SECURITY_LEVEL_LABELS[enrolledLevel] || 'Not Enrolled'}
          </Text>
        </View>
      </View>

      {/* Status / Error Feedback Message */}
      {statusMessage ? (
        <View
          style={[
            styles.msgBox,
            statusType === 'error'
              ? styles.msgError
              : statusType === 'success'
              ? styles.msgSuccess
              : styles.msgNeutral,
          ]}
        >
          <Ionicons
            name={
              statusType === 'error'
                ? 'alert-circle'
                : statusType === 'success'
                ? 'checkmark-circle'
                : 'information-circle'
            }
            size={16}
            color={
              statusType === 'error'
                ? '#FCA5A5'
                : statusType === 'success'
                ? '#86EFAC'
                : COLORS.primaryLight
            }
          />
          <Text style={styles.msgText}>{statusMessage}</Text>
        </View>
      ) : null}

      {/* Vault Body: Locked vs Unlocked */}
      {!isUnlocked ? (
        <View style={styles.lockedBox}>
          <Ionicons name="shield-half-outline" size={30} color="rgba(255,255,255,0.45)" />
          <Text style={styles.lockedTitle}>Protected Information Hidden</Text>
          <Text style={styles.lockedDesc}>
            Authenticate with {supportsFace ? 'Face ID' : 'Fingerprint'} to reveal Account Number,
            Balance, Mobile Number & Personal Notes.
          </Text>

          <TouchableOpacity
            style={[styles.unlockBtn, isAuthenticating && { opacity: 0.75 }]}
            onPress={handleUnlock}
            disabled={isAuthenticating}
            activeOpacity={0.85}
          >
            {isAuthenticating ? (
              <>
                <ActivityIndicator size="small" color={COLORS.bgDark} />
                <Text style={styles.unlockBtnText}>Verifying Biometrics...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name={supportsFace && !supportsFingerprint ? 'scan-outline' : 'finger-print'}
                  size={18}
                  color={COLORS.bgDark}
                />
                <Text style={styles.unlockBtnText}>Unlock My Data</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.unlockedBox}>
          {confidentialData.map((item) => (
            <View key={item.label} style={styles.dataRow}>
              <View style={styles.dataIcon}>
                <Ionicons name={item.icon} size={16} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.dataLabel}>{item.label}</Text>
                <Text style={styles.dataValue}>{item.value}</Text>
              </View>
            </View>
          ))}

          <TouchableOpacity style={styles.lockBtn} onPress={handleLock} activeOpacity={0.85}>
            <Ionicons name="lock-closed" size={16} color="#FFFFFF" />
            <Text style={styles.lockBtnText}>Lock My Data</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgDark,
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(212,168,67,0.28)',
    ...SHADOW.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  lockIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(212,168,67,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIconCircleOpen: {
    backgroundColor: 'rgba(34,197,94,0.16)',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  emailSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  badgeLocked: {
    backgroundColor: '#FEE2E2',
  },
  badgeUnlocked: {
    backgroundColor: '#DCFCE7',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  capRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  capPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  capText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  msgBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
  },
  msgError: {
    backgroundColor: 'rgba(239,68,68,0.18)',
  },
  msgSuccess: {
    backgroundColor: 'rgba(34,197,94,0.18)',
  },
  msgNeutral: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  msgText: {
    flex: 1,
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  lockedBox: {
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  lockedTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 8,
  },
  lockedDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  unlockBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    width: '100%',
  },
  unlockBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.bgDark,
  },
  unlockedBox: {
    marginTop: 14,
    gap: 10,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  dataIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(212,168,67,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dataLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  dataValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
    lineHeight: 19,
  },
  lockBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239,68,68,0.85)',
    paddingVertical: 12,
    borderRadius: 12,
  },
  lockBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
