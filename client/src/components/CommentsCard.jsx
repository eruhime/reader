import React from 'react';
import { Link } from 'react-router-dom';
import CommentsStyles from '../assets/style/comments.module.scss';

const ARROW_UP = '/assets/img/svg/arrow_up.svg';
const ARROW_DOWN = '/assets/img/svg/arrow_down.svg';

const CommentsCard = ({ data, isVoting, isProfileView, onVote, onDelete }) => {
    if (!data || !data.user || !data.title) return null;

    const { commentId, user, title, text, time, likes, isUserAuthor } = data;

    return (
        <article className={CommentsStyles.commentItem}>

            <div className={CommentsStyles.comHeader}>
                <span className={CommentsStyles.staticLbl}>тайтл:</span>
                <Link to={`/title/${title.id}`} className={CommentsStyles.linkTitle}>
                    {title.name}
                </Link>
                <span className={CommentsStyles.comChapter}>{title.chapter}</span>
            </div>

            <div className={CommentsStyles.comUser}>
                <Link to={`/profile/${user.id}`} className={CommentsStyles.avaLink}>
                    <img src={user.avatar} className={CommentsStyles.avatar} alt={user.name} />
                </Link>

                <div className={CommentsStyles.userInfo}>
                    <Link to={`/profile/${user.id}`} className={CommentsStyles.uName}>
                        {user.name}
                    </Link>
                    <span className={CommentsStyles.uTime}>{time}</span>
                </div>
            </div>

            <div className={CommentsStyles.comBody}>
                <p className={CommentsStyles.textContent}>
                    {text}
                </p>
            </div>

            <div className={CommentsStyles.comFooter}>
                {/* удаление только для профиля и автора */}
                {isProfileView && isUserAuthor && (
                    <button className={CommentsStyles.btnDel} onClick={() => onDelete(commentId)}>удалить</button>
                )}

                <div className={`${CommentsStyles.ratingBox} ${isVoting ? CommentsStyles.modeVote : ''}`}>
                    {/* голосовалка только если включен режим вотинга */}
                    {isVoting && (
                        <button className={`${CommentsStyles.rateBtn} ${CommentsStyles.rateDown}`} onClick={() => onVote(commentId, 'down')} aria-label="голос против">
                            <img src={ARROW_DOWN} className={CommentsStyles.rateIcon} alt="down" />
                        </button>
                    )}

                    <span className={CommentsStyles.ratingVal}>{likes}</span>

                    {isVoting && (
                        <button className={`${CommentsStyles.rateBtn} ${CommentsStyles.rateUp}`} onClick={() => onVote(commentId, 'up')} aria-label="голос за">
                            <img src={ARROW_UP} className={CommentsStyles.rateIcon} alt="up" />
                        </button>
                    )}
                </div>
            </div>

        </article>
    );
};

export default CommentsCard;