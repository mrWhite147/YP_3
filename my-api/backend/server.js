const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

pool.on('connect', () => console.log('Подключение к PostgreSQL установлено'));
pool.on('error', (err) => console.error('Ошибка подключения к PostgreSQL:', err));

app.get('/api/items', async (req, res) => {
    try {
        const { heroes, rarities, search } = req.query;
        let query = `
            SELECT i.item_id, i.name, i.description, i.price, i.discount_percent, i.image_url, i.stock,
                    h.name as hero_name, r.name as rarity_name,
                    h.hero_id, r.rarity_id
            FROM items i
            LEFT JOIN heroes h ON i.hero_id = h.hero_id
            LEFT JOIN rarities r ON i.rarity_id = r.rarity_id`;
        const conditions = [];
        const values = [];
        let paramIndex = 1;
        if (heroes) {
            conditions.push(`i.hero_id = ANY($${paramIndex++})`);
            values.push(heroes.split(',').map(id => parseInt(id)));
        }
        if (rarities) {
            conditions.push(`i.rarity_id = ANY($${paramIndex++})`);
            values.push(rarities.split(',').map(id => parseInt(id)));
        }
        if (search) {
            conditions.push(`i.name ILIKE $${paramIndex++}`);
            values.push(`%${search}%`);
        }
        if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
        query += ' ORDER BY i.price DESC';
        const { rows } = await pool.query(query, values);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось получить предметы' });
    }
});

app.get('/api/heroes', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM heroes ORDER BY name');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось получить список героев' });
    }
});

app.get('/api/rarities', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM rarities');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Не удалось получить список редкостей' });
    }
});

app.get('/api/discounts', async (req, res) => {
    try {
        const { rows } = await pool.query('SELECT * FROM discount WHERE is_active = true');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка получения скидок' });
    }
});

app.get('/api/statuses', async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT * FROM statuses WHERE context = 'ORDER'");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка получения статусов' });
    }
});

