import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async (params = {}, signal) => {
    const { q = '', page = 1, limit = 20 } = params;
    const queryParams = new URLSearchParams({ q, page: page.toString(), limit: limit.toString() });
    
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch(`/api/items?${queryParams}`, { signal });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      
      const json = await res.json();
      setItems(json.items || json); // Handle both old and new response format
      
      if (json.pagination) {
        setPagination(json.pagination);
      }
      
      return json;
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
        throw err;
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  return (
    <DataContext.Provider value={{ items, pagination, loading, error, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);