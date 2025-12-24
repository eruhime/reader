import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import ViewReadingStyles from '../assets/style/viewreading.module.scss'

const formatDate = (dateStr) => {
    if (!dateStr) return 'недавно';
    // Здесь можно интегрировать реальную дату, пока оставляем твой формат
    return '2 месяца назад'
}

const GlavaStr = ({ glava }) => {
    return (
        <div className={ViewReadingStyles.chapterRow}>
            <Link to={`/reader/${glava.id}`} className={ViewReadingStyles.chapterLink}>
                {glava.title}
            </Link>
        </div>
    )
}

const ViewReading = () => {
    const { id: titlID } = useParams()
    const navigate = useNavigate()

    const [info, setInfo] = useState(null)
    const [statistika, setStatistika] = useState(null)
    const [spisokGlav, setSpisokGlav] = useState([])
    const [aktivnayaVkladka, setActiveTab] = useState('about')
    const [mojStatus, setMojStatus] = useState(null)

    const [popupVisible, setPopupVisible] = useState(false)
    const [nasaOcenca, setNasaOcenca] = useState(0)

    const [otzyvVisible, setOtzyvVisible] = useState(false)
    const [zagolovokOtzyva, setZagolovokOtzyva] = useState('')
    const [tekstOtzyva, setTekstOtzyva] = useState('')
    const [tipOtzyva, setTipOtzyva] = useState('положительный')

    useEffect(() => {
        const zagruzitDannye = async () => {
            try {
                const res = await fetch(`/api/titles/${titlID}`)
                if (res.ok) {
                    const data = await res.json()
                    setInfo(data.meta)
                    setStatistika(data.stats)
                    setSpisokGlav(data.chapters || [])
                    setMojStatus(data.userStatus || null)
                }
            } catch (e) {
                // Ошибки не логируем
            }
        }
        zagruzitDannye()
    }, [titlID])

    const updateStatus = async (newStatus) => {
        const statusToSend = newStatus === mojStatus ? null : newStatus
        try {
            const res = await fetch(`/api/user/titles/${titlID}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: statusToSend })
            })
            if (res.ok) {
                setMojStatus(statusToSend)
                document.getElementById('statusDropdown')?.classList.add(ViewReadingStyles.hidden);
            }
        } catch (e) {}
    }

    const otpravitOcencu = async () => {
        if (nasaOcenca === 0) return
        try {
            const res = await fetch(`/api/titles/${titlID}/rate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rating: nasaOcenca })
            })
            if (res.ok) {
                setPopupVisible(false)
            }
        } catch (e) {}
    }

    const opublikovatOtzyv = async () => {
        if (!zagolovokOtzyva.trim() || !tekstOtzyva.trim()) {
            return alert('заголовок и текст обязательны')
        }
        try {
            const res = await fetch(`/api/titles/${titlID}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: zagolovokOtzyva, text: tekstOtzyva, status: tipOtzyva })
            })
            if (res.ok) {
                setOtzyvVisible(false)
                setZagolovokOtzyva('')
                setTekstOtzyva('')
            }
        } catch (e) {}
    }

    const getRatingColorClass = (rating) => {
        if (rating >= 8) return ViewReadingStyles.highRating;
        if (rating >= 5) return ViewReadingStyles.midRating;
        if (rating >= 1) return ViewReadingStyles.lowRating;
        return ViewReadingStyles.defaultRating;
    }

    if (!info || !statistika) return <div className={ViewReadingStyles.loadingState}>загрузка...</div>

    return (
        <div className={ViewReadingStyles.pageWrapper}>
            <aside className={ViewReadingStyles.sidebar}>
                <div className={ViewReadingStyles.coverContainer}>
                    <img src={info.coverUrl || '/assets/img/shamanism.jpg'} alt={info.title} className={ViewReadingStyles.coverImage} />
                </div>

                <div className={ViewReadingStyles.actions}>
                    <Link to={`/reader/${spisokGlav[0]?.id || 1}`} className={`${ViewReadingStyles.btn} ${ViewReadingStyles.btnRead}`}>
                        <img src="/assets/img/svg/book.svg" alt="" className={ViewReadingStyles.iconImg} />
                        начать читать
                    </Link>

                    <div className={ViewReadingStyles.statusBtnGroup} >
                        <button
                            className={`${ViewReadingStyles.btn} ${ViewReadingStyles.btnAddStatus} ${mojStatus ? ViewReadingStyles[`status-${mojStatus.replace(/\s/g, '-')}`] : ''}`}
                            onClick={(e) => { e.stopPropagation(); document.getElementById('statusDropdown').classList.toggle(ViewReadingStyles.hidden); }}
                            type="button"
                        >
                            {mojStatus ? mojStatus : 'добавить в...'}
                        </button>

                        <button
                            className={`${ViewReadingStyles.btn} ${ViewReadingStyles.btnRemoveStatus}`}
                            disabled={!mojStatus}
                            onClick={() => updateStatus(null)}
                            type="button"
                        >
                            удалить из списка
                        </button>

                        <ul className={`${ViewReadingStyles.dropdownMenu} ${ViewReadingStyles.statusMenu} ${ViewReadingStyles.hidden}`} id="statusDropdown">
                            {['читаю', 'в планах', 'брошено', 'прочитано', 'любимые'].map(status => (
                                <li
                                    key={status}
                                    className={ViewReadingStyles.menuItem}
                                    onClick={() => updateStatus(status)}
                                >
                                    <span className={ViewReadingStyles.menuItemText}>{status}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </aside>

            <main className={ViewReadingStyles.content}>
                <header className={ViewReadingStyles.titleHeader}>
                    <div className={ViewReadingStyles.headerLeft}>
                        <h1 className={ViewReadingStyles.titleRu}>{info.title}</h1>
                    </div>

                    <div className={ViewReadingStyles.headerRight}>
                        <div className={ViewReadingStyles.ratingRow}>
                            <img src="/assets/img/svg/star_rate_3.svg" alt="★" className={ViewReadingStyles.starIconImg} />
                            <span className={ViewReadingStyles.ratingNum}>{statistika.rating?.toFixed(1)}</span>
                            <span className={ViewReadingStyles.ratingCount}>{statistika.ratingCount} k</span>
                        </div>
                        <button className={ViewReadingStyles.btnRateWide} onClick={() => setPopupVisible(true)} type="button">оценить</button>
                    </div>
                </header>

                <section className={ViewReadingStyles.whiteCard}>
                    <nav className={ViewReadingStyles.tabs}>
                        {['about', 'chapters', 'comments', 'reviews'].map(tab => (
                            <button 
                                key={tab}
                                className={`${ViewReadingStyles.tabBtn} ${aktivnayaVkladka === tab ? ViewReadingStyles.active : ''}`} 
                                onClick={() => setActiveTab(tab)} 
                                type="button"
                            >
                                {tab === 'about' ? 'о тайтле' : tab === 'chapters' ? 'главы' : tab === 'comments' ? 'комментарии' : 'отзывы'}
                            </button>
                        ))}
                    </nav>

                    <div className={ViewReadingStyles.tabContentContainer}>
                        {aktivnayaVkladka === 'about' && (
                            <article className={`${ViewReadingStyles.tabPane} ${ViewReadingStyles.active}`}>
                                <p className={ViewReadingStyles.description}>{info.description}</p>
                                <div className={ViewReadingStyles.statsArea}>
                                    <div className={ViewReadingStyles.statsColumn}>
                                        <h3 className={ViewReadingStyles.statsTitle}>оценки пользователей</h3>
                                        <p className={ViewReadingStyles.statsPlaceholder}>графики оценок загружаются...</p>
                                    </div>
                                    <div className={ViewReadingStyles.statsColumn}>
                                        <h3 className={ViewReadingStyles.statsTitle}>в списках у {statistika.totalUsers} человек</h3>
                                        <p className={ViewReadingStyles.statsPlaceholder}>статистика списков загружается...</p>
                                    </div>
                                </div>
                            </article>
                        )}

                        {aktivnayaVkladka === 'chapters' && (
                            <section className={`${ViewReadingStyles.tabPane} ${ViewReadingStyles.active}`}>
                                <div className={ViewReadingStyles.chaptersControl}>
                                    <button className={ViewReadingStyles.sortBtn} type="button">
                                        <img src="/assets/img/svg/swap_vert.svg" alt="" className={ViewReadingStyles.iconImg} />
                                        сортировать
                                    </button>
                                </div>
                                <div className={ViewReadingStyles.chaptersList}>
                                    {spisokGlav.map(chap => <GlavaStr key={chap.id} glava={chap} />)}
                                </div>
                            </section>
                        )}

                        {aktivnayaVkladka === 'comments' && (
                            <section className={`${ViewReadingStyles.tabPane} ${ViewReadingStyles.active}`}>
                                <div className={ViewReadingStyles.commentWrapper}>
                                    <textarea className={`${ViewReadingStyles.commentInput} ${ViewReadingStyles.commentTextarea}`} placeholder="написать комментарий..."></textarea>
                                    <div className={ViewReadingStyles.commentTools}>
                                        <button className={ViewReadingStyles.btnCancel} type="button">отменить</button>
                                        <button className={ViewReadingStyles.btnSubmit} type="button">отправить</button>
                                    </div>
                                </div>
                                <div className={ViewReadingStyles.greyPlaceholder}>список комментариев пуст</div>
                            </section>
                        )}

                        {aktivnayaVkladka === 'reviews' && (
                            <section className={`${ViewReadingStyles.tabPane} ${ViewReadingStyles.active}`}>
                                <div className={ViewReadingStyles.reviewComposer}>
                                    {!otzyvVisible ? (
                                        <div className={ViewReadingStyles.composerPlaceholder} onClick={() => setOtzyvVisible(true)}>написать отзыв...</div>
                                    ) : (
                                        <div className={ViewReadingStyles.composerExpanded}>
                                            <input type="text" className={ViewReadingStyles.reviewTitleInput} placeholder="заголовок" value={zagolovokOtzyva} onChange={e => setZagolovokOtzyva(e.target.value)} />
                                            <textarea className={ViewReadingStyles.reviewTextInput} placeholder="текст..." value={tekstOtzyva} onChange={e => setTekstOtzyva(e.target.value)}></textarea>
                                            <div className={ViewReadingStyles.reviewFooterRow}>
                                                <button className={ViewReadingStyles.btnPublish} onClick={opublikovatOtzyv} type="button">опубликовать</button>
                                                <button className={ViewReadingStyles.btnCancel} onClick={() => setOtzyvVisible(false)} type="button">отмена</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}
                    </div>
                </section>
            </main>

            {/* ПОПАП ОЦЕНКИ */}
            {popupVisible && (
                <div className={ViewReadingStyles.overlay} onClick={() => setPopupVisible(false)}>
                    <div className={ViewReadingStyles.popupBox} onClick={(e) => e.stopPropagation()}>
                        <div className={ViewReadingStyles.popupHead}>
                            <span className={ViewReadingStyles.popupTitle}>оценка тайтла</span>
                            <button className={ViewReadingStyles.popupClose} onClick={() => setPopupVisible(false)}>✕</button>
                        </div>
                        <div className={`${ViewReadingStyles.popupColorBlock} ${getRatingColorClass(nasaOcenca)}`}>
                            <div className={`${ViewReadingStyles.circleNumber} ${nasaOcenca === 0 ? ViewReadingStyles.hidden : ''}`}>{nasaOcenca}</div>
                        </div>
                        <div className={ViewReadingStyles.starsRow}>
                            {[...Array(10)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    className={`${ViewReadingStyles.pStar} ${nasaOcenca >= i + 1 ? ViewReadingStyles.active : ''}`}
                                    onClick={() => setNasaOcenca(i + 1)}
                                    type="button"
                                ></button>
                            ))}
                        </div>
                        <div className={ViewReadingStyles.popupFooter}>
                            <button className={ViewReadingStyles.btnPopOk} onClick={otpravitOcencu}>оценить</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ViewReading