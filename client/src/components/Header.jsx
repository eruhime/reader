import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import HeaderStyles from '../assets/style/header.module.scss'

// Путь к дефолтной иконке (SVG), если у пользователя нет фото.
const DEFAULT_AVATAR_ICON = "/assets/img/svg/profile-default.svg"; 

const Header = ({ isAuth, onLogout, userEmail, userAvatar, userNickname }) => {
    const [isOpen, setIsOpen] = useState(false)

    const popRef = useRef(null)
    const trgRef = useRef(null)

    // Проверка на админа (для кнопки в меню)
    const isAdmin = isAuth && userEmail && userEmail.toLowerCase().includes('elvira');

    const toggleMenu = (e) => {
        e.preventDefault()
        setIsOpen(!isOpen)
    }

    const exitAccount = (e) => {
        e.preventDefault()
        onLogout()
        setIsOpen(false)
    }

    useEffect(() => {
        const clickOut = (event) => {
            if (
                popRef.current &&
                !popRef.current.contains(event.target) &&
                trgRef.current &&
                !trgRef.current.contains(event.target)
            ) {
                setIsOpen(false)
            }
        }
        document.addEventListener('click', clickOut)
        return () => {
            document.removeEventListener('click', clickOut)
        }
    }, [])

    return (
        <div className={HeaderStyles.wrapper}>
            <header className={HeaderStyles.header}>
                <div className={HeaderStyles.nav}>
                    <div className={HeaderStyles.brand}>
                        <Link to="/" className={HeaderStyles.brandLinkStyle}>
                            Eruhime
                        </Link>
                    </div>

                    <nav className={HeaderStyles.menu} aria-label="Главное меню">
                        
                        {/* --- ЛОГИКА ОТОБРАЖЕНИЯ МЕНЮ --- */}
                        
                        {isAuth ? (
                            // ЕСЛИ ЧЕЛОВЕК ЗАРЕГИСТРИРОВАН:
                            <>
                                <Link className={HeaderStyles.menuItem} to="/">Главная</Link>
                                <Link className={HeaderStyles.menuItem} to="/catalog">Каталог</Link>
                                
                                {isAdmin && (
                                    <Link className={HeaderStyles.menuItem} to="/admin">
                                        Admin
                                    </Link>
                                )}

                                <a
                                    className={HeaderStyles.menuItem}
                                    href="#"
                                    id="menu-trigger"
                                    role="button"
                                    aria-haspopup="true"
                                    aria-expanded={isOpen}
                                    ref={trgRef}
                                    onClick={toggleMenu}
                                >
                                    Меню
                                </a>
                            </>
                        ) : (
                            // ЕСЛИ ЧЕЛОВЕК НЕ ЗАРЕГИСТРИРОВАН (ТОЛЬКО КНОПКА ВОЙТИ):
                            <div className={HeaderStyles.authMenu}>
                                <Link to="/login" className={HeaderStyles.loginBtn}>
                                    <img src="/assets/img/svg/login.svg" alt="" className={HeaderStyles.loginIcon} />
                                    <span className={HeaderStyles.loginText}>Войти</span>
                                </Link>
                            </div>
                        )}
                        {/* ---------------------------------- */}

                    </nav>
                </div>
            </header>

            {/* ВСПЛЫВАЮЩЕЕ МЕНЮ ПРОФИЛЯ (Только для авторизованных) */}
            {isAuth && (
                <div
                    className={`${HeaderStyles.userMenuPopup} ${isOpen ? HeaderStyles.show : ''}`}
                    id="user-menu-popup"
                    ref={popRef}
                >
                    <div className={HeaderStyles.menuProfileBlock}>
                        <Link to="/profile" className={HeaderStyles.menuAvatarLink} onClick={() => setIsOpen(false)}>
                            <img 
                                src={userAvatar ? userAvatar : DEFAULT_AVATAR_ICON} 
                                alt={userNickname} 
                                className={HeaderStyles.menuAvatar} 
                                onError={(e) => {e.target.src = DEFAULT_AVATAR_ICON}}
                            />
                        </Link>
                        <div className={HeaderStyles.menuUserInfo}>
                            <span className={HeaderStyles.menuUserTitle}>Профиль пользователя</span>
                            <Link to="/profile" className={HeaderStyles.menuUsername} onClick={() => setIsOpen(false)}>
                                {userNickname}
                            </Link>
                        </div>
                    </div>

                    <nav className={HeaderStyles.menuNavBlock}>
                        <Link to="/profile/titles" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/titless.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Тайтлы</span>
                        </Link>
                        <Link to="/profile/comments" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/comment.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Комментарии</span>
                        </Link>
                        <Link to="/profile/collections" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/collections.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Коллекции</span>
                        </Link>
                        <Link to="/profile/reviews" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/reviews.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Отзывы</span>
                        </Link>
                        <Link to="/profile/history" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/history.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>История просмотров</span>
                        </Link>

                        <hr className={HeaderStyles.menuNavSeparator} />

                        <Link to="/catalog" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/titles.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Все тайтлы</span>
                        </Link>
                        <Link to="/collections" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/mycollections.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Все коллекции</span>
                        </Link>

                        <hr className={HeaderStyles.menuNavSeparator} />

                        <Link to="/settings" className={HeaderStyles.menuNavItem} onClick={() => setIsOpen(false)}>
                            <img src="/assets/img/svg/settings.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Настройки</span>
                        </Link>

                        <a href="#" onClick={exitAccount} className={`${HeaderStyles.menuNavItem} ${HeaderStyles.menuNavLogout}`}>
                            <img src="/assets/img/svg/logout.svg" alt="" className={HeaderStyles.menuNavIcon} />
                            <span className={HeaderStyles.menuNavText}>Выйти из аккаунта</span>
                        </a>
                    </nav>
                </div>
            )}
        </div>
    )
}

export default Header