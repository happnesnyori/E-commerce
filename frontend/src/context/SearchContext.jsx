import { createContext, useContext, useState } from 'react';

const SearchContext = createContext();

export function SearchProvider({ children }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const openSearch = () => { setIsSearchOpen(true); };
  const closeSearch = () => { setIsSearchOpen(false); setSearchQuery(''); };

  return (
    <SearchContext.Provider value={{ isSearchOpen, searchQuery, setSearchQuery, openSearch, closeSearch }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);
  if (!context) throw new Error('useSearch must be used within SearchProvider');
  return context;
}
