import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Search from '../components/Search';
import TitleCard from '../components/TitleCard';

import CatalogStyles from '../assets/style/catalog.module.scss';

const CategoryCatalog = () => {
  const { category } = useParams();
  const navigate = useNavigate();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [titles, setTitles] = useState([]);
  const [pageTitle, setPageTitle] = useState('Каталог');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchAndFilter = async () => {
      setIsLoading(true);
      const currentCategory = category || 'all';

      setPageTitle(currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1));

      try {
        const res = await fetch(`/api/titles/category/${currentCategory}`);
        if (res.ok) {
          let data = await res.json();
          data.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          setTitles(data);
        } else {
          setTitles([]);
        }
      } catch (e) {
        console.error('Ошибка загрузки категории');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAndFilter();
  }, [category]);

  const searchResults = titles.filter(item => {
    const query = searchQuery.toLowerCase();
    const titleMatch = item.title?.toLowerCase().includes(query);
    const categoryMatch = item.category?.toLowerCase().includes(query);
    return titleMatch || categoryMatch;
  });

  const handleResultSelect = (item) => {
    navigate(`/view-reading/${item.id}`);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <div className={CatalogStyles.bodyWrapper}> {/* Добавлена обертка для фона */}
      <Search
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        currentQuery={searchQuery}
        onQueryChange={e => setSearchQuery(e.target.value)}
        searchResults={searchResults}
        onResultSelect={handleResultSelect}
      />

      <main className={CatalogStyles.catalogContainer}>
        <h1 className={CatalogStyles.catalogTitle}>{pageTitle}</h1>

        <div className={CatalogStyles.searchBar} onClick={() => setIsSearchOpen(true)}>
          <div className={CatalogStyles.searchIcon}>
            <img
              src="/assets/img/svg/search.svg"
              alt="search"
              className={CatalogStyles.searchIconImage}
            />
          </div>

          <input
            type="text"
            className={CatalogStyles.searchInput} // Добавлен класс для стилизации инпута
            placeholder="Поиск по названию..."
            readOnly
          />
        </div>

        <div className={CatalogStyles.cardGrid}>
          {isLoading && <p className={CatalogStyles.loadingMessage}>загрузка тайтлов...</p>}

          {!isLoading && titles.length > 0 ? (
            titles.map((item) => (
              <TitleCard key={item.id} data={item} />
            ))
          ) : !isLoading && (
            <p className={CatalogStyles.emptyMessage}>в этой категории пока пусто...</p>
          )}
        </div>
      </main>
    </div>
  );
};

export default CategoryCatalog;