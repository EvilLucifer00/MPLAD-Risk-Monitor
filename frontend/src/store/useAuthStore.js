import { create } from 'zustand';
import { authApi } from '../api/auth';
import { clearPersistedQueryCache } from '../queryClient';

const TOKEN_KEY = 'mplads_auth_token';
const ROLE_KEY = 'mplads_auth_role';
const USER_KEY = 'mplads_auth_user';

let inFlightValidationPromise = null;

function getStorage() {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return window.localStorage;
  }
  return null;
}

/**
 * Zustand Store for Authentication and User Session.
 * Persists auth token, role, and profile in localStorage.
 */
export const useAuthStore = create((set, get) => ({
  token: getStorage()?.getItem(TOKEN_KEY) || null,
  role: getStorage()?.getItem(ROLE_KEY) || null, // 'MP' | 'DM'
  user: (() => {
    try {
      const stored = getStorage()?.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })(),
  isLoading: false,
  error: null,

  setAuth: (token, role, user) => {
    const storage = getStorage();
    if (storage) {
      if (token) storage.setItem(TOKEN_KEY, token);
      else storage.removeItem(TOKEN_KEY);

      if (role) storage.setItem(ROLE_KEY, role);
      else storage.removeItem(ROLE_KEY);

      if (user) storage.setItem(USER_KEY, JSON.stringify(user));
      else storage.removeItem(USER_KEY);
    }
    clearPersistedQueryCache();

    set({ token, role, user, error: null });
  },

  setUser: (user) => {
    const storage = getStorage();
    if (storage) {
      if (user) storage.setItem(USER_KEY, JSON.stringify(user));
      else storage.removeItem(USER_KEY);
    }
    set({ user });
  },

  logout: () => {
    const storage = getStorage();
    clearPersistedQueryCache();
    if (storage) {
      storage.removeItem(TOKEN_KEY);
      storage.removeItem(ROLE_KEY);
      storage.removeItem(USER_KEY);
    }
    set({ token: null, role: null, user: null, error: null });
  },

  /**
   * Validates stored token with backend on reload.
   * If valid, updates profile in state; if invalid/expired, clears session.
   * Uses in-flight promise deduplication to prevent duplicate /me calls.
   */
  validateSession: async () => {
    if (inFlightValidationPromise) {
      return inFlightValidationPromise;
    }

    const { token, role } = get();
    if (!token || !role) {
      get().logout();
      return null;
    }

    inFlightValidationPromise = (async () => {
      try {
        let profile = null;
        if (role === 'MP') {
          profile = await authApi.getMpProfile(token);
        } else if (role === 'DM') {
          profile = await authApi.getDmProfile(token);
        }

        if (profile) {
          getStorage()?.setItem(USER_KEY, JSON.stringify(profile));
          set({ user: profile, isLoading: false, error: null });
          return profile;
        } else {
          return get().user;
        }
      } catch (err) {
        if (err && err.message === 'UNAUTHORIZED') {
          get().logout();
          set({ isLoading: false });
          return null;
        }
        // Network timeout / Render cold start: preserve cached authenticated profile
        set({ isLoading: false, error: null });
        return get().user;
      } finally {
        inFlightValidationPromise = null;
      }
    })();

    return inFlightValidationPromise;
  },
}));

