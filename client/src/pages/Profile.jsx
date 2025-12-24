import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom';
import ProfileStyles from '../assets/style/profile.module.scss';

// Импорт компонентов (оставляем как было у тебя)
import SearchHistoryCard from '../components/SearchHIstoryCard'
import CollectionCard from '../components/CollectionCard'
import CommentsCard from '../components/CommentsCard'
import Review from '../components/Review'

// --- ВАЖНО: Твоя заглушка (проверь, что файл именно так называется в папке) ---
const DEFAULT_AVATAR = "../assets/img/svg/account_circle.svg";

// Карточка тайтла (без изменений верстки)
const ProfileTitleCard = ({ data, editing, isSel, onSel }) => {
    return (
        <div
            className={`${ProfileStyles.titleCard} ${isSel ? ProfileStyles.selected : ''} ${editing ? ProfileStyles.editingMode : ''}`}
            onClick={() => editing && onSel(data.id)}
        >
            <div className={ProfileStyles.titleCardImgWrapper}>
                <img src={data.image || data.cover_path} alt={data.title || data.name} loading="lazy" className={ProfileStyles.titleCardImg} />
                {editing && (
                    <div className={`${ProfileStyles.cardCheckbox} ${isSel ? ProfileStyles.checked : ''}`}>
                         <img src={isSel ? "/assets/img/svg/check_white.svg" : "/assets/img/svg/check_unchecked.svg"} alt="" className={ProfileStyles.checkboxIcon} />
                    </div>
                )}
            </div>
            <div className={ProfileStyles.titleCardInfo}>
                <h3 className={ProfileStyles.titleCardTitle}>{data.title || data.name}</h3>
                {data.status && <span style={{fontSize:'12px', color:'#777'}}>{data.status}</span>}
            </div>
        </div>
    )
}

