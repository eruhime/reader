require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();

// --- НАСТРОЙКИ ---
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));
app.use(cors());

const SECRET_KEY = process.env.SECRET_KEY || 'secret_key_123';
const PORT = process.env.PORT || 5000;

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }
});

let pool = null;

// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ (ПОЛНАЯ СТРУКТУРА - 17 ТАБЛИЦ)
// ==========================================
const initApp = async () => {
    try {
        console.log('⏳ Подключение к MySQL...');
        
        // 1. Создаем базу, если нет
        const tempConn = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || 'root' 
        });

        await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`eruhime_db\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        await tempConn.end();

        console.log('✅ База данных активна.');

        // 2. Подключаемся к базе
        pool = mysql.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || 'root',
            database: 'eruhime_db',
            charset: 'utf8mb4',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        const conn = await pool.getConnection();

        // --- СОЗДАНИЕ ТАБЛИЦ (НИЧЕГО НЕ СОКРАЩЕНО) ---

        // 1. Users
        await conn.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                nickname VARCHAR(100) UNIQUE NOT NULL,
                role VARCHAR(20) DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 2. User Profiles
        await conn.query(`
            CREATE TABLE IF NOT EXISTS user_profiles (
                user_id INT PRIMARY KEY,
                gender VARCHAR(20) DEFAULT 'unknown',
                is_private BOOLEAN DEFAULT FALSE,
                avatar_path LONGTEXT,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 3. Categories
        await conn.query(`
            CREATE TABLE IF NOT EXISTS title_categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) UNIQUE NOT NULL
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);
        // Дефолтные категории
        const [cats] = await conn.query('SELECT count(*) as count FROM title_categories');
        if (cats[0].count === 0) {
            const defaultCats = ['Kami', 'Yokai', 'Yurei', 'Oni', 'Shichifukujin', 'Seiju', 'Seirei', 'Kaibutsu', 'Eiyu'];
            for (const c of defaultCats) await conn.query('INSERT INTO title_categories (name) VALUES (?)', [c]);
        }

        // 4. Titles
        await conn.query(`
            CREATE TABLE IF NOT EXISTS titles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                category_id INT,
                status VARCHAR(50) DEFAULT 'ongoing',
                cover_path LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES title_categories(id) ON DELETE SET NULL
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 5. Volumes
        await conn.query(`
            CREATE TABLE IF NOT EXISTS volumes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title_id INT NOT NULL,
                volume_number INT NOT NULL,
                UNIQUE KEY unique_vol (title_id, volume_number),
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 6. Chapters
        await conn.query(`
            CREATE TABLE IF NOT EXISTS chapters (
                id INT AUTO_INCREMENT PRIMARY KEY,
                volume_id INT NOT NULL,
                chapter_number DECIMAL(10,1) NOT NULL,
                content LONGTEXT, 
                word_count INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_chap (volume_id, chapter_number),
                FOREIGN KEY (volume_id) REFERENCES volumes(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 7. Comments
        await conn.query(`
            CREATE TABLE IF NOT EXISTS comments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                chapter_id INT NOT NULL,
                text TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 8. Comment Votes
        await conn.query(`
            CREATE TABLE IF NOT EXISTS comment_votes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                comment_id INT NOT NULL,
                user_id INT NOT NULL,
                vote TINYINT NOT NULL, 
                UNIQUE KEY unique_vote (comment_id, user_id),
                FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 9. Reviews
        await conn.query(`
            CREATE TABLE IF NOT EXISTS reviews (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title_id INT NOT NULL,
                review_title VARCHAR(255),
                text TEXT,
                score INT,
                status VARCHAR(20) DEFAULT 'neutral',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_review (user_id, title_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 10. Title Ratings
        await conn.query(`
            CREATE TABLE IF NOT EXISTS title_ratings (
                title_id INT PRIMARY KEY,
                avg_score DECIMAL(3,1) DEFAULT 0,
                votes_count INT DEFAULT 0,
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
            )
        `);

        // 11. Collections
        await conn.query(`
            CREATE TABLE IF NOT EXISTS collections (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 12. Collection Titles
        await conn.query(`
            CREATE TABLE IF NOT EXISTS collection_titles (
                collection_id INT NOT NULL,
                title_id INT NOT NULL,
                position INT DEFAULT 0,
                PRIMARY KEY (collection_id, title_id),
                FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
            )
        `);

        // 13. Collection Saves
        await conn.query(`
            CREATE TABLE IF NOT EXISTS collection_saves (
                user_id INT NOT NULL,
                collection_id INT NOT NULL,
                PRIMARY KEY (user_id, collection_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
            )
        `);

        // 14. Collection Views
        await conn.query(`
            CREATE TABLE IF NOT EXISTS collection_views (
                collection_id INT NOT NULL,
                user_id INT NOT NULL,
                viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_view (collection_id, user_id),
                FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
            )
        `);

        // 15. User Title Lists
        await conn.query(`
            CREATE TABLE IF NOT EXISTS user_title_lists (
                user_id INT NOT NULL,
                title_id INT NOT NULL,
                list_type ENUM('reading','read','dropped','favorite','postponed') NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, title_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
        `);

        // 16. Reading History
        await conn.query(`
            CREATE TABLE IF NOT EXISTS reading_history (
                user_id INT NOT NULL,
                chapter_id INT NOT NULL,
                last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, chapter_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
            )
        `);

        // 17. Title Views
        await conn.query(`
            CREATE TABLE IF NOT EXISTS title_views (
                title_id INT NOT NULL,
                user_id INT NOT NULL,
                viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_view (title_id, user_id),
                FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        conn.release();
        console.log('✅ ВСЕ 17 ТАБЛИЦ СОЗДАНЫ УСПЕШНО.');

        // Запуск
        app.listen(PORT, () => {
            console.log(`🚀 СЕРВЕР ЗАПУЩЕН: http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error('❌ FATAL ERROR:', err);
    }
};

initApp();

// ==========================================
// 2. МАРШРУТЫ API (ПОЛНЫЙ ФУНКЦИОНАЛ)
// ==========================================

// --- AUTH (МЯГКАЯ ПРОВЕРКА АДМИНА) ---
app.post('/api/auth/register', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { email, password } = req.body;
        
        const [exists] = await conn.query('SELECT id FROM users WHERE email = ?', [email]);
        if (exists.length > 0) throw new Error('Email occupied');

        let nickname = email.split('@')[0];
        // Уникальность ника
        const [nickCheck] = await conn.query('SELECT id FROM users WHERE nickname = ?', [nickname]);
        if (nickCheck.length > 0) nickname += Math.floor(Math.random() * 1000);

        // Админ, если в почте есть elvira
        const role = email.toLowerCase().includes('elvira') ? 'admin' : 'user';
        const hashed = await bcrypt.hash(password, 10);

        const [uRes] = await conn.query(
            `INSERT INTO users (email, password_hash, nickname, role) VALUES (?, ?, ?, ?)`,
            [email, hashed, nickname, role]
        );
        const userId = uRes.insertId;

        // Дефолтная аватарка
        await conn.query(`INSERT INTO user_profiles (user_id, avatar_path) VALUES (?, ?)`, [userId, '/assets/img/default.jpg']);

        await conn.commit();
        const token = jwt.sign({ id: userId, role }, SECRET_KEY);
        // Возвращаем аватарку сразу
        res.json({ token, user: { id: userId, email, nickname, role, avatar: '/assets/img/default.jpg' } });

    } catch (e) {
        await conn.rollback();
        res.status(500).json({ error: e.message });
    } finally {
        conn.release();
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        // Достаем аватарку через JOIN
        const [rows] = await pool.query(
            `SELECT u.id, u.email, u.password_hash, u.nickname, u.role, 
             COALESCE(p.avatar_path, '/assets/img/default.jpg') as avatar_path 
             FROM users u 
             LEFT JOIN user_profiles p ON u.id = p.user_id 
             WHERE u.email = ?`, 
            [email]
        );
        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(400).json({ message: 'Invalid password' });

        const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY);
        res.json({ 
            token, 
            user: { id: user.id, email: user.email, nickname: user.nickname, role: user.role, avatar: user.avatar_path } 
        });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- ПРОФИЛЬ (ИСПРАВЛЕНИЕ ЗАВИСАНИЯ) ---
app.get('/api/user/profile', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.status(404).json({ message: 'No ID' }); // Не виснуть, если нет ID

        const [rows] = await pool.query(`
            SELECT u.id, u.nickname, u.role, 
            COALESCE(p.avatar_path, '/assets/img/default.jpg') as avatar_path, 
            p.gender, p.is_private 
            FROM users u 
            LEFT JOIN user_profiles p ON u.id = p.user_id 
            WHERE u.id = ?`, [userId]);
            
        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
        
        res.json(rows[0]);
    } catch (e) { 
        console.error(e);
        res.status(500).json({ error: e.message }); 
    }
});

// --- ДАННЫЕ ПРОФИЛЯ (ИСПРАВЛЕНИЕ ЗАВИСАНИЯ) ---
// Если данных нет, вернет пустой массив [], и страница загрузится!
app.get('/api/user/titles', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.json([]); 

        const [rows] = await pool.query(`
            SELECT t.id, t.name as title, t.cover_path as image, t.status, l.list_type 
            FROM user_title_lists l
            JOIN titles t ON l.title_id = t.id
            WHERE l.user_id = ?
        `, [userId]);
        res.json(rows);
    } catch (e) { 
        console.error(e);
        res.json([]); // Возвращаем пустоту, чтобы не ломать фронтенд
    }
});

app.get('/api/user/comments', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.json([]); 

        const [rows] = await pool.query(`
            SELECT c.*, t.name as title_name, t.cover_path as title_image, c.chapter_id 
            FROM comments c
            JOIN chapters ch ON c.chapter_id = ch.id
            JOIN volumes v ON ch.volume_id = v.id
            JOIN titles t ON v.title_id = t.id
            WHERE c.user_id = ?
            ORDER BY c.created_at DESC
        `, [userId]);
        res.json(rows);
    } catch (e) { res.json([]); }
});

app.get('/api/user/collections', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.json([]); 
        const [rows] = await pool.query(`SELECT * FROM collections WHERE user_id = ?`, [userId]);
        res.json(rows);
    } catch (e) { res.json([]); }
});

