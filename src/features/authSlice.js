
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:5000/api/user";

// регистрация
export const registerUser = createAsyncThunk(
    "auth/registration",
    async ({ firstName, lastName, email, password, avatar }, { rejectWithValue }) => {
        try {
            const response = await fetch(`${API_URL}/registration`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ firstName, lastName, email, password, avatar })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Ошибка при регистрации");
            }

            localStorage.setItem("token", data.token);
            return data;

        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        token: localStorage.getItem("token") || null,
        error: null,
        loading: false
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.error = null;
            localStorage.removeItem("token");
        },
    },
    extraReducers: (builder) => {
        builder.addCase(registerUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        }).addCase(registerUser.fulfilled, (state, action) => {
            state.loading = false;
            state.token = action.payload.token;
            state.user = action.payload.user;
        }).addCase(registerUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || action.error.message;
        });
    }
});

export default authSlice.reducer;