const Profile = () => {
    const { tab } = useParams()
    const navigate = useNavigate()
    const curTab = tab || 'titles'

    // 1. БЕРЕМ ЮЗЕРА СРАЗУ ИЗ ПАМЯТИ (Чтобы не было "Загрузки...")
    const [uData, setUData] = useState(() => {
        const saved = localStorage.getItem('userData');
        return saved ? JSON.parse(saved) : null;
    });

    // Состояния списков
    const [tList, setTList] = useState([])
    const [cList, setCList] = useState([])
    const [cmList, setCmList] = useState([])
    const [rList, setRList] = useState([])
    const [hList, setHList] = useState([])

    // Состояния фильтров
    const [actFilter, setActFilter] = useState('all') 
    const [locSearch, setLocSearch] = useState('')
    const [editing, setEditing] = useState(false)
    const [selIds, setSelIds] = useState([])

    // Модальные окна
    const [movMod, setMovMod] = useState(false)
    const [delMod, setDelMod] = useState(false)
    const [isSearchOpen, setIsSearchOpen] = useState(false)

    // Если юзера нет в памяти — кидаем на логин
    useEffect(() => {
        if (!uData) {
            navigate('/login');
        }
    }, [uData, navigate]);

    // 2. ЗАГРУЗКА ДАННЫХ (ТАЙТЛОВ И Т.Д.)
    // Это происходит уже ПОСЛЕ открытия страницы, пользователь не ждет
    useEffect(() => {
        if (!uData) return;

        const loadContent = async () => {
            try {
                // Грузим только то, что нужно для текущей вкладки
                if (curTab === 'titles') {
                    const res = await fetch(`/api/user/titles?userId=${uData.id}`);
                    if (res.ok) setTList(await res.json());
                } 
                else if (curTab === 'collections') {
                    const res = await fetch(`/api/user/collections?userId=${uData.id}`);
                    if (res.ok) setCList(await res.json());
                }
                else if (curTab === 'comments') {
                    const res = await fetch(`/api/user/comments?userId=${uData.id}`);
                    if (res.ok) setCmList(await res.json());
                }
                else if (curTab === 'reviews') {
                    const res = await fetch(`/api/user/reviews?userId=${uData.id}`);
                    if (res.ok) setRList(await res.json());
                }
                else if (curTab === 'history') {
                    const res = await fetch(`/api/user/history?userId=${uData.id}`);
                    if (res.ok) setHList(await res.json());
                }
            } catch (e) {
                console.error("Ошибка загрузки списка:", e);
                // Ошибку игнорируем, просто будет пустой список
            }
        }

        loadContent();
        
        // Сброс состояний при смене вкладки
        setEditing(false)
        setSelIds([])
        setLocSearch('')
    }, [curTab, uData]); // Зависимость от uData, чтобы не было ошибок

    // Логика фильтрации тайтлов (Твоя логика)
    const visTitles = tList.filter(x => {
        const st = actFilter === 'all' || x.status === actFilter
        const titleName = x.title || x.name || ''; // Защита от null
        const sr = titleName.toLowerCase().includes(locSearch.toLowerCase())
        return st && sr
    })

    const getCnt = (st) => st === 'all' ? tList.length : tList.filter(z => z.status === st).length

    const onCheck = (id) => {
        if (selIds.includes(id)) setSelIds(selIds.filter(x => x !== id))
        else setSelIds([...selIds, id])
    }

    const selAll = () => {
        if (selIds.length === visTitles.length && visTitles.length > 0) setSelIds([])
        else setSelIds(visTitles.map(v => v.id))
    }

    // Если uData нет (на долю секунды перед редиректом), возвращаем null, а не "Загрузку"
    if (!uData) return null;

    // Определяем, нужно ли показывать боковую панель
    const showSidebar = ['titles', 'comments', 'collections'].includes(curTab);

    return (
        <div className={ProfileStyles.profilePageBackground}>
             {/* Панель редактирования */}
             <aside className={`${ProfileStyles.editPanel} ${editing ? ProfileStyles.active : ''}`}>
                <div className={ProfileStyles.editPanelContainer}>
                    <button className={ProfileStyles.editPanelBtnMain} onClick={selAll}>
                        <span className={ProfileStyles.checkMark}>
                            {selIds.length > 0 && <img src="/assets/img/svg/check_white.svg" alt="" className={ProfileStyles.checkMarkIcon} />}
                        </span>
                        Выбрано <span className={ProfileStyles.selectedCount}>{selIds.length}</span>
                    </button>
                    <div className={ProfileStyles.editPanelActions}>
                        <button className={`${ProfileStyles.editPanelBtn} ${selIds.length === 0 ? ProfileStyles.disabledAction : ''}`} onClick={() => setMovMod(true)}>Переместить</button>
                        <button className={`${ProfileStyles.editPanelBtn} ${ProfileStyles.deleteBtn} ${selIds.length === 0 ? ProfileStyles.disabledAction : ''}`} onClick={() => setDelMod(true)}>Удалить</button>
                        <button className={ProfileStyles.editPanelClose} onClick={() => setEditing(false)}>
                            <img src="/assets/img/svg/close.svg" alt="" className={ProfileStyles.closeIcon} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Шапка профиля */}
            <header className={ProfileStyles.profileHeaderCard}>
                <section className={ProfileStyles.profileHeader}>
                    <div className={ProfileStyles.profileHeaderLeft}>
                        {/* Аватарка с защитой и твоей дефолтной иконкой */}
                        <img 
                            src={uData.avatar || DEFAULT_AVATAR} 
                            className={ProfileStyles.profileAvatar} 
                            alt="avatar" 
                            onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_AVATAR; }}
                        />
                        {/* Никнейм из регистрации */}
                        <span className={ProfileStyles.profileUsername}>{uData.nickname}</span>
                    </div>
                    <Link to="/settings" className={ProfileStyles.settingsButton}>Настройки</Link>
                </section>
                <nav className={ProfileStyles.profileTabsNav}>
                    <ul className={ProfileStyles.profileTabsList}>
                        {['titles', 'comments', 'collections', 'reviews', 'history'].map(t => (
                            <li key={t} className={ProfileStyles.profileTabsListItem}>
                                <Link to={`/profile/${t}`} className={`${ProfileStyles.profileTabItem} ${curTab === t ? ProfileStyles.active : ''}`}>
                                    {t === 'titles' ? 'Тайтлы' : t === 'comments' ? 'Комментарии' : t === 'collections' ? 'Коллекции' : t === 'reviews' ? 'Отзывы' : 'История'}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            <div className={ProfileStyles.contentWrapper}>
                
                {/* ЛЕВАЯ КОЛОНКА (SIDEBAR) */}
                {showSidebar && (
                    <aside className={ProfileStyles.contentSidebarCard}>
                        
                        {/* Фильтры для Тайтлов */}
                        {curTab === 'titles' && (
                            <section className={`${ProfileStyles.sidebarContent} ${ProfileStyles.active}`}>
                                <h3 className={ProfileStyles.sidebarTitle}>Списки</h3>
                                <ul className={ProfileStyles.sidebarFilterList}>
                                    {['all', 'reading', 'planned', 'dropped', 'read', 'favorite'].map(k => (
                                        <li key={k} className={ProfileStyles.sidebarFilterListItem}>
                                            <button className={`${ProfileStyles.sidebarFilterItem} ${actFilter === k ? ProfileStyles.active : ''}`} onClick={() => setActFilter(k)}>
                                                <span className={ProfileStyles.filterName}>
                                                    {k === 'all' ? 'Все' : k === 'reading' ? 'Читаю' : k === 'planned' ? 'В планах' : k === 'dropped' ? 'Брошено' : k === 'read' ? 'Прочитано' : 'Любимые'}
                                                </span>
                                                <span className={ProfileStyles.filterCount}>{getCnt(k)}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {/* Фильтры для Комментариев */}
                        {curTab === 'comments' && (
                            <section className={`${ProfileStyles.sidebarContent} ${ProfileStyles.active}`}>
                                <h3 className={ProfileStyles.sidebarTitle}>Фильтр</h3>
                                <ul className={ProfileStyles.sidebarRadioList}>
                                    <li><label><input type="radio" name="comment-sort" value="all" defaultChecked /> Все</label></li>
                                    <li><label><input type="radio" name="comment-sort" value="time" /> По времени</label></li>
                                    <li><label><input type="radio" name="comment-sort" value="rating" /> По рейтингу</label></li>
                                </ul>
                            </section>
                        )}

                        {/* Фильтры для Коллекций */}
                        {curTab === 'collections' && (
                            <section className={`${ProfileStyles.sidebarContent} ${ProfileStyles.active}`}>
                                <h3 className={ProfileStyles.sidebarTitle}>Фильтр</h3>
                                <ul className={ProfileStyles.sidebarRadioList}>
                                    <li><label><input type="radio" name="collection-filter" value="my" defaultChecked /> Мои коллекции</label></li>
                                    <li><label><input type="radio" name="collection-filter" value="fav" /> Избранное</label></li>
                                </ul>
                            </section>
                        )}
                    </aside>
                )}

                {/* ПРАВАЯ/ОСНОВНАЯ КОЛОНКА */}
                <main className={ProfileStyles.profileContentCard}>
                    
                    {/* Контент: Тайтлы */}
                    {curTab === 'titles' && (
                        <section className={`${ProfileStyles.tabContent} ${ProfileStyles.active}`}>
                            <div className={ProfileStyles.titlesHeaderRow}>
                                <div className={ProfileStyles.searchInputWrapper}>
                                    <input type="search" className={ProfileStyles.searchInput} placeholder="Поиск в списке" value={locSearch} onChange={e => setLocSearch(e.target.value)} onClick={() => setIsSearchOpen(true)} readOnly />
                                </div>
                                <button className={ProfileStyles.editTriggerBtn} onClick={() => setEditing(!editing)}>
                                    <img src="/assets/img/svg/edit.svg" alt="" className={ProfileStyles.editTriggerIcon} />
                                </button>
                            </div>
                            <div className={`${ProfileStyles.titleCardGrid} ${editing ? ProfileStyles.editingMode : ''}`}>
                                {visTitles.length > 0 ? (
                                    visTitles.map(item => (
                                        <ProfileTitleCard key={item.id} data={item} editing={editing} isSel={selIds.includes(item.id)} onSel={onCheck} />
                                    ))
                                ) : <p className={ProfileStyles.emptyMessage}>В этом списке пока нет тайтлов</p>}
                            </div>
                        </section>
                    )}

                    {/* Контент: Коллекции */}
                    {curTab === 'collections' && (
                        <div className={ProfileStyles.collectionCardGrid}>
                            {cList.length > 0 ? cList.map(c => <CollectionCard key={c.id} data={c} />) : <p className={ProfileStyles.emptyMessage}>Коллекций нет</p>}
                        </div>
                    )}

                    {/* Контент: Комментарии */}
                    {curTab === 'comments' && (
                        <div className={ProfileStyles.commentsList}>
                            {cmList.length > 0 ? cmList.map(cm => <CommentsCard key={cm.id} data={cm} />) : <p className={ProfileStyles.emptyMessage}>Комментариев нет</p>}
                        </div>
                    )}

                    {/* Контент: Отзывы */}
                    {curTab === 'reviews' && (
                        <section className={`${ProfileStyles.tabContent} ${ProfileStyles.active}`}>
                            <div className={ProfileStyles.reviewsFilterBar}>
                                <button className={`${ProfileStyles.reviewsFilterBtn} ${ProfileStyles.active}`}>Все <span>{rList.length}</span></button>
                                {/* Остальные кнопки можно оживить позже */}
                            </div>

                            <div className={ProfileStyles.reviewCardList}>
                                {rList.length > 0 ? <Review reviewsData={rList} /> : <p className={ProfileStyles.emptyMessage}>Отзывов нет</p>}
                            </div>
                        </section>
                    )}

                    {/* Контент: История */}
                    {curTab === 'history' && (
                        <div className={ProfileStyles.historyGrid}>
                            {hList.length > 0 ? hList.map(h => <SearchHistoryCard key={h.id} {...h} />) : <p className={ProfileStyles.emptyMessage}>История пуста</p>}
                        </div>
                    )}
                </main>
            </div>

             {/* Модалки (MovMod, DelMod) - оставил заглушки, чтобы не ломать верстку */}
             {delMod && (
                <div className={ProfileStyles.modalOverlay} onClick={() => setDelMod(false)}>
                    {/* ...здесь должна быть модалка удаления... */}
                </div>
            )}
        </div>
    )
}

export default Profile;