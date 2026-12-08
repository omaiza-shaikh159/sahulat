import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // restore the session from the saved token
  useEffect(() => {
    if (!getToken()) { setLoading(false); return; }
    api.get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const start = ({ token, user }) => { setToken(token); setUser(user); return user; };
  const login = async (email, password) => start((await api.post('/auth/login', { email, password })).data);
  const register = async (payload) => start((await api.post('/auth/register', payload)).data);
  const logout = () => { setToken(null); setUser(null); };
  const refresh = async () => { const { data } = await api.get('/auth/me'); setUser(data); };

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
