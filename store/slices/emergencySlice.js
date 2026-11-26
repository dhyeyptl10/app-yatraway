import { createSlice } from '@reduxjs/toolkit';

const emergencySlice = createSlice({
  name: 'emergency',
  initialState: {
    contacts: [],
    sosActive: false,
  },
  reducers: {
    addContact: (state, action) => {
      state.contacts.push({ ...action.payload, id: Date.now().toString(), initial: action.payload.name[0].toUpperCase() });
    },
    removeContact: (state, action) => {
      state.contacts = state.contacts.filter(c => c.id !== action.payload);
    },
    updateContact: (state, action) => {
      const idx = state.contacts.findIndex(c => c.id === action.payload.id);
      if (idx !== -1) state.contacts[idx] = { ...state.contacts[idx], ...action.payload };
    },
    setSosActive: (state, action) => { state.sosActive = action.payload; },
  },
});

export const { addContact, removeContact, updateContact, setSosActive } = emergencySlice.actions;
export default emergencySlice.reducer;
