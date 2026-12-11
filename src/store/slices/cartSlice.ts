import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/axios";
import { ApiResponse, ICart, ICartItem } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";

interface CartState {
  items: ICartItem[];
  loading: boolean;
  busy: boolean;
}

interface AddPayload {
  productId: string;
  sizeLabel: string;
  optionIds: string[];
  quantity: number;
}

const initialState: CartState = { items: [], loading: false, busy: false };

type Reject = { rejectValue: string };

export const fetchCart = createAsyncThunk<ICart, void, Reject>("cart/fetch", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get<ApiResponse<ICart>>("/cart");
    return data.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const addToCart = createAsyncThunk<ICart, AddPayload, Reject>("cart/add", async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post<ApiResponse<ICart>>("/cart", body);
    return data.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const updateQuantity = createAsyncThunk<ICart, { itemId: string; quantity: number }, Reject>(
  "cart/update",
  async (body, { rejectWithValue }) => {
    try {
      const { data } = await api.put<ApiResponse<ICart>>("/cart", body);
      return data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const removeFromCart = createAsyncThunk<ICart, string, Reject>("cart/remove", async (itemId, { rejectWithValue }) => {
  try {
    const { data } = await api.delete<ApiResponse<ICart>>(`/cart/${itemId}`);
    return data.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const clearCart = createAsyncThunk<ICart, void, Reject>("cart/clear", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.delete<ApiResponse<ICart>>("/cart");
    return data.data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    resetCart: () => initialState
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCart.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchCart.fulfilled, (state, action) => {
      state.loading = false;
      state.items = action.payload.items;
    });
    builder.addCase(fetchCart.rejected, (state) => {
      state.loading = false;
    });
    [addToCart, updateQuantity, removeFromCart, clearCart].forEach((thunk) => {
      builder.addCase(thunk.pending, (state) => {
        state.busy = true;
      });
      builder.addCase(thunk.fulfilled, (state, action) => {
        state.busy = false;
        state.items = (action.payload as ICart).items;
      });
      builder.addCase(thunk.rejected, (state) => {
        state.busy = false;
      });
    });
  }
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
