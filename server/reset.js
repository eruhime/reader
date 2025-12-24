// reset.js
require('dotenv').config();
const mysql = require('mysql2/promise');

async function reset() {
    // Подключаемся просто к MySQL, без выбора конкретной базы
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS || 'root' // Твой пароль
    });

    console.log('🗑️ Удаляем старую базу eruhime_db...');
    await connection.query(`DROP DATABASE IF EXISTS \`eruhime_db\``);
    console.log('✅ База удалена. Чистый лист.');
    await connection.end();
}

reset().catch(console.error);