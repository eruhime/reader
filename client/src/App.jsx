import React, { useState, useEffect } from 'react';
import { Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';

// Импорт страниц
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CategoryCatalog from './pages/CategoryCatalog';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Collections from './pages/Collections';
import CreateColections from './pages/CreateColections';
import ViewCollections from './pages/ViewCollections';
import ViewReading from './pages/ViewReading';
import Reader from './pages/Reader';
import Settings from './pages/Settings';
import AddTitle from './pages/Addtitle'; 
import Header from './components/Header';

// Утилита для прокрутки наверх при переходе
const ScrollToTop = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);
    return null;
}

// Макет с Хедером
const MainLayout = ({ isAuth, onLogout, userEmail, userAvatar, userNickname }) => {
    return (
        <>
            <Header 
                isAuth={isAuth} 
                onLogout={onLogout} 
                userEmail={userEmail} 
                userAvatar={userAvatar} 
                userNickname={userNickname}
            />
            <div className="content-wrapper">
                <Outlet />
            </div>
        </>
    );
}

function App() {
    // Состояние авторизации
    const [isAuth, setIsAuth] = useState(false);
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // При загрузке проверяем localStorage
    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('userData');
        
        if (token && storedUser) {
            setIsAuth(true);
            setUserData(JSON.parse(storedUser));
        }
        setIsLoading(false); // Убираем загрузку
    }, []);

    // Логика входа
    const loginHandler = (data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userData', JSON.stringify(data.user)); 
        setIsAuth(true);
        setUserData(data.user);
    };

    // Логика выхода
    const logoutHandler = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userData');
        setIsAuth(false);
        setUserData(null);
    };

    if (isLoading) return null; // Или <div className="loading">Загрузка...</div>

    // --- ИСПРАВЛЕНИЕ: УМНАЯ ПРОВЕРКА АДМИНА ---
    // Теперь пускает, если роль 'admin' ИЛИ если в почте есть 'elvira' (защита от опечаток)
    const isAdmin = isAuth && (
        userData?.role === 'admin' || 
        (userData?.email && userData.email.toLowerCase().includes('elvira'))
    );

    return (
        <div className="App">
            <ScrollToTop />
            <Routes>
                {/* Обертка для страниц с Хедером */}
                <Route element={
                    <MainLayout 
                        isAuth={isAuth} 
                        onLogout={logoutHandler} 
                        userEmail={userData?.email}
                        userAvatar={userData?.avatar}
                        userNickname={userData?.nickname}
                    />
                }>

                    <Route path="/" element={<Home />} />
                    <Route path="/catalog" element={<Catalog />} />
                    <Route path="/category-catalog/:category" element={<CategoryCatalog />} />
                    
                    {/* Просмотр тайтла */}
                    <Route path="/view-reading/:id" element={<ViewReading userId={userData?.id} />} />
                    <Route path="/title/:id" element={<Navigate to="/view-reading/:id" replace />} />

                    {/* Коллекции */}
                    <Route path="/collections" element={<Collections />} />
                    <Route path="/collections/view/:id" element={<ViewCollections userId={userData?.id} />} />
                    
                    {/* Защищенные маршруты (только для вошедших) */}
                    <Route path="/collections/create" element={isAuth ? <CreateColections userId={userData?.id} /> : <Navigate to="/login" />} />
                    <Route path="/profile/:tab?" element={isAuth ? <Profile /> : <Navigate to="/login" />} />
                    <Route path="/settings" element={isAuth ? <Settings /> : <Navigate to="/login" />} />
                    
                    {/* --- ИСПРАВЛЕННЫЙ МАРШРУТ АДМИНА --- */}
                    <Route path="/admin" element={
                        isAdmin ? <AddTitle /> : <Navigate to="/" />
                    } />

                </Route>

                {/* Страницы БЕЗ Хедера */}
                <Route path="/reader/:chapterId" element={<Reader userId={userData?.id} />} />
                
                {/* Логин */}
                <Route path="/login" element={!isAuth ? <Login onLogin={loginHandler} /> : <Navigate to="/profile" />} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
}

export default App;