import { createContext, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY } from '@/services/api';
import { authService } from '@/services/authService';

const AuthContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    id: user._id || user.id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const fetchedUser = await authService.getMe();
        if (active) {
          setUser(normalizeUser(fetchedUser));
        }
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateSession();

    const handleUnauthorized = () => {
      setUser(null);
      setIsLoading(false);
    };

    window.addEventListener('wanderlust:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('wanderlust:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async ({ email, password }) => {
    const { user: loggedInUser, token } = await authService.login({
      email: email.trim().toLowerCase(),
      password,
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    const normalized = normalizeUser(loggedInUser);
    setUser(normalized);
    return normalized;
  };

  const register = async ({ name, email, password, role = 'guest' }) => {
    const { user: createdUser, token } = await authService.register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    const normalized = normalizeUser(createdUser);
    setUser(normalized);
    return normalized;
  };

  const updateProfile = async (updates) => {
    const updatedUser = await authService.updateProfile(updates);
    const normalized = normalizeUser(updatedUser);
    setUser(normalized);
    return normalized;
  };

  const changePassword = async ({ currentPassword, newPassword }) => {
    const { user: updatedUser, token } = await authService.changePassword({
      currentPassword,
      newPassword,
    });
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    const normalized = normalizeUser(updatedUser);
    setUser(normalized);
    return normalized;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if server is unreachable
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isHost: user?.role === 'host',
        login,
        register,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
