import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from 'swiper/element/bundle'

import Search from '../components/Search'
import HomeStyles from '../assets/style/style.module.scss'

register()

const Home = () => {
    const navigate = useNavigate()
    const [isSearchOpen, setIsSearchOpen] = useState(false)
    const swiperRef = useRef(null)
    const videoRef = useRef(null)

    const [searchQuery, setSearchQuery] = useState('')
    const [availableTitles, setAvailableTitles] = useState([])

    // 1. Загрузка реальных данных без имитации задержки (setTimeout удален)
    useEffect(() => {
        const fetchTitles = async () => {
            try {
                const res = await fetch('/api/titles/search-list')
                if (res.ok) {
                    const data = await res.json()
                    setAvailableTitles(data)
                }
            } catch (e) {
                console.error('Ошибка загрузки тайтлов для поиска')
            }
        }
        fetchTitles()
    }, [])

    // 2. Живой фильтр по списку
    const searchResults = availableTitles.filter(item => {
        const query = searchQuery.toLowerCase();
        const titleMatch = item.title?.toLowerCase().includes(query);
        const categoryMatch = item.category && item.category.toLowerCase().includes(query);
        return titleMatch || categoryMatch;
    });

    const handleResultSelect = (item) => {
        navigate(`/view-reading/${item.id}`)
        setIsSearchOpen(false)
        setSearchQuery('')
    }

    // 3. Обновленные категории (9 штук) с правильными путями на CategoryCatalog
    const slides = [
        { name: 'Kami', img: '/assets/img/kami.jpg', link: '/category-catalog/kami' },
        { name: 'Yōkai', img: '/assets/img/yukai.jpg', link: '/category-catalog/yukai' },
        { name: 'Yūrei', img: '/assets/img/urey.jpg', link: '/category-catalog/urey' },
        { name: 'Oni', img: '/assets/img/77.jpg', link: '/category-catalog/oni' },
        { name: 'Shichifukujin', img: '/assets/img/7dodsoghappiness.jpg', link: '/category-catalog/shichifukujin' },
        { name: 'Seijū', img: '/assets/img/sacredbeings.jpg', link: '/category-catalog/seiju' },
        { name: 'Seirei', img: '/assets/img/shamanism.jpg', link: '/category-catalog/seirei' },
        { name: 'Kaibutsu', img: '/assets/img/theothesword.jpg', link: '/category-catalog/kaibutsu' },
        { name: 'Eiyū', img: '/assets/img/undefinedcreatures.jpg', link: '/category-catalog/eiyu' },
    ]

    useEffect(() => {
        const swiperEl = swiperRef.current

        const params = {
            slidesPerView: 3,
            centeredSlides: true,
            spaceBetween: 30,
            loop: true,
            pagination: { type: 'fraction' },
            navigation: true,
        }

        if (swiperEl) {
            Object.assign(swiperEl, params)
            swiperEl.initialize()
        }
    }, [])

    const handleVideoClick = () => {
        const video = videoRef.current
        if (!video) return

        if (video.paused) {
            video.play()
        } else {
            video.pause()
        }
    }

    const mythText = (
        <>
            В туманах древней Японии скрывается история,<br />
            которую не всегда удаётся разглядеть глазами.<br />
            Здесь тайн и чудес больше, чем способен вместить человеческий взгляд.<br />
            Легенды оживают в ночи,<br />
            и лишь те, кто чувствует сердцем, могут ощутить их сияние.<br />
            Пройдите через ворота Тори, где миф переплетается с реальностью,<br />
            и откройте для себя загадки, которые хранят древние предания.
        </>
    )

    return (
        <div className={HomeStyles.homeWrapper}>
            <Search
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                currentQuery={searchQuery}
                onQueryChange={e => setSearchQuery(e.target.value)}
                searchResults={searchResults}
                onResultSelect={handleResultSelect}
            />

            <section className={HomeStyles.banner}>
                <div className={HomeStyles.bottomControls}>
                    <div className={HomeStyles.searchBox} onClick={() => setIsSearchOpen(true)}>
                        <input type="text" placeholder="Поиск по меткам или названию" readOnly className={HomeStyles.searchInput} />
                        <img src="/assets/img/svg/search.svg" alt="Поиск" className={HomeStyles.searchIcon} />
                    </div>
                </div>
            </section>

            <section className={HomeStyles.mythSection}>
                <p className={HomeStyles.mythText}>{mythText}</p>
            </section>

            <swiper-container ref={swiperRef} init="false" class={HomeStyles.swiperContainer}>
                {slides.map((slide, index) => (
                    <swiper-slide key={index} class={HomeStyles.swiperSlide}>
                        <Link to={slide.link} className={HomeStyles.slideLink}>
                            <img src={slide.img} alt={slide.name} loading="lazy" className={HomeStyles.slideImage} />
                        </Link>
                    </swiper-slide>
                ))}
            </swiper-container>

            <section className={HomeStyles.mythSection}>
                <p className={HomeStyles.mythText}>{mythText}</p>
            </section>

            <section className={HomeStyles.videoSection}>
                <div className={HomeStyles.videoContainer}>
                    <video
                        ref={videoRef}
                        id="myVideo"
                        autoPlay
                        loop
                        muted
                        playsInline
                        onClick={handleVideoClick}
                        className={HomeStyles.videoElement}
                    >
                        <source src="/assets/img/japan.mp4" type="video/mp4" />
                        {/* ВОССТАНОВЛЕНО: Текст для браузеров, не поддерживающих формат */}
                        <span className={HomeStyles.videoPlaceholder}>Ваш браузер не поддерживает видео.</span>
                    </video>
                </div>
            </section>

            <footer className={HomeStyles.siteFooter}>
                <div className={HomeStyles.footerContent}>
                    <div className={HomeStyles.footerText}>
                        <p className={HomeStyles.line1}>Там, где реальность встречает духов, рождаются мифы.</p>
                        <p className={HomeStyles.line2}>Мир японских легенд ждет тебя.</p>
                    </div>
                    <div className={HomeStyles.footerSocials}>
                        <img src="/assets/img/svg/youtube.svg" alt="YouTube" className={HomeStyles.socialIcon} />
                        <img src="/assets/img/svg/telegram.svg" alt="Telegram" className={HomeStyles.socialIcon} />
                        <img src="/assets/img/svg/vector.svg" alt="Vector" className={HomeStyles.socialIcon} />
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Home