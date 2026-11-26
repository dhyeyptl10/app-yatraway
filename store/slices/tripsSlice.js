import { createSlice } from '@reduxjs/toolkit';
import { TRIPS } from '../../constants/data';

const tripsSlice = createSlice({
  name: 'trips',
  initialState: { items: TRIPS, loading: false, error: null },
  reducers: {
    addTrip: (state, action) => { state.items.unshift(action.payload); },
    deleteTrip: (state, action) => { state.items = state.items.filter(t => t._id !== action.payload); },
    updateTrip: (state, action) => {
      const idx = state.items.findIndex(t => t._id === action.payload._id);
      if (idx !== -1) state.items[idx] = action.payload;
    },
  },
});

export const { addTrip, deleteTrip, updateTrip } = tripsSlice.actions;
export default tripsSlice.reducer;
