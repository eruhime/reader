import React from 'react';
import { Link } from 'react-router-dom';
import CollectionCardStyles from '../assets/style/collectioncard.module.scss';

/**
 * @param {object} data - Данные коллекции
 * @param {boolean} isOwner - Флаг, является ли текущий пользователь автором
 * @param {function} onDelete - Функция для удаления коллекции
 */
const CollectionCard = ({ data, isOwner, onDelete }) => {
    if (!data) return null;

    const [cover1, cover2, cover3] = data.covers || [];

    // Обработчик удаления, чтобы клик не срабатывал на саму ссылку-карточку
    const handleDelete = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onDelete) {
            onDelete(data.id);
        }
    };

    return (
        <Link to={`/collections/view/${data.id}`} className={CollectionCardStyles.collectionCard}>
            <div className={CollectionCardStyles.cardInfo}>
                <h3 className={CollectionCardStyles.cardTitle}>{data.title}</h3>

                <div className={CollectionCardStyles.cardStats}>
                    <div className={CollectionCardStyles.statItem}>
                        <img src="/src/assets/img/svg/visibility.svg" alt="просмотры" width="16" height="16" className={CollectionCardStyles.statIcon} />
                        <span className={CollectionCardStyles.statValue}>{data.views}</span>
                    </div>

                    <div className={CollectionCardStyles.statItem}>
                        <img src="/src/assets/img/svg/bookmark.svg" alt="сохранения" width="16" height="16" className={CollectionCardStyles.statIcon} />
                        <span className={CollectionCardStyles.statValue}>{data.saves}</span>
                    </div>
                </div>

                {/* Кнопка удаления для владельца (отображается в правой верхней части инфо-блока) */}
                {isOwner && (
                    <button 
                        className={CollectionCardStyles.deleteBtnSmall} 
                        onClick={handleDelete}
                        aria-label="Удалить коллекцию"
                    >
                        <img src="/src/assets/img/svg/delete.svg" alt="" width="14" height="14" />
                    </button>
                )}
            </div>

            {cover1 && <img src={cover1} alt="" className={`${CollectionCardStyles.stackImage} ${CollectionCardStyles.image1}`} />}
            {cover2 && <img src={cover2} alt="" className={`${CollectionCardStyles.stackImage} ${CollectionCardStyles.image2}`} />}
            {cover3 && <img src={cover3} alt="" className={`${CollectionCardStyles.stackImage} ${CollectionCardStyles.image3}`} />}
        </Link>
    );
};

export default CollectionCard;