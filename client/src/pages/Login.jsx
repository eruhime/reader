import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LogStyles from '../assets/style/log.module.scss'

const Login = ({ onLogin }) => {
    const navigate = useNavigate()
    const [activeTab, setTab] = useState('login')
    const [errorText, setErrorText] = useState('')

    const [emailVal, setEmailVal] = useState('')
    const [passVal, setPassVal] = useState('')
    
    const [regEmail, setRegEmail] = useState('')
    const [regPass, setRegPass] = useState('')
    const [regPassConf, setRegPassConf] = useState('')

    const authIn = async () => {
        if (!emailVal || !passVal) return setErrorText('заполните все поля')
        setErrorText('')
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailVal, password: passVal })
            })
            if (res.ok) {
                const userData = await res.json()
                onLogin(userData)
                navigate('/')
            } else { setErrorText('неверные данные') }
        } catch (e) { setErrorText('ошибка сервера') }
    }

    const registerUser = async () => {
        if (!regEmail || !regPass || !regPassConf) return setErrorText('заполните все поля')
        if (regPass !== regPassConf) return setErrorText('пароли не совпадают')
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: regEmail, password: regPass })
            })
            if (res.ok) {
                const userData = await res.json()
                onLogin(userData)
                navigate('/')
            } else { setErrorText('ошибка регистрации') }
        } catch (e) { setErrorText('ошибка сервера') }
    }

    return (
        <div className={LogStyles.pageWrapper}>
            <div className={LogStyles.logoContainer}>
                <h1 className={LogStyles.logoText}>Eruhime</h1>
            </div>

            <div className={LogStyles.authCard}>
                <div className={LogStyles.authTabs}>
                    <div
                        className={`${LogStyles.tabItem} ${activeTab === 'login' ? LogStyles.active : ''}`}
                        onClick={() => { setTab('login'); setErrorText(''); }}
                    >Вход</div>
                    <div
                        className={`${LogStyles.tabItem} ${activeTab === 'register' ? LogStyles.active : ''}`}
                        onClick={() => { setTab('register'); setErrorText(''); }}
                    >Регистрация</div>
                </div>

                {errorText && <div className={LogStyles.errorMessage}>{errorText}</div>}

                {/* Таб Входа */}
                <div className={`${LogStyles.tabContent} ${activeTab === 'login' ? LogStyles.active : ''}`}>
                    <div className={LogStyles.inputGroup}>
                        <input
                            type="text"
                            className={LogStyles.inputField}
                            placeholder="Email"
                            value={emailVal}
                            onChange={e => setEmailVal(e.target.value)}
                        />
                        <input
                            type="password"
                            className={LogStyles.inputField}
                            placeholder="Пароль"
                            value={passVal}
                            onChange={e => setPassVal(e.target.value)}
                        />
                    </div>
                    <button className={LogStyles.btnPrimary} onClick={authIn}>Войти</button>
                </div>

                {/* Таб Регистрации */}
                <div className={`${LogStyles.tabContent} ${activeTab === 'register' ? LogStyles.active : ''}`}>
                    <div className={LogStyles.inputGroup}>
                        <input
                            type="email"
                            className={LogStyles.inputField}
                            placeholder="Email"
                            value={regEmail}
                            onChange={e => setRegEmail(e.target.value)}
                        />
                        <input
                            type="password"
                            className={LogStyles.inputField}
                            placeholder="Придумайте пароль"
                            value={regPass}
                            onChange={e => setRegPass(e.target.value)}
                        />
                        <input
                            type="password"
                            className={LogStyles.inputField}
                            placeholder="Повторите пароль"
                            value={regPassConf}
                            onChange={e => setRegPassConf(e.target.value)}
                        />
                    </div>
                    <button className={LogStyles.btnPrimary} onClick={registerUser}>Создать аккаунт</button>
                    <div className={LogStyles.agreementText}>
                        регистрируясь, вы соглашаетесь с <br/>
                        <Link to="/terms" className={LogStyles.agreementLink}>условиями использования</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login