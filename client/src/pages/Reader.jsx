import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import ReaderStyles from '../assets/style/reader.module.scss'

const Reader = () => {
    const { chapterId } = useParams()
    const navigate = useNavigate()
    const currentId = parseInt(chapterId)

    const [chapter, setChapter] = useState(null)
    const [sidebarChapters, setSidebarChapters] = useState([])
    const [comments, setComments] = useState([])
    const [isSidebarOpen, setSidebarOpen] = useState(false)
    const [sortDesc, setSortDesc] = useState(false)
    const [commentText, setCommentText] = useState('')
    const [isInputFocused, setInputFocused] = useState(false)

    useEffect(() => {
        const fetchChapterData = async () => {
            try {
                const res = await fetch(`/api/chapters/${currentId}`)
                if (res.ok) {
                    const data = await res.json()
                    setChapter(data)
                    setComments(data.comments || [])
                    // Загружаем список всех глав этого тайтла
                    loadChapterList(data.titleId)
                }
            } catch (e) {}
        }
        fetchChapterData()
        window.scrollTo(0, 0)
    }, [currentId])

    const loadChapterList = async (titleId) => {
        try {
            const res = await fetch(`/api/titles/${titleId}/chapters`)
            if (res.ok) {
                const list = await res.json()
                setSidebarChapters(list)
            }
        } catch (e) {}
    }

    const sortedList = [...sidebarChapters].sort((a, b) => a.id - b.id)
    const currentIndex = sortedList.findIndex(c => c.id === currentId)
    
    const prevChapter = sortedList[currentIndex - 1]
    const nextChapter = sortedList[currentIndex + 1]

    const isFirst = currentIndex === 0
    const isLast = currentIndex === sortedList.length - 1

    const displayList = sortDesc ? [...sortedList].reverse() : sortedList

    const goToChapter = (id) => {
        navigate(`/reader/${id}`)
        setSidebarOpen(false)
    }

    // Логика перехода назад
    const handleGoBack = () => {
        if (prevChapter) {
            goToChapter(prevChapter.id)
        } else {
            navigate(`/view-reading/${chapter.titleId}`)
        }
    }

    // Логика перехода вперед
    const handleGoNext = () => {
        if (nextChapter) {
            goToChapter(nextChapter.id)
        } else {
            navigate(`/view-reading/${chapter.titleId}`)
        }
    }

    const handleSendComment = async () => {
        if (!commentText.trim()) return
        try {
            const res = await fetch(`/api/chapters/${currentId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: commentText })
            })
            if (res.ok) {
                const newComment = await res.json()
                setComments([...comments, newComment])
                setCommentText('')
                setInputFocused(false)
            }
        } catch (e) {}
    }

    if (!chapter) return <div className={ReaderStyles.readerLoading}>Загрузка...</div>

    return (
        <div className={ReaderStyles.readerWrapper}>
            <header className={ReaderStyles.readerHeader}>
                <div className={ReaderStyles.headerLeft}>
                    <Link to={`/view-reading/${chapter.titleId}`} className={ReaderStyles.btnIconLink}>
                        <img src="/assets/img/svg/arrow_back.svg" alt="Назад" className={ReaderStyles.iconImg} />
                    </Link>
                    {/* Название самого тайтла */}
                    <Link to={`/view-reading/${chapter.titleId}`} className={ReaderStyles.headerTitleLink}>
                        {chapter.titleName}
                    </Link>
                </div>

                <nav className={ReaderStyles.headerCenter}>
                    <button className={ReaderStyles.navArrow} onClick={handleGoBack}>
                        <img src="/assets/img/svg/arrow-left.svg" alt="" className={ReaderStyles.iconImg} />
                    </button>

                    {/* Название текущей главы (Том/Глава) */}
                    <button className={ReaderStyles.tocTrigger} onClick={() => setSidebarOpen(true)}>
                        {chapter.title}
                    </button>

                    <button className={ReaderStyles.navArrow} onClick={handleGoNext}>
                        {isLast ? (
                            <img src="/assets/img/svg/check.svg" alt="" className={ReaderStyles.iconImg} />
                        ) : (
                            <img src="/assets/img/svg/arrow-right.svg" alt="" className={ReaderStyles.iconImg} />
                        )}
                    </button>
                </nav>
                <div className={ReaderStyles.headerRight}></div>
            </header>

            <div className={`${ReaderStyles.sidebarOverlay} ${isSidebarOpen ? ReaderStyles.open : ''}`} onClick={() => setSidebarOpen(false)}></div>
            <aside className={`${ReaderStyles.sidebarDrawer} ${isSidebarOpen ? ReaderStyles.open : ''}`}>
                <div className={ReaderStyles.sidebarHeader}>
                    <span className={ReaderStyles.sidebarTitle}>Список глав</span>
                    <button className={ReaderStyles.sortBtn} onClick={() => setSortDesc(!sortDesc)}>
                        <img src="/assets/img/svg/swap_vert.svg" alt="" className={ReaderStyles.iconImgSmall} />
                        Сортировать
                    </button>
                </div>
                <nav className={ReaderStyles.chapterList}>
                    {displayList.map(c => (
                        <button key={c.id} className={`${ReaderStyles.chapterItem} ${c.id === currentId ? ReaderStyles.current : ''}`} onClick={() => goToChapter(c.id)}>
                            {c.title}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className={ReaderStyles.readerContent}>
                <h1 className={ReaderStyles.chapterTitle}>{chapter.title}</h1>
                {chapter.content?.map((p, i) => <p key={i} className={ReaderStyles.contentParagraph}>{p}</p>)}
                {chapter.images?.map((img, i) => (
                    <figure key={i} className={ReaderStyles.contentImageWrapper}>
                        <img src={img} alt="" className={ReaderStyles.contentImage} loading="lazy" />
                    </figure>
                ))}
            </main>

            <footer className={ReaderStyles.readerFooter}>
                <nav className={ReaderStyles.navBlock}>
                    <button onClick={handleGoBack} className={ReaderStyles.navBtnLarge}>
                        <img src="/assets/img/svg/arrow-left.svg" alt="" className={ReaderStyles.iconImgSmall} />
                        {isFirst ? 'К тайтлу' : 'Назад'}
                    </button>

                    <button onClick={handleGoNext} className={ReaderStyles.navBtnLarge}>
                        {isLast ? 'К тайтлу' : 'Вперед'}
                        <img src="/assets/img/svg/arrow-right.svg" alt="" className={ReaderStyles.iconImgSmall} />
                    </button>
                </nav>

                <section className={ReaderStyles.commentsSection}>
                    <div className={`${ReaderStyles.commentInputContainer} ${isInputFocused ? ReaderStyles.focused : ''}`}>
                        <textarea
                            placeholder="Написать комментарий..."
                            value={commentText}
                            onFocus={() => setInputFocused(true)}
                            onChange={e => setCommentText(e.target.value)}
                            className={ReaderStyles.commentTextarea}
                        ></textarea>
                        <div className={`${ReaderStyles.commentActions} ${isInputFocused ? ReaderStyles.visible : ''}`}>
                            <button className={ReaderStyles.btnCancel} onClick={() => { setInputFocused(false); setCommentText('') }}>Отменить</button>
                            <button className={ReaderStyles.btnSend} onClick={handleSendComment}>Отправить</button>
                        </div>
                    </div>

                    <div className={ReaderStyles.commentsList}>
                        {comments.length > 0 ? (
                            comments.map((c, idx) => (
                                <article key={idx} className={ReaderStyles.commentItem}>
                                    <span className={ReaderStyles.commentUser}>{c.username}:</span> <span className={ReaderStyles.commentTextValue}>{c.text}</span>
                                </article>
                            ))
                        ) : (
                            <p className={ReaderStyles.noComments}>Комментариев пока нет</p>
                        )}
                    </div>
                </section>
            </footer>
        </div>
    )
}

export default Reader