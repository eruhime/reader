import React, { useState, useEffect, useRef } from 'react';
import styles from '../assets/style/addtitle.module.scss';
import Search from '../components/Search'; 

const AccordionBlock = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const contentRef = useRef(null);

    useEffect(() => {
        if (contentRef.current) {
            contentRef.current.style.maxHeight = isOpen ? 'none' : '0px'; 
        }
    }, [isOpen, children]);

    return (
        <div className={styles.accordionWrapper}>
            <button className={styles.accordionHeader} onClick={() => setIsOpen(!isOpen)} type="button">
                {title}
            </button>
            <div ref={contentRef} className={styles.accordionBody}>
                <div className={styles.accordionContentBox}>{children}</div>
            </div>
        </div>
    );
};

const StoryMetaFields = ({ data, onChange, onFileChange, preview }) => {
    return (
        <>
            <div className={styles.storyCreationGrid}>
                <div className={styles.storyInputsColumn}>
                    <div>
                        <label className={styles.inputLabel}>Название</label>
                        <input type="text" className={styles.textInput} value={data.title} onChange={e => onChange('title', e.target.value)} />
                    </div>
                    <div>
                        <label className={styles.inputLabel}>Категория</label>
                        <select className={styles.selectInput} value={data.category} onChange={e => onChange('category', e.target.value)}>
                            {['Kami', 'Yōkai', 'Oni', 'Seijū', 'Yūrei', 'Shichifukujin'].map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className={styles.inputLabel}>Статус</label>
                        <select className={styles.selectInput} value={data.status} onChange={e => onChange('status', e.target.value)}>
                            <option value="ongoing">Ongoing</option>
                            <option value="finished">Finished</option>
                        </select>
                    </div>
                </div>
                <div className={styles.storyCoverColumn}>
                    <label className={styles.inputLabel}>Обложка</label>
                    <label className={styles.coverUploadContainer}>
                        <input type="file" className={styles.fileInputHidden} accept="image/*" onChange={onFileChange} />
                        {preview ? (
                            <img src={preview} alt="" className={styles.coverImagePreview} />
                        ) : (
                            <span className={styles.uploadPlusIcon}>+</span>
                        )}
                    </label>
                </div>
            </div>
            <div>
                <label className={styles.inputLabel}>Описание</label>
                <textarea className={styles.textAreaInput} value={data.description} onChange={e => onChange('description', e.target.value)} />
            </div>
        </>
    );
};

const StoryCreateForm = ({ onUpdate }) => {
    const [formData, setFormData] = useState({ title: '', category: 'Kami', status: 'ongoing', description: '', cover: null });
    const [preview, setPreview] = useState(null);

    const handleChange = (field, value) => setFormData({ ...formData, [field]: value });
    const handleFile = (e) => {
        if (e.target.files[0]) {
            setFormData({ ...formData, cover: e.target.files[0] });
            setPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        Object.keys(formData).forEach(k => data.append(k, formData[k]));
        
        try {
            await fetch('/api/titles', { method: 'POST', body: data });
            setFormData({ title: '', category: 'Kami', status: 'ongoing', description: '', cover: null });
            setPreview(null);
            if (onUpdate) onUpdate();
        } catch (e) {}
    };

    return (
        <form onSubmit={handleSubmit}>
            <StoryMetaFields data={formData} onChange={handleChange} onFileChange={handleFile} preview={preview} />
            <button className={styles.actionButtonPrimary}>Создать историю</button>
        </form>
    );
};

const ChapterAddForm = () => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [selectedTitle, setSelectedTitle] = useState(null);
    const [chapters, setChapters] = useState([{ id: 1, volume: '', chapter: '', text: '' }]);

    const handleTitleSelect = (item) => {
        setSelectedTitle(item);
        setIsSearchOpen(false);
    };

    const addFieldBlock = () => {
        setChapters([...chapters, { id: Date.now(), volume: '', chapter: '', text: '' }]);
    };

    const updateChapter = (id, field, value) => {
        setChapters(chapters.map(ch => ch.id === id ? { ...ch, [field]: value } : ch));
    };

    const handleSubmit = async () => {
        if (!selectedTitle) return;
        try {
            await fetch(`/api/titles/${selectedTitle.id}/chapters/batch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chapters })
            });
            setChapters([{ id: 1, volume: '', chapter: '', text: '' }]);
            setSelectedTitle(null);
        } catch (e) {}
    };

    return (
        <div className={styles.formGroup}>
            {!selectedTitle ? (
                <button type="button" className={styles.searchButton} onClick={() => setIsSearchOpen(true)}>
                    Найти и выбрать тайтл
                </button>
            ) : (
                <div className={styles.selectedTitleBox}>
                    <span className={styles.selectedTitleText}>{selectedTitle.title}</span>
                    <button type="button" className={styles.changeTitleBtn} onClick={() => setSelectedTitle(null)}>Сменить</button>
                </div>
            )}

            {chapters.map((ch) => (
                <div key={ch.id} className={styles.chapterItemBlock}>
                    <div className={styles.chapterRowGrid}>
                        <div style={{flex: 1}}>
                            <label className={styles.inputLabel}>Том</label>
                            <input type="number" className={`${styles.textInput} ${styles.smallNumberInput}`} placeholder="1" value={ch.volume} onChange={e => updateChapter(ch.id, 'volume', e.target.value)} />
                        </div>
                        <div style={{flex: 1}}>
                            <label className={styles.inputLabel}>Глава</label>
                            <input type="number" className={`${styles.textInput} ${styles.smallNumberInput}`} placeholder="1" value={ch.chapter} onChange={e => updateChapter(ch.id, 'chapter', e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <label className={styles.inputLabel}>Текст главы</label>
                        <textarea className={styles.textAreaInput} placeholder="Вставьте текст..." value={ch.text} onChange={e => updateChapter(ch.id, 'text', e.target.value)} />
                    </div>
                </div>
            ))}

            <button type="button" className={styles.addButtonDashed} onClick={addFieldBlock}>
                + Добавить дополнительную главу
            </button>

            <button className={styles.actionButtonPrimary} onClick={handleSubmit}>Сохранить все главы</button>

            {isSearchOpen && (
                <Search 
                    isOpen={isSearchOpen} 
                    onClose={() => setIsSearchOpen(false)} 
                    searchResults={[]} 
                    onResultSelect={handleTitleSelect} 
                />
            )}
        </div>
    );
};

const ImportForm = () => {
    const [formData, setFormData] = useState({ title: '', category: 'Kami', status: 'ongoing', description: '', cover: null });
    const [preview, setPreview] = useState(null);

    const handleChange = (field, value) => setFormData({ ...formData, [field]: value });
    const handleFile = (e) => {
        if (e.target.files[0]) {
            setFormData({ ...formData, cover: e.target.files[0] });
            setPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    return (
        <div>
            <StoryMetaFields data={formData} onChange={handleChange} onFileChange={handleFile} preview={preview} />
            <div className={styles.importSectionWrapper}>
                <div className={styles.importOptionsGrid}>
                    <div className={styles.importOptionBox}>
                        <label className={styles.inputLabel}>1. Импортировать папку текста</label>
                        <div className={styles.folderSelectArea}>
                            <input type="file" className={styles.fileInputHidden} id="folderImp" webkitdirectory="" directory="" />
                            <label htmlFor="folderImp" className={styles.folderLabelText}>
                                📂 Выбрать папку
                            </label>
                        </div>
                    </div>
                    <div className={styles.importOptionBox}>
                        <label className={styles.inputLabel}>2. Вставить огромный текст</label>
                        <textarea className={styles.textAreaInput} style={{height: '100px'}} placeholder="Вставьте весь текст здесь..." />
                    </div>
                </div>
            </div>
            <button className={styles.actionButtonPrimary}>Начать умный импорт</button>
        </div>
    );
};

const AdminPage = () => {
    const [sidebarList, setSidebarList] = useState([]);

    const loadData = async () => {
        try {
            const res = await fetch('/api/titles');
            if (res.ok) setSidebarList(await res.json());
        } catch (e) {}
    };

    useEffect(() => { loadData(); }, []);

    const toggleStatus = async (id) => {
        try {
            const updated = sidebarList.map(item => item.id === id ? { ...item, status: item.status === 'ongoing' ? 'finished' : 'ongoing' } : item);
            setSidebarList(updated);
        } catch (e) {}
    };

    const deleteTitle = async (id) => {
        if(window.confirm('Удалить?')) {
            try {
                await fetch(`/api/titles/${id}`, { method: 'DELETE' });
                setSidebarList(sidebarList.filter(item => item.id !== id));
            } catch (e) {}
        }
    };

    return (
        <div className={styles.pageWrapper}>
            <div className={styles.contentContainer}>
                
                <div className={styles.mainLayout}>
                    <main className={styles.leftColumn}>
                        <AccordionBlock title="1. Создать новую историю" defaultOpen={true}>
                            <StoryCreateForm onUpdate={loadData} />
                        </AccordionBlock>
                        <AccordionBlock title="2. Добавить главу">
                            <ChapterAddForm />
                        </AccordionBlock>
                        <AccordionBlock title="3. Импорт (Mass Upload)">
                            <ImportForm />
                        </AccordionBlock>
                    </main>

                    <aside className={styles.rightSidebar}>
                        <div className={styles.sidebarWrapper}>
                            <h3 className={styles.sidebarHeaderTitle}>Список историй</h3>
                            <div className={styles.cardsContainer}>
                                {sidebarList.map(item => (
                                    <div key={item.id} className={styles.titleCard}>
                                        <img src={item.image || '/assets/img/default.jpg'} alt="" className={styles.cardCover} />
                                        <div className={styles.cardInfo}>
                                            <div>
                                                <h4 className={styles.cardTitle} title={item.title}>{item.title}</h4>
                                                <div className={styles.cardCategory}>{item.category}</div>
                                            </div>
                                            <button 
                                                type="button"
                                                className={`${styles.statusToggleButton} ${item.status === 'ongoing' ? styles.statusOngoing : styles.statusFinished}`}
                                                onClick={() => toggleStatus(item.id)}
                                            >
                                                {item.status}
                                            </button>
                                        </div>
                                        <button className={styles.deleteCardButton} onClick={() => deleteTitle(item.id)}>
                                            <img src="/assets/img/svg/delete.svg" alt="" className={styles.deleteIcon} /> 
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;