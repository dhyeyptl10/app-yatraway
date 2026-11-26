import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { restoreUser } from '../store/slices/authSlice';
import { COLORS } from '../constants/theme';

export default function Index() {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(restoreUser()).then((action) => {
      if (action.payload) {
        router.replace('/(tabs)');
      } else {
        router.replace('/auth/login');
      }
    });
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgDark, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}
