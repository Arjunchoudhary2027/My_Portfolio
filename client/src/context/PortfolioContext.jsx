import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { publicApi } from '../services/endpoints';
import { errorMessage } from '../services/api';
import { useTheme } from './ThemeContext';

const PortfolioContext = createContext(null);
export const usePortfolio = () => useContext(PortfolioContext);

export function PortfolioProvider({ children }) {
  const { applyDefault } = useTheme();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.portfolio();
      setData(res.data);
      applyDefault(res.data.settings?.defaultTheme);
    } catch (err) {
      setError(errorMessage(err, 'We could not load the portfolio.'));
    } finally {
      setLoading(false);
    }
  }, [applyDefault]);

  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => ({ data, loading, error, reload: load }), [data, loading, error, load]);
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
