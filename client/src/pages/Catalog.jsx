import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Search from '../components/Search';
import TitleCard from '../components/TitleCard';

import CatalogStyles from '../assets/style/catalog.module.scss';

const Catalog = () => {
    const navigate = useNavigate();
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [titles, setTitles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchAndSortTitles = async () => {
            try {
                const res = await fetch('/api/titles');
                if (res.ok) {
                    let data = await res.json();
                    
                    data.sort((a, b) => {
                        const rateA = a.rating || 0;
                        const rateB = b.rating || 0;
                        return rateB - rateA;
                    });
                    setTitles(data);
                }
            } catch (e) {
                // Ошибка обрабатывается молча, консоль остается чистой
            } finally {
                setLoading(false);
            }
        };
        fetchAndSortTitles();
    }, []);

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
        <div className={CatalogStyles.bodyWrapper}>
            <Search
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                currentQuery={searchQuery}
                onQueryChange={e => setSearchQuery(e.target.value)}
                searchResults={searchResults}
                onResultSelect={handleResultSelect}
            />

            <main className={CatalogStyles.catalogContainer}>
                <h1 className={CatalogStyles.catalogTitle}>Каталог</h1>

                <div
                    className={CatalogStyles.searchBar}
                    onClick={() => setIsSearchOpen(true)}
                >
                    <div className={CatalogStyles.searchIcon}>
                        <img 
                            src="/assets/img/svg/search.svg" 
                            alt="search" 
                            width="16" 
                            height="16" 
                            className={CatalogStyles.searchIconImage} 
                        />
                    </div>

                    <input
                        type="text"
                        className={CatalogStyles.searchInput}
                        placeholder="Поиск по названию или жанру..."
                        readOnly
                    />
                </div>

                <div className={CatalogStyles.cardGrid}>
                    {loading ? (
                        <p className={CatalogStyles.loadingMessage}>загрузка каталога...</p>
                    ) : titles.length === 0 ? (
                        <p className={CatalogStyles.emptyMessage}>каталог пуст</p>
                    ) : (
                        titles.map((item) => (
                            <TitleCard key={item.id} data={item} />
                        ))
                    )}
                </div>
            </main>
        </div>
    );
};

export default Catalog;