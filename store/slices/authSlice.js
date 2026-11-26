import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { DEMO_USER } from '../../constants/data';

const TOKEN_KEY = 'yatraway_auth_token';

async function saveToken(token) {
  if (Platform.OS !== 'web') {
    await SecureStore.setItemAsync(TOKEN_KEY, token).catch(() => {});
  }
}

async function clearToken() {
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
  }
}

export const loginDemo = createAsyncThunk('auth/loginDemo', async () => {
  await AsyncStorage.setItem('userInfo', JSON.stringify(DEMO_USER));
  await saveToken('demo-secure-jwt-token-yatraway');
  return DEMO_USER;
});

export const login = createAsyncThunk('auth/login', async ({ email, password }, thunkAPI) => {
  try {
    if (email.toLowerCase() === 'ananya@example.com' || email.toLowerCase().includes('demo')) {
      await AsyncStorage.setItem('userInfo', JSON.stringify(DEMO_USER));
      await saveToken('demo-secure-jwt-token-yatraway');
      return DEMO_USER;
    }
    const user = {
      id: Date.now().toString(),
      name: email.split('@')[0],
      email,
      avatar: DEMO_USER.avatar,
      bio: 'Explorer & moment collector.',
      location: 'India',
    };
    await AsyncStorage.setItem('userInfo', JSON.stringify(user));
    await saveToken(`jwt-${user.id}`);
    return user;
  } catch (err) {
    return thunkAPI.rejectWithValue('Login failed. Please try again.');
  }
});

export const register = createAsyncThunk('auth/register', async ({ name, email, password }, thunkAPI) => {
  try {
    const user = {
      id: Date.now().toString(),
      name,
      email,
      avatar: DEMO_USER.avatar,
      bio: 'Ready for the next adventure.',
      location: 'India',
    };
    await AsyncStorage.setItem('userInfo', JSON.stringify(user));
    await saveToken(`jwt-${user.id}`);
    return user;
  } catch (err) {
    return thunkAPI.rejectWithValue('Registration failed. Please try again.');
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (data, thunkAPI) => {
  const state = thunkAPI.getState();
  const updated = { ...state.auth.userInfo, ...data };
  await AsyncStorage.setItem('userInfo', JSON.stringify(updated));
  return updated;
});

export const restoreUser = createAsyncThunk('auth/restoreUser', async () => {
  const json = await AsyncStorage.getItem('userInfo');
  return json ? JSON.parse(json) : null;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { userInfo: null, loading: false, error: null },
  reducers: {
    logout: (state) => {
      AsyncStorage.removeItem('userInfo');
      clearToken();
      state.userInfo = null;
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; };
    const fulfilled = (state, action) => { state.loading = false; state.userInfo = action.payload; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };
    builder
      .addCase(loginDemo.pending, pending).addCase(loginDemo.fulfilled, fulfilled)
      .addCase(login.pending, pending).addCase(login.fulfilled, fulfilled).addCase(login.rejected, rejected)
      .addCase(register.pending, pending).addCase(register.fulfilled, fulfilled).addCase(register.rejected, rejected)
      .addCase(updateProfile.fulfilled, fulfilled)
      .addCase(restoreUser.fulfilled, (state, action) => { state.userInfo = action.payload; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