app.post('/api/auth/register', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email и пароль обязательны' });
    try {
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
        
        const userRoleId = 2;
        const newUser = await pool.query('INSERT INTO users (email, password, role_id) VALUES ($1, $2, $3) RETURNING user_id, email, role_id', [email, password, userRoleId]);
        res.status(201).json({ message: 'Пользователь успешно зарегистрирован', user: newUser.rows[0] });
    } catch (error) {
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email и пароль обязательны' });
    try {
        const query = `
            SELECT u.user_id, u.email, u.password, u.discount_id, u.discount_expiry,
                    r.name as role_name, d.code as discount_code, d.discount_type, d.discount_value
            FROM users u
            JOIN roles r ON u.role_id = r.role_id
            LEFT JOIN discount d ON u.discount_id = d.discount_id
            WHERE u.email = $1`;
        const result = await pool.query(query, [email]);
        if (result.rows.length === 0) return res.status(401).json({ message: 'Неверные учетные данные' });

        const user = result.rows[0];
        if (password !== user.password) return res.status(401).json({ message: 'Неверные учетные данные' });

        res.json({
            user: {
                user_id: user.user_id,
                email: user.email,
                role: user.role_name.toUpperCase(),
                discount: user.discount_id ? {
                    id: user.discount_id,
                    code: user.discount_code,
                    type: user.discount_type,
                    value: user.discount_value,
                    expiry: user.discount_expiry
        } : null
    }
});
    } catch (error) {
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
});

app.post('/api/items', async (req, res) => {
    const { name, description, price, stock, discount_percent, hero_id, rarity_id, image_url } = req.body;
    if (!name || !price || !rarity_id) return res.status(400).json({ message: 'Название, цена и редкость обязательны' });
    try {
        const query = `INSERT INTO items (name, description, price, stock, discount_percent, hero_id, rarity_id, image_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *;`;
        const values = [name, description, price, stock || 0, discount_percent, hero_id, rarity_id, image_url];
        const { rows } = await pool.query(query, values);
        res.status(201).json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.put('/api/items/:id', async (req, res) => {
    const { id } = req.params;
    const { name, description, price, stock, discount_percent, hero_id, rarity_id, image_url } = req.body;
    if (!name || !price || !rarity_id) return res.status(400).json({ message: 'Название, цена и редкость обязательны' });
    try {
        const query = `UPDATE items SET name = $1, description = $2, price = $3, stock = $4, discount_percent = $5, hero_id = $6, rarity_id = $7, image_url = $8 WHERE item_id = $9 RETURNING *;`;
        const values = [name, description, price, stock || 0, discount_percent, hero_id, rarity_id, image_url, id];
        const { rows } = await pool.query(query, values);
        if (rows.length === 0) return res.status(404).json({ message: 'Товар не найден' });
        res.json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.delete('/api/items/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM items WHERE item_id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) return res.status(404).json({ message: 'Товар для удаления не найден' });
        res.status(200).json({ message: 'Товар успешно удален' });
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.post('/api/heroes', async (req, res) => {
    const { name } = req.body; if (!name) return res.status(400).json({ message: 'Имя героя обязательно' });
    try {
        const { rows } = await pool.query('INSERT INTO heroes (name) VALUES ($1) RETURNING *', [name]);
        res.status(201).json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.delete('/api/heroes/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM heroes WHERE hero_id = $1', [req.params.id]);
        res.status(200).json({ message: 'Герой удален' });
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.post('/api/rarities', async (req, res) => {
    const { name } = req.body; if (!name) return res.status(400).json({ message: 'Имя редкости обязательно' });
    try {
        const { rows } = await pool.query('INSERT INTO rarities (name) VALUES ($1) RETURNING *', [name]);
        res.status(201).json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка сервера' }); }
});

app.delete('/api/rarities/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM rarities WHERE rarity_id = $1', [req.params.id]);
        res.status(200).json({ message: 'Редкость удалена' });
    } catch (error) {
        if (error.code === '23503') return res.status(409).json({ message: 'Нельзя удалить категорию, так как она используется в товарах.' });
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const { rows } = await pool.query(`SELECT u.user_id, u.email, r.name as role_name, d.code as discount_code FROM users u JOIN roles r ON u.role_id = r.role_id LEFT JOIN discount d ON u.discount_id = d.discount_id ORDER BY u.created_at DESC`);
        res.json(rows);
    } catch (error) { res.status(500).json({ message: 'Ошибка получения пользователей' }); }
});

app.put('/api/users/:id/assign-discount', async (req, res) => {
    const { id } = req.params;
    const { discount_id } = req.body;
    try {
        const expiryDate = new Date();
        expiryDate.setHours(expiryDate.getHours() + 24);
        const { rows } = await pool.query('UPDATE users SET discount_id = $1, discount_expiry = $2 WHERE user_id = $3 RETURNING *', [discount_id, expiryDate, id]);
        res.json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка назначения скидки' }); }
});

app.post('/api/discounts', async (req, res) => {
    const { code, discount_type, discount_value } = req.body;
    if (!code || !discount_type || !discount_value) return res.status(400).json({ message: 'Все поля обязательны' });
    if (!['percentage', 'fixed'].includes(discount_type)) return res.status(400).json({ message: 'Неверный тип скидки' });
    try {
        const { rows } = await pool.query('INSERT INTO discount (code, discount_type, discount_value) VALUES ($1, $2, $3) RETURNING *', [code.toUpperCase(), discount_type, discount_value]);
        res.status(201).json(rows[0]);
    } catch (error) {
        if (error.code === '23505') return res.status(409).json({ message: 'Скидка уже существует' });
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

app.delete('/api/discounts/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM discount WHERE discount_id = $1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ message: 'Скидка не найдена' });
        res.status(200).json({ message: 'Скидка успешна удален' });
    } catch (error) {
        if (error.code === '23503') return res.status(409).json({ message: 'Нельзя удалить скидку, так как она назначена одному или нескольким пользователям.' });
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const { rows } = await pool.query(`
            SELECT 
                o.order_id, u.email, s.name AS status_name, o.total_amount, o.created_at,
                (SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.order_id = o.order_id) AS total_items
            FROM orders o
            JOIN users u ON o.user_id = u.user_id
            JOIN statuses s ON o.status_id = s.status_id
            ORDER BY o.created_at DESC`);
        res.json(rows);
    } catch (error) { res.status(500).json({ message: 'Ошибка получения заказов' }); }
});

app.put('/api/orders/:id', async (req, res) => {
    const { id } = req.params;
    const { status_id } = req.body;
    try {
        const { rows } = await pool.query('UPDATE orders SET status_id = $1 WHERE order_id = $2 RETURNING *', [status_id, id]);
        res.json(rows[0]);
    } catch (error) { res.status(500).json({ message: 'Ошибка обновления статуса' }); }
});

app.post('/api/orders', async (req, res) => {
    const { user_id, total_amount, items } = req.body;
    if (!user_id || !items || items.length === 0) return res.status(400).json({ message: 'Некорректные данные заказа' });

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const item of items) {
            const stockCheck = await client.query('SELECT stock FROM items WHERE item_id = $1', [item.item_id]);
            if (stockCheck.rows.length === 0 || stockCheck.rows[0].stock < item.quantity) {
                throw new Error(`Товара "${item.name}" недостаточно на складе.`);
            }
        }
        const orderQuery = 'INSERT INTO orders (user_id, status_id, total_amount) VALUES ($1, 1, $2) RETURNING order_id';
        const orderResult = await client.query(orderQuery, [user_id, total_amount]);
        const newOrderId = orderResult.rows[0].order_id;
        for (const item of items) {
            await client.query('INSERT INTO order_items (order_id, item_id, quantity, price_at_purchase) VALUES ($1, $2, $3, $4)', [newOrderId, item.item_id, item.quantity, item.finalPrice]);
            await client.query('UPDATE items SET stock = stock - $1 WHERE item_id = $2', [item.quantity, item.item_id]);
        }
        await client.query('COMMIT');
        res.status(201).json({ message: 'Заказ успешно создан!', orderId: newOrderId });

    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ message: error.message || 'Ошибка на сервере при создании заказа' });
    } finally {
        client.release();
    }
});
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});