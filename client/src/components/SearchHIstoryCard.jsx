import React from 'react';
import { Link } from 'react-router-dom';
import CardSearchHistoryStyles from '../assets/style/cardseachhistory.module.scss';

// карточка для результатор поиска и истореи просмотров
const SearchHistoryCard = ({ id, img, title, chapter, time, status, category }) => {
    // путь на строницу тайтла
    const detailLink = `/title/${id}`;
    // есле есть статус то это поиск
    const isSearcnMode = !!status;

    return (
        <Link to={detailLink} className={CardSearchHistoryStyles.historyCard}>
            <img
                src={img}
                className={CardSearchHistoryStyles.historyCardImg}
                alt={title}
                loading="lazy"
            />

            <div className={CardSearchHistoryStyles.historyCardInfo}>

                {isSearcnMode ? (
                    <>
                        {/* в поиске показываем статус и одну из 9 категорей */}
                        <span className={CardSearchHistoryStyles.historyCardStatus}>{status}</span>
                        <h4 className={CardSearchHistoryStyles.historyCardTitle}>{title}</h4>
                        <span className={CardSearchHistoryStyles.historyCardCategory}>{category}</span>
                    </>
                ) : (
                    <>
                        {/* в истории показываем последнюю главу и время */}
                        <h4 className={CardSearchHistoryStyles.historyCardTitle}>{title}</h4>
                        <span className={CardSearchHistoryStyles.historyCardChapter}>{chapter}</span>
                        <span className={CardSearchHistoryStyles.historyCardTime}>{time}</span>
                    </>
                )}

            </div>
        </Link>
    );
};

export default SearchHistoryCard;