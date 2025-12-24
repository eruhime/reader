import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ViewCollectionsStyles from '../assets/style/viewcollections.module.scss';

// Функция форматирования даты (готова к интеграции с реальной датой)
const formatDate = (dateStr) => {
    if (!dateStr) return 'недавно';
    // Здесь можно добавить dayjs или просто оставить текстовую заглушку, как у тебя
    return '2 месяца назад';
};

const CollectionItemCard = ({ data }) => {
    return (
        <Link to={`/view-reading/${data.id}`} className={ViewCollectionsStyles.itemCard}>
            <figure className={ViewCollectionsStyles.cardImageWrapper}>
                <img src={data.image} alt="обложка" className={ViewCollectionsStyles.cardImage} loading="lazy" />
            </figure>
            <div className={ViewCollectionsStyles.cardInfo}>
                <h3 className={ViewCollectionsStyles.cardTitle}>{data.title}</h3>
                <p className={ViewCollectionsStyles.cardCategory}>{data.category}</p>
            </div>
        </Link>
    );
};

const ViewCollections = () => {
    const { id } = useParams();

    const [colData, setColData] = useState(null);
    const [titlList, setTitlList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCollectionData = async () => {
            try {
                const res = await fetch(`/api/collections/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    // Предполагаем, что бэкенд отдает объект с полями collection и titles
                    setColData(data.collection);
                    setTitlList(data.titles || []);
                }
            } catch (e) {
                // Ошибки не логируем для чистоты консоли
            } finally {
                setLoading(false);
            }
        };
        fetchCollectionData();
    }, [id]);

    if (loading) return <div className={ViewCollectionsStyles.loadingState}>загрузка...</div>;
    if (!colData) return <div className={ViewCollectionsStyles.loadingState}>Коллекция не найдена</div>;

    return (
        <div className={ViewCollectionsStyles.pageContainer}>

            <header className={ViewCollectionsStyles.collectionHeader}>
                <nav className={ViewCollectionsStyles.breadcrumbNav}>
                    <Link to="/collections" className={ViewCollectionsStyles.breadcrumbLink}>
                        <img className={ViewCollectionsStyles.iconImg} src="/assets/img/svg/arrow_back.svg" alt="назад" />
                        <span className={ViewCollectionsStyles.breadcrumbText}>коллекции</span>
                    </Link>
                </nav>

                <h1 className={ViewCollectionsStyles.collectionTitle}>
                    {colData.name || colData.title}
                </h1>

                <div className={ViewCollectionsStyles.userInfo}>
                    <Link to={`/profile/${colData.authorId}`} className={ViewCollectionsStyles.userAvatarLink} aria-label="профиль автора">
                        <img className={ViewCollectionsStyles.userAvatar} src={colData.authorAvatar || '/assets/img/default_avatar.png'} alt="" />
                    </Link>
                    <div className={ViewCollectionsStyles.userMeta}>
                        <Link to={`/profile/${colData.authorId}`} className={ViewCollectionsStyles.userName}>
                            {colData.authorName || 'Пользователь'}
                        </Link>
                        <span className={ViewCollectionsStyles.postDate}>
                            {formatDate(colData.createdAt)}
                        </span>
                    </div>
                </div>

                <div className={ViewCollectionsStyles.description}>
                    <p className={ViewCollectionsStyles.descriptionText}>
                        {colData.description || 'описание отсутствует'}
                    </p>
                </div>
            </header>

            <hr className={ViewCollectionsStyles.sectionDivider} />

            <main className={ViewCollectionsStyles.collectionBody}>
                <div className={ViewCollectionsStyles.cardGrid}>
                    {titlList.length === 0 ? (
                        <p className={ViewCollectionsStyles.emptyMessage}>в этой коллекции пока нет тайтлов</p>
                    ) : (
                        titlList.map(item => (
                            <CollectionItemCard key={item.id} data={item} />
                        ))
                    )}
                </div>
            </main>

            <footer className={ViewCollectionsStyles.stickyFooter}>
                <div className={ViewCollectionsStyles.footerStats}>

                    <div className={ViewCollectionsStyles.footerStat} title="количество сохранений">
                        <img src="/assets/img/svg/bookmark.svg" alt="" className={ViewCollectionsStyles.footerIcon} />
                        <span className={ViewCollectionsStyles.statNumber}>{colData.saves || 0}</span>
                        <span className={ViewCollectionsStyles.statLabel}>сохранили</span>
                    </div>

                    <div className={ViewCollectionsStyles.footerStat} title="количество просмотров">
                        <img src="/assets/img/svg/visibility.svg" alt="" className={ViewCollectionsStyles.footerIcon} />
                        <span className={ViewCollectionsStyles.statNumber}>{colData.views || 0}</span>
                        <span className={ViewCollectionsStyles.statLabel}>просмотров</span>
                    </div>

                    <div className={ViewCollectionsStyles.footerStat} title="количество тайтлов">
                        <img src="/assets/img/svg/titless.svg" alt="" className={ViewCollectionsStyles.footerIcon} />
                        <span className={ViewCollectionsStyles.statNumber}>{titlList.length}</span>
                        <span className={ViewCollectionsStyles.statLabel}>тайтлов</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ViewCollections;