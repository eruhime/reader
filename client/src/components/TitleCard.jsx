import React from 'react';
import { Link } from 'react-router-dom';
import TitleCardStyles from '../assets/style/titlecard.module.scss';

const TitleCard = (props) => {
    // Поддержка двух видов передачи данных: либо через объект 'data', либо напрямую
    const { 
        id, 
        title, 
        category, 
        image,  // Бэкенд обычно присылает 'image' или 'coverUrl'
        img,    // Совместимость со старым кодом
        rating 
    } = props.data || props;

    // Ссылка теперь ведет на стандартизированный маршрут /title/:id
    const link = `/title/${id}`;
    
    // Защита от отсутствия картинки
    const displayImg = image || img || '/assets/img/default_cover.jpg';

    return (
        <Link to={link} className={TitleCardStyles.titleCard}>
            <div className={TitleCardStyles.cardImageWrapper}>
                <img
                    className={TitleCardStyles.cardImage}
                    src={displayImg}
                    alt={title}
                    loading="lazy"
                />

                {rating !== undefined && rating !== null && (
                    <div className={TitleCardStyles.cardRating}>
                        <span className={TitleCardStyles.ratingValue}>
                            {/* Приведение к виду 8.5, если это число */}
                            {typeof rating === 'number' ? rating.toFixed(1) : rating}
                        </span>
                    </div>
                )}
            </div>

            <div className={TitleCardStyles.cardInfo}>
                <h3 className={TitleCardStyles.cardTitle}>{title}</h3>
                <p className={TitleCardStyles.cardCategory}>{category}</p>
            </div>
        </Link>
    );
}

export default TitleCard;