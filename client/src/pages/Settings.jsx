import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import SettingStyles from '../assets/style/setting.module.scss'

const Settings = () => {
    const fileInputRef = useRef(null)

    const [userData, setUserData] = useState({
        nickname: '',
        gender: 'none',
        privacy: 'public',
        avatarUrl: ''
    })

    const [nickStatus, setNickStatus] = useState(null)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/api/user/settings')
                if (response.ok) {
                    const data = await response.json()
                    // Даже если бэкенд пришлет поле 'about', мы его не сохраняем в стейт
                    setUserData({
                        nickname: data.nickname || '',
                        gender: data.gender || 'none',
                        privacy: data.privacy || 'public',
                        avatarUrl: data.avatarUrl || ''
                    })
                }
            } catch (err) {}
        }
        fetchData()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target
        setUserData(prev => ({ ...prev, [name]: value }))

        if (name === 'nickname') {
            checkNickname(value)
        }
    }

    const checkNickname = async (nick) => {
        const trimmedNick = nick.trim()
        if (trimmedNick.length < 3) {
            setNickStatus(null)
            return
        }

        try {
            const res = await fetch(`/api/check-nick?nick=${trimmedNick}`)
            if (res.ok) {
                const data = await res.json()
                setNickStatus(data.available ? 'free' : 'taken')
            }
        } catch (e) {
            setNickStatus(null)
        }
    }

    const handleFileChange = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append('avatar', file)

        try {
            const res = await fetch('/api/user/avatar', {
                method: 'POST',
                body: formData
            })
            if (res.ok) {
                const data = await res.json()
                setUserData(prev => ({ ...prev, avatarUrl: data.url }))
            }
        } catch (e) {
            alert('Ошибка при загрузке изображения')
        }
    }

    const deleteAvatar = async () => {
        try {
            const res = await fetch('/api/user/avatar', { method: 'DELETE' })
            if (res.ok) {
                setUserData(prev => ({ ...prev, avatarUrl: '' }))
            }
        } catch (e) {
            alert('Не удалось удалить фото')
        }
    }

    const saveAll = async (e) => {
        e.preventDefault()
        
        if (userData.nickname.trim().length < 3) {
            alert('Никнейм слишком короткий!')
            return
        }

        if (nickStatus === 'taken') {
            alert('Никнейм уже занят!')
            return
        }

        try {
            const res = await fetch('/api/user/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            })
            if (res.ok) {
                alert('Настройки успешно сохранены!')
            }
        } catch (e) {
            alert('Ошибка при сохранении данных')
        }
    }

    return (
        <main className={SettingStyles.settingsContainer}>
            <section className={`${SettingStyles.settingsCard} ${SettingStyles.avatarCard}`}>
                <header className={SettingStyles.cardHeader}>
                    <Link to="/profile" className={SettingStyles.homeLink}>
                        <img src="/assets/img/svg/arrow_back.svg" alt="Назад" className={SettingStyles.iconImg} />
                    </Link>
                    <h2 className={SettingStyles.cardTitle}>Аватар</h2>
                </header>

                <div className={SettingStyles.avatarContent}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className={SettingStyles.inputHidden}
                        accept="image/*"
                        onChange={handleFileChange}
                    />

                    <div className={SettingStyles.uploadZone} onClick={() => fileInputRef.current.click()}>
                        <div className={SettingStyles.uploadPlaceholder}>
                            <img src="/assets/img/svg/cloud_upload.svg" alt="" className={SettingStyles.uploadIcon} />
                            <span className={SettingStyles.uploadText}>
                                Нажмите или<br />перетащите<br />изображение
                            </span>
                        </div>
                    </div>

                    {userData.avatarUrl && (
                        <figure className={SettingStyles.currentAvatarWrapper}>
                            <img src={userData.avatarUrl} alt="Аватар" className={SettingStyles.currentImg} />
                            <button className={SettingStyles.deleteBtn} type="button" onClick={deleteAvatar}>
                                <img src="/assets/img/svg/delete.svg" alt="" className={SettingStyles.deleteIcon} />
                            </button>
                        </figure>
                    )}
                </div>
            </section>

            <section className={`${SettingStyles.settingsCard} ${SettingStyles.infoCard}`}>
                <header className={SettingStyles.cardHeader}>
                    <h2 className={SettingStyles.cardTitle}>Информация</h2>
                </header>

                <form className={SettingStyles.settingsForm} onSubmit={saveAll}>
                    <div className={SettingStyles.formGroup}>
                        <label htmlFor="nickname" className={SettingStyles.formLabel}>Никнейм</label>
                        <input
                            type="text"
                            id="nickname"
                            name="nickname"
                            value={userData.nickname}
                            onChange={handleChange}
                            autoComplete="off"
                            className={`${SettingStyles.formInput} ${nickStatus === 'taken' ? SettingStyles.statusTaken : ''} ${nickStatus === 'free' ? SettingStyles.statusFree : ''}`}
                        />
                        {nickStatus === 'taken' && <span className={`${SettingStyles.statusMessage} ${SettingStyles.statusTaken}`}>Занято</span>}
                        {nickStatus === 'free' && <span className={`${SettingStyles.statusMessage} ${SettingStyles.statusFree}`}>Свободно</span>}
                    </div>

                    <div className={SettingStyles.formGroup}>
                        <label htmlFor="gender" className={SettingStyles.formLabel}>Пол</label>
                        <div className={SettingStyles.selectWrapper}>
                            <select id="gender" name="gender" className={SettingStyles.formSelect} value={userData.gender} onChange={handleChange}>
                                <option value="none">Не указан</option>
                                <option value="male">Мужской</option>
                                <option value="female">Женский</option>
                            </select>
                        </div>
                    </div>

                    <div className={SettingStyles.formGroup}>
                        <label htmlFor="privacy" className={SettingStyles.formLabel}>Тип профиля</label>
                        <div className={SettingStyles.selectWrapper}>
                            <select id="privacy" name="privacy" className={SettingStyles.formSelect} value={userData.privacy} onChange={handleChange}>
                                <option value="public">Публичный</option>
                                <option value="private">Приватный</option>
                            </select>
                        </div>
                    </div>

                    <button className={SettingStyles.saveBtn} type="submit">Сохранить всё</button>
                </form>
            </section>
        </main>
    )
}

export default Settings