import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CreateCollectionsStyles from '../assets/style/createcollections.module.scss'
import Search from '../components/Search'
import TitleCard from '../components/TitleCard'

const CreateColections = () => {
    const navigate = useNavigate()

    const [colName, setColName] = useState('')
    const [desc, setDesc] = useState('')
    const [addedItems, setAddedItems] = useState([])

    const [showSearch, setShowSearch] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [availableTitles, setAvailableTitles] = useState([])
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchTitles = async () => {
            try {
                const res = await fetch('/api/titles/search-list')
                if (res.ok) {
                    const data = await res.json()
                    setAvailableTitles(data)
                }
            } catch (e) {
                // Ошибки не логируем
            }
        }
        fetchTitles()
    }, [])

    const handleAddItem = (item) => {
        if (!addedItems.find(i => i.id === item.id)) {
            setAddedItems([...addedItems, item])
        }
        setShowSearch(false)
        setSearchQuery('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!colName.trim()) {
            alert('название обязательно!')
            return
        }

        try {
            const itemIds = addedItems.map(item => item.id)
            const payload = {
                name: colName,
                description: desc,
                items: itemIds
            }

            const res = await fetch('/api/collections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            if (res.ok) {
                const newCol = await res.json()
                navigate(`/collections/view/${newCol.id}`)
            } else {
                setError('ошибка сервера при сохранении')
            }
        } catch (e) {
            setError('ошибка сети')
        }
    }

    return (
        <div className={CreateCollectionsStyles.mainWrapper}>
            <div className={CreateCollectionsStyles.formContainer}>

                <div className={CreateCollectionsStyles.breadcrumbs}>
                    <Link to="/collections" className={CreateCollectionsStyles.breadcrumbLink}>Коллекции</Link>
                    <span className={CreateCollectionsStyles.breadcrumbSeparator}>/</span>
                    <span className={CreateCollectionsStyles.breadcrumbCurrent}>Создание</span>
                </div>

                {error && <div className={CreateCollectionsStyles.errorMessage}>{error}</div>}

                <form onSubmit={handleSubmit} className={CreateCollectionsStyles.mainForm}>

                    <div className={CreateCollectionsStyles.formGroup}>
                        <label htmlFor="collection-name" className={CreateCollectionsStyles.formLabel}>Название коллекции</label>
                        <input
                            type="text"
                            id="collection-name"
                            className={CreateCollectionsStyles.formControl}
                            value={colName}
                            onChange={(e) => setColName(e.target.value)}
                            placeholder="Введите название..."
                        />
                    </div>

                    <div className={CreateCollectionsStyles.formGroup}>
                        <label htmlFor="collection-description" className={CreateCollectionsStyles.formLabel}>Описание коллекции (необязательно)</label>
                        <textarea
                            id="collection-description"
                            className={`${CreateCollectionsStyles.formControl} ${CreateCollectionsStyles.formTextarea}`}
                            rows={6}
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                        ></textarea>
                    </div>

                    <div className={CreateCollectionsStyles.formGroup}>
                        <label className={CreateCollectionsStyles.formLabel}>Элементы коллекции</label>

                        {/* Твоя сетка: добавил itemsGridFlex, чтобы работала твоя верстка */}
                        <div className={`${CreateCollectionsStyles.collectionItemsGrid} ${CreateCollectionsStyles.itemsGridFlex}`}>

                            <button
                                type="button"
                                className={CreateCollectionsStyles.addElementCard}
                                onClick={() => setShowSearch(true)}
                            >
                                <div className={CreateCollectionsStyles.addElementVisual}>
                                    <span className={CreateCollectionsStyles.plusIcon}>+</span>
                                </div>
                                {/* Если текст мешает, его можно оставить скрытым через твой CSS */}
                                <div className={CreateCollectionsStyles.addElementInfo}>
                                    <span className={CreateCollectionsStyles.addElementTitle}>добавить элемент</span>
                                </div>
                            </button>

                            {addedItems.map(item => (
                                <div key={item.id} className={CreateCollectionsStyles.addedItemFixedWidth}>
                                    <TitleCard data={item} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={CreateCollectionsStyles.formActions}>
                        <button type="submit" className={`${CreateCollectionsStyles.btn} ${CreateCollectionsStyles.btnSubmit}`}>Создать</button>
                    </div>

                </form>
            </div>

            <Search
                isOpen={showSearch}
                onClose={() => setShowSearch(false)}
                currentQuery={searchQuery}
                onQueryChange={(e) => setSearchQuery(e.target.value)}
                searchResults={availableTitles.filter(item => 
                    item.title?.toLowerCase().includes(searchQuery.toLowerCase())
                )}
                onResultSelect={handleAddItem}
            />
        </div>
    )
}

export default CreateColections