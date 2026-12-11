import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  cartOpen: boolean;
  sidebarOpen: boolean;
}

const initialState: UiState = { cartOpen: false, sidebarOpen: false };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.cartOpen = action.payload;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    }
  }
});

export const { setCartOpen, setSidebarOpen } = uiSlice.actions;
export default uiSlice.reducer;
