import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import CollectionsStyles from '../assets/style/collections.module.scss'
import CollectionCard from '../components/CollectionCard'

const Collections = () => {
    const [collections, setCollections] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                const res = await fetch('/api/collections')
                if (res.ok) {
                    const data = await res.json()
                    setCollections(data)
                }
            } catch (e) {
                // Ошибка обрабатывается молча или через UI, без логов в консоль
            } finally {
                setLoading(false)
            }
        }
        fetchCollections()
    }, [])

    return (
        <div className={CollectionsStyles.bodyWrapper}>
            <main className={CollectionsStyles.catalogContainer}>

                <div className={CollectionsStyles.collectionsHeader}>
                    <h1 className={CollectionsStyles.pageTitle}>Коллекции</h1>
                    <Link to="/collections/create" className={CollectionsStyles.btnCreate}>
                        <img 
                            src="/assets/img/svg/add.svg" 
                            alt="Создать" 
                            width="16" 
                            height="16" 
                            className={CollectionsStyles.btnCreateIcon} 
                        />
                        <span className={CollectionsStyles.btnCreateText}>Создать</span>
                    </Link>
                </div>

                <div className={CollectionsStyles.cardGrid}>
                    {loading ? (
                        <p className={CollectionsStyles.loadingMessage}>загрузка коллекций...</p>
                    ) : collections.length === 0 ? (
                        <p className={CollectionsStyles.emptyMessage}>у вас пока нет коллекций</p>
                    ) : (
                        collections.map((item) => (
                            <CollectionCard key={item.id} data={item} />
                        ))
                    )}
                </div>

            </main>
        </div>
    )
}


export default Collections