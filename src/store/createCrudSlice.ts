import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/axios";
import { ApiResponse } from "@/interfaces";
import { getErrorMessage } from "@/utils/getError";

export interface CrudState<T> {
  items: T[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}

type Params = Record<string, string | number | boolean>;
type Body = Record<string, unknown>;

export function createCrudSlice<T extends { _id: string }>(name: string, endpoint: string) {
  const initialState: CrudState<T> = { items: [], loading: false, saving: false, error: null };

  const fetchAll = createAsyncThunk<T[], Params | undefined, { rejectValue: string }>(
    `${name}/fetchAll`,
    async (params, { rejectWithValue }) => {
      try {
        const { data } = await api.get<ApiResponse<T[]>>(endpoint, { params });
        return data.data;
      } catch (error) {
        return rejectWithValue(getErrorMessage(error));
      }
    }
  );

  const createOne = createAsyncThunk<T, Body, { rejectValue: string }>(
    `${name}/createOne`,
    async (body, { rejectWithValue }) => {
      try {
        const { data } = await api.post<ApiResponse<T>>(endpoint, body);
        return data.data;
      } catch (error) {
        return rejectWithValue(getErrorMessage(error));
      }
    }
  );

  const updateOne = createAsyncThunk<T, { id: string; body: Body }, { rejectValue: string }>(
    `${name}/updateOne`,
    async ({ id, body }, { rejectWithValue }) => {
      try {
        const { data } = await api.put<ApiResponse<T>>(`${endpoint}/${id}`, body);
        return data.data;
      } catch (error) {
        return rejectWithValue(getErrorMessage(error));
      }
    }
  );

  const deleteOne = createAsyncThunk<string, string, { rejectValue: string }>(
    `${name}/deleteOne`,
    async (id, { rejectWithValue }) => {
      try {
        await api.delete(`${endpoint}/${id}`);
        return id;
      } catch (error) {
        return rejectWithValue(getErrorMessage(error));
      }
    }
  );

  const slice = createSlice({
    name,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAll.pending, (state) => {
          const s = state as CrudState<T>;
          s.loading = true;
          s.error = null;
        })
        .addCase(fetchAll.fulfilled, (state, action) => {
          const s = state as CrudState<T>;
          s.loading = false;
          s.items = action.payload;
        })
        .addCase(fetchAll.rejected, (state, action) => {
          const s = state as CrudState<T>;
          s.loading = false;
          s.error = action.payload ?? "Failed to load";
        })
        .addCase(createOne.pending, (state) => {
          (state as CrudState<T>).saving = true;
        })
        .addCase(createOne.fulfilled, (state, action) => {
          const s = state as CrudState<T>;
          s.saving = false;
          s.items = [action.payload, ...s.items];
        })
        .addCase(createOne.rejected, (state) => {
          (state as CrudState<T>).saving = false;
        })
        .addCase(updateOne.pending, (state) => {
          (state as CrudState<T>).saving = true;
        })
        .addCase(updateOne.fulfilled, (state, action) => {
          const s = state as CrudState<T>;
          s.saving = false;
          s.items = s.items.map((item) => (item._id === action.payload._id ? action.payload : item));
        })
        .addCase(updateOne.rejected, (state) => {
          (state as CrudState<T>).saving = false;
        })
        .addCase(deleteOne.fulfilled, (state, action) => {
          const s = state as CrudState<T>;
          s.items = s.items.filter((item) => item._id !== action.payload);
        });
    }
  });

  return { reducer: slice.reducer, fetchAll, createOne, updateOne, deleteOne };
}

export type CrudSlice<T extends { _id: string }> = ReturnType<typeof createCrudSlice<T>>;
