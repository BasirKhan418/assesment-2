import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

function Items() {
  const { items, pagination, loading, error, fetchItems } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounced fetch function
  const debouncedFetch = useCallback((query, page) => {
    const abortController = new AbortController();
    
    const timer = setTimeout(() => {
      fetchItems({ q: query, page, limit: 4 }, abortController.signal).catch(err => {
        if (err.name !== 'AbortError') {
          console.error('Fetch error:', err);
        }
      });
    }, 300); // 300ms debounce

    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [fetchItems]);

  // Initial load
  useEffect(() => {
    const abortController = new AbortController();

    fetchItems({ page: 1, limit: 100 }, abortController.signal).catch(err => {
      if (err.name !== 'AbortError') {
        console.error('Fetch error:', err);
      }
    });

    return () => {
      abortController.abort();
    };
  }, [fetchItems]);

  // Handle search and pagination changes
  useEffect(() => {
    return debouncedFetch(searchQuery, currentPage);
  }, [searchQuery, currentPage, debouncedFetch]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page on new search
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < pagination.totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', minHeight: '100vh' }}>
      <h1>Items</h1>
      
      {/* Search Bar */}
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search items..."
          value={searchQuery}
          onChange={handleSearchChange}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px'
          }}
          aria-label="Search items"
        />
      </div>

      {/* Error State */}
      {error && (
        <div style={{ color: 'red', padding: '10px', marginBottom: '10px', border: '1px solid red', borderRadius: '4px' }}>
          Error: {error}
        </div>
      )}

      {/* Loading State */}
      {loading && <p>Loading...</p>}

      {/* Items List with CSS-based smooth scrolling */}
      {!loading && items.length > 0 && (
        <>
          <div style={{ 
            maxHeight: '500px', 
            overflowY: 'auto', 
            border: '1px solid #ddd', 
            borderRadius: '4px',
            WebkitOverflowScrolling: 'touch', // Smooth scrolling on mobile
            scrollBehavior: 'smooth',
            willChange: 'scroll-position' // Performance hint for browser
          }}>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {items.map(item => (
                <li 
                  key={item.id} 
                  style={{ 
                    padding: '12px 16px', 
                    borderBottom: '1px solid #eee',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <Link 
                    to={'/items/' + item.id} 
                    style={{ 
                      fontSize: '16px', 
                      textDecoration: 'none', 
                      color: '#0066cc',
                      display: 'block'
                    }}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Pagination Info */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              Showing {(currentPage - 1) * pagination.limit + 1}-{Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} items
            </div>
            
            {/* Pagination Controls */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1 || loading}
                style={{
                  padding: '8px 16px',
                  cursor: currentPage === 1 || loading ? 'not-allowed' : 'pointer',
                  opacity: currentPage === 1 || loading ? 0.5 : 1
                }}
              >
                Previous
              </button>
              
              <span style={{ padding: '8px 16px', border: '1px solid #ccc', borderRadius: '4px' }}>
                Page {currentPage} of {pagination.totalPages}
              </span>
              
              <button
                onClick={handleNextPage}
                disabled={currentPage === pagination.totalPages || loading}
                style={{
                  padding: '8px 16px',
                  cursor: currentPage === pagination.totalPages || loading ? 'not-allowed' : 'pointer',
                  opacity: currentPage === pagination.totalPages || loading ? 0.5 : 1
                }}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {/* No Results */}
      {!loading && items.length === 0 && (
        <p>No items found{searchQuery ? ` for "${searchQuery}"` : ''}.</p>
      )}
    </div>
  );
}

export default Items;