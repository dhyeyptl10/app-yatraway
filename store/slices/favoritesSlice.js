import { createSlice } from '@reduxjs/toolkit';
import { DESTINATIONS } from '../../constants/data';

const favSlice = createSlice({
  name: 'favorites',
  initialState: { ids: [] },
  reducers: {
    toggleFav: (state, action) => {
      const id = action.payload;
      if (state.ids.includes(id)) state.ids = state.ids.filter(i => i !== id);
      else state.ids.push(id);
    },
  },
});

export const { toggleFav } = favSlice.actions;
export default favSlice.reducer;
