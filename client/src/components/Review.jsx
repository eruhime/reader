import React from 'react';
import { Link } from 'react-router-dom';
import ReviewStyles from '../assets/style/review.module.scss';

// Добавляем текущего пользователя (currentUser), чтобы понять, где показывать кнопку удаления
const Review = ({ reviewsData = [], onReviewDelete, currentUserId }) => {
    
    if (reviewsData.length === 0) {
        return <p className={ReviewStyles.emptyMessage}>отзывов пока нет</p>;
    }

    // Функция для автоматического определения стиля статуса (вместо имитации в данных)
    const getStatusStyles = (status) => {
        switch (status) {
            case 'положительный': return { cl: ReviewStyles.statusGood, txt: 'положительный' };
            case 'отрицательный': return { cl: ReviewStyles.statusBad, txt: 'отрицательный' };
            default: return { cl: ReviewStyles.statusOk, txt: 'нейтральный' };
        }
    };

    return (
        <div className={ReviewStyles.reviewContainer}>
            {reviewsData.map((item) => {
                const statusInfo = getStatusStyles(item.status);
                // Проверяем, является ли отзыв собственностью текущего пользователя
                const canDelete = currentUserId === item.user.id;

                return (
                    <div className={ReviewStyles.reviewCard} key={item.id}>
                        <div className={ReviewStyles.reviewHeader}>
                            <Link to={`/profile/${item.user.id}`} className={ReviewStyles.avatarLink}>
                                <img src={item.user.avatar || '/assets/img/default.jpg'} alt={item.user.name} className={ReviewStyles.avatar} />
                            </Link>
                            <Link to={`/profile/${item.user.id}`} className={ReviewStyles.usernameLink}>
                                {item.user.name}
                            </Link>
                        </div>

                        <div className={ReviewStyles.reviewContent}>
                            <h3 className={ReviewStyles.reviewTitle}>{item.title}</h3>
                            <p className={ReviewStyles.reviewBody}>{item.text}</p>
                        </div>

                        <div className={ReviewStyles.reviewFooter}>
                            <div className={ReviewStyles.reviewRating}>
                                <svg className={ReviewStyles.starIcon} viewBox="0 0 24 24">
                                    <path className={ReviewStyles.starPath} d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                </svg>
                                <span className={ReviewStyles.ratingScore}>{item.rating}</span>
                                <span className={ReviewStyles.ratingLabel}>итоговая оценка</span>
                            </div>

                            {/* Теперь статус берется из логики, а не из заглушки в объекте */}
                            <div className={`${ReviewStyles.reviewStatus} ${statusInfo.cl}`}>
                                {statusInfo.txt}
                            </div>

                            {canDelete && (
                                <button 
                                    className={ReviewStyles.btnDelReview} 
                                    onClick={() => onReviewDelete(item.id)}
                                >
                                    удалить
                                </button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Review;