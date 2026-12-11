import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/axios";
import { ApiResponse, INotification } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";

interface NotificationState {
  items: INotification[];
  unread: number;
  loading: boolean;
}

const initialState: NotificationState = { items: [], unread: 0, loading: false };

type Reject = { rejectValue: string };

export const fetchNotifications = createAsyncThunk<{ items: INotification[]; unread: number }, void, Reject>(
  "notifications/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get<ApiResponse<{ items: INotification[]; unread: number }>>("/notifications");
      return data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const markRead = createAsyncThunk<string, string, Reject>("notifications/read", async (id, { rejectWithValue }) => {
  try {
    await api.patch(`/notifications/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const markAllRead = createAsyncThunk<void, void, Reject>("notifications/readAll", async (_, { rejectWithValue }) => {
  try {
    await api.patch("/notifications/read-all");
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    resetNotifications: () => initialState
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.unread = action.payload.unread;
      })
      .addCase(fetchNotifications.rejected, (state) => {
        state.loading = false;
      })
      .addCase(markRead.fulfilled, (state, action) => {
        const target = state.items.find((item) => item._id === action.payload);
        if (target && !target.isRead) {
          target.isRead = true;
          state.unread = Math.max(0, state.unread - 1);
        }
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.items.forEach((item) => {
          item.isRead = true;
        });
        state.unread = 0;
      });
  }
});

export const { resetNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
