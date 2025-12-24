import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchStyles from '../assets/style/search.module.scss';
import SearchHistoryCard from './SearchHIstoryCard';

const Search = ({ isOpen, onClose, allTitles = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [tab, setTab] = useState('titles');
    const modalRef = useRef(null);
    const navigate = useNavigate();

    // список из 9 категорий
    const fixedCategories = [
        'Kami', 'Yōkai', 'Yūrei', 'Oni', 'Shichifukujin', 
        'Seijū', 'Seirei', 'Kaibutsu', 'Eiyū'
    ];

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (isOpen && modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const handleSearch = (e) => {
        setSearchQuery(e.target.value);
    };

    // фильтрация данных без имитаций
    const getFilteredResults = () => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return [];

        if (tab === 'titles') {
            return allTitles.filter(item => 
                item.title.toLowerCase().includes(query)
            );
        } else {
            // поиск только по 9 существующим категориям
            return allTitles.filter(item => {
                const itemCat = item.category || '';
                const isMatch = itemCat.toLowerCase().includes(query);
                const isFixed = fixedCategories.some(cat => cat.toLowerCase() === query);
                return isMatch && isFixed;
            });
        }
    };

    const results = getFilteredResults();

    return (
        <div className={SearchStyles.searchOverlay} onClick={onClose}>
            <div className={SearchStyles.searchModal} ref={modalRef} onClick={(e) => e.stopPropagation()}>

                <div className={SearchStyles.modalTopBar}>
                    <div className={SearchStyles.modalSearchBox}>
                        <img
                            src="/assets/img/svg/search.svg"
                            alt=""
                            className={SearchStyles.modalSearchIcon}
                        />

                        <input
                            type="text"
                            className={SearchStyles.modalSearchInput}
                            placeholder={tab === 'titles' ? "поиск по названию" : "поиск по категориям (Kami, Oni...)"}
                            autoFocus
                            value={searchQuery}
                            onChange={handleSearch}
                        />
                    </div>

                    <img
                        src="/assets/img/svg/close.svg"
                        alt="закрыть"
                        className={SearchStyles.closeModal}
                        onClick={onClose}
                    />
                </div>
                <div className={SearchStyles.modalTabs}>
                    <div
                        className={`${SearchStyles.tab} ${tab === 'titles' ? SearchStyles.active : ''}`}
                        onClick={() => { setTab('titles'); setSearchQuery(''); }}
                    >
                        тайтлы
                    </div>

                    <div
                        className={`${SearchStyles.tab} ${tab === 'categories' ? SearchStyles.active : ''}`}
                        onClick={() => { setTab('categories'); setSearchQuery(''); }}
                    >
                        категории
                    </div>
                </div>

                <div className={SearchStyles.modalContent}>
                    <div className={SearchStyles.resultsList}>
                        {searchQuery.trim() === '' ? (
                            <p className={SearchStyles.modalPlaceholder}>начните вводить текст...</p>
                        ) : results.length > 0 ? (
                            results.map(item => (
                                <SearchHistoryCard 
                                    key={item.id}
                                    id={item.id}
                                    img={item.img || item.image}
                                    title={item.title}
                                    status={item.status || "в каталоге"}
                                    category={item.category}
                                />
                            ))
                        ) : (
                            <p className={SearchStyles.modalPlaceholder}>ничего не найдено</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Search;