app.get('/api/user/reviews', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.json([]); 

        const [rows] = await pool.query(`
            SELECT r.*, t.name as title_name, t.cover_path as title_image 
            FROM reviews r
            JOIN titles t ON r.title_id = t.id
            WHERE r.user_id = ?
            ORDER BY r.created_at DESC
        `, [userId]);
        res.json(rows);
    } catch (e) { res.json([]); }
});

app.get('/api/user/history', async (req, res) => {
    try {
        const userId = req.query.userId;
        if (!userId) return res.json([]); 

        const [rows] = await pool.query(`
            SELECT t.id as title_id, t.name as title, t.cover_path as image, 
                   c.chapter_number, v.volume_number, rh.last_read_at
            FROM reading_history rh
            JOIN chapters c ON rh.chapter_id = c.id
            JOIN volumes v ON c.volume_id = v.id
            JOIN titles t ON v.title_id = t.id
            WHERE rh.user_id = ?
            ORDER BY rh.last_read_at DESC
        `, [userId]);
        res.json(rows);
    } catch (e) { res.json([]); }
});

// --- АДМИНКА ---
app.get('/api/categories', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM title_categories');
        res.json(rows);
    } catch (e) { res.status(500).json({error: e.message}); }
});

app.post('/api/titles', upload.single('cover'), async (req, res) => {
    try {
        const { name, description, category, status } = req.body;
        let coverPath = null;
        if (req.file) {
            const b64 = Buffer.from(req.file.buffer).toString('base64');
            coverPath = `data:${req.file.mimetype};base64,${b64}`;
        }

        const [cRows] = await pool.query('SELECT id FROM title_categories WHERE name = ?', [category]);
        const catId = cRows.length ? cRows[0].id : null;

        const [resDb] = await pool.query(
            `INSERT INTO titles (name, description, category_id, status, cover_path) VALUES (?, ?, ?, ?, ?)`,
            [name, description, catId, status, coverPath]
        );
        
        await pool.query('INSERT INTO title_ratings (title_id) VALUES (?)', [resDb.insertId]);

        res.json({ id: resDb.insertId, message: 'Created' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/titles/search-list', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.id, t.name as title, t.status, c.name as category, t.cover_path as image 
            FROM titles t 
            LEFT JOIN title_categories c ON t.category_id = c.id 
            ORDER BY t.created_at DESC
        `);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- CHAPTERS ---
app.post('/api/titles/:id/chapters', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const titleId = req.params.id;
        const { volume, number, text } = req.body; 
        
        let volId;
        const [vRows] = await conn.query('SELECT id FROM volumes WHERE title_id = ? AND volume_number = ?', [titleId, volume]);
        if (vRows.length > 0) {
            volId = vRows[0].id;
        } else {
            const [newVol] = await conn.query('INSERT INTO volumes (title_id, volume_number) VALUES (?, ?)', [titleId, volume]);
            volId = newVol.insertId;
        }

        await conn.query(
            `INSERT INTO chapters (volume_id, chapter_number, content) VALUES (?, ?, ?)`,
            [volId, number, text]
        );

        await conn.commit();
        res.json({ success: true });
    } catch (e) {
        await conn.rollback();
        res.status(500).json({ error: e.message });
    } finally {
        conn.release();
    }
});

// --- CATALOG ---
app.get('/api/titles', async (req, res) => {
    try {
        const query = `
            SELECT t.id, t.name, t.cover_path, t.status, c.name as category_name, tr.avg_score
            FROM titles t
            LEFT JOIN title_categories c ON t.category_id = c.id
            LEFT JOIN title_ratings tr ON t.id = tr.title_id
            ORDER BY t.created_at DESC
        `;
        const [rows] = await pool.query(query);
        res.json(rows);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/titles/:id', async (req, res) => {
    try {
        const titleId = req.params.id;
        const [tRows] = await pool.query(`
            SELECT t.*, c.name as category_name, tr.avg_score, tr.votes_count
            FROM titles t
            LEFT JOIN title_categories c ON t.category_id = c.id
            LEFT JOIN title_ratings tr ON t.id = tr.title_id
            WHERE t.id = ?
        `, [titleId]);
        
        if (tRows.length === 0) return res.status(404).json({ message: 'Not found' });

        const [vRows] = await pool.query(`SELECT * FROM volumes WHERE title_id = ? ORDER BY volume_number`, [titleId]);
        const volumes = [];
        for (const vol of vRows) {
            const [cRows] = await pool.query(`SELECT id, chapter_number, created_at FROM chapters WHERE volume_id = ? ORDER BY chapter_number`, [vol.id]);
            volumes.push({ ...vol, chapters: cRows });
        }

        res.json({ ...tRows[0], volumes });
    } catch (e) { res.status(500).json({ error: e.message }); }
});