import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { authService } from '../services/auth.service';
import type { User } from '../types/auth.types';

interface Props {
  children: React.ReactNode;
}

// vibr-api tidak menyediakan /auth/me. Untuk verifikasi sesi, kita simpan
// cached user di localStorage saat login/register, lalu baca ulang saat app
// start. Token tetap di localStorage['accessToken'].
const USER_KEY = 'vibr.user';

function readCachedUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      setUser(readCachedUser());
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    setUser(response.user);
  };

  const register = async (name: string, email: string, password: string) => {
    await authService.register({ name, email, password });
  };

  const logout = () => {
    authService.logout();
    localStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
