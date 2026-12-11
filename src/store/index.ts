import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "@/store/slices/cartSlice";
import notificationReducer from "@/store/slices/notificationSlice";
import uiReducer from "@/store/slices/uiSlice";
import { areaSlice, categorySlice, optionSlice, productSlice, sliderSlice } from "@/store/slices/catalogSlices";

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    notifications: notificationReducer,
    ui: uiReducer,
    sliders: sliderSlice.reducer,
    categories: categorySlice.reducer,
    options: optionSlice.reducer,
    products: productSlice.reducer,
    areas: areaSlice.reducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
