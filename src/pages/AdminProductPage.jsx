import React, { useState, useEffect, useCallback } from 'react';
import '../AdminProductPage.css';

const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
        return () => { clearTimeout(handler); };
    }, [value, delay]);
    return debouncedValue;
};

const AdminProductPage = () => {
    const [products, setProducts] = useState([]);
    const [heroes, setHeroes] = useState([]);
    const [rarities, setRarities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', stock: '', discount_percent: '', hero_id: '', rarity_id: '', image_url: ''
    });

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (debouncedSearchTerm) { params.append('search', debouncedSearchTerm); }
            const productsRes = await fetch(`http://localhost:3001/api/items?${params.toString()}`);
            if (!productsRes.ok) throw new Error('Ошибка при загрузке товаров');
            setProducts(await productsRes.json());

            if (heroes.length === 0 || rarities.length === 0) {
                const [heroesRes, raritiesRes] = await Promise.all([
                    fetch('http://localhost:3001/api/heroes'), fetch('http://localhost:3001/api/rarities')
                ]);
                setHeroes(await heroesRes.json());
                setRarities(await raritiesRes.json());
            }
        } catch (err) { setError('Не удалось загрузить данные. ' + err.message); } 
        finally { setIsLoading(false); }
    }, [debouncedSearchTerm, heroes.length, rarities.length]);
    useEffect(() => { fetchData(); }, [fetchData]);
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!editingProduct) {
            const newName = formData.name.trim().toLowerCase();
            if (products.some(product => product.name.trim().toLowerCase() === newName)) {
                alert(`Товар с названием "${formData.name.trim()}" уже существует.`);
                return;
            }
        }

        const method = editingProduct ? 'PUT' : 'POST';
        const url = editingProduct ? `http://localhost:3001/api/items/${editingProduct.item_id}` : 'http://localhost:3001/api/items';
        try {
            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    name: formData.name.trim(),
                    hero_id: formData.hero_id || null,
                    discount_percent: formData.discount_percent || null,
                    stock: formData.stock || 0
                })
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Ошибка сохранения товара');
            }
            setIsFormVisible(false);
            setEditingProduct(null);
            fetchData();
        } catch (err) { alert(err.message); }
    };
    const handleAddNew = () => {
        setEditingProduct(null);
        setFormData({ name: '', description: '', price: '', stock: '', discount_percent: '', hero_id: '', rarity_id: '', image_url: '' });
        setIsFormVisible(true);
    };
    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name || '', description: product.description || '', price: product.price || '',
            stock: product.stock || '', discount_percent: product.discount_percent || '',
            hero_id: product.hero_id || '', rarity_id: product.rarity_id || '', image_url: product.image_url || ''
        });
        setIsFormVisible(true);
    };
    const handleDelete = async (productId) => {
        if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
            try {
                const response = await fetch(`http://localhost:3001/api/items/${productId}`, {
                    method: 'DELETE'
                });
                if (!response.ok) throw new Error('Ошибка удаления');
                fetchData();
            } catch (err) { alert(err.message); }
        }
    };
    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1>Управление товарами ({products.length})</h1>
                <div className="controls-container">
                    <input type="text" placeholder="Поиск по названию..." className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    <button onClick={handleAddNew} className="add-btn">Добавить товар</button>
                </div>
            </div>
            {isFormVisible && (
                <div className="form-modal">
                    <form onSubmit={handleFormSubmit} className="product-form">
                        <h2>{editingProduct ? 'Редактировать товар' : 'Новый товар'}</h2>
                        <input name="name" value={formData.name} onChange={handleInputChange} placeholder="Название товара" required />
                        <textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Описание" />
                        <input name="price" type="number" step="0.01" value={formData.price} onChange={handleInputChange} placeholder="Цена" required />
                        <input name="stock" type="number" value={formData.stock} onChange={handleInputChange} placeholder="Количество на складе" required />
                        <input name="discount_percent" type="number" value={formData.discount_percent} onChange={handleInputChange} placeholder="Скидка в % (1-100)" />
                        <input name="image_url" value={formData.image_url} onChange={handleInputChange} placeholder="URL изображения" />
                        <select name="hero_id" value={formData.hero_id} onChange={handleInputChange}>
                            <option value="">Без героя</option>
                            {heroes.map(h => <option key={h.hero_id} value={h.hero_id}>{h.name}</option>)}
                        </select>
                        <select name="rarity_id" value={formData.rarity_id} onChange={handleInputChange} required>
                            <option value="">Выберите редкость</option>
                            {rarities.map(r => <option key={r.rarity_id} value={r.rarity_id}>{r.name}</option>)}
                        </select>
                        <div className="form-actions">
                            <button type="submit">Сохранить</button>
                            <button type="button" onClick={() => setIsFormVisible(false)}>Отмена</button>
                        </div>
                    </form>
                </div>
            )}
            {isLoading ? <div>Загрузка...</div> : error ? <div>Ошибка: {error}</div> : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Название</th>
                            <th>Цена</th>
                            <th>Кол-во</th>
                            <th>Герой</th>
                            <th>Редкость</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length > 0 ? products.map(product => (
                            <tr key={product.item_id}>
                                <td>{product.name}</td>
                                <td>{parseFloat(product.price).toLocaleString('ru-RU')} руб.</td>
                                <td>{product.stock}</td>
                                <td>{product.hero_name || 'N/A'}</td>
                                <td>{product.rarity_name}</td>
                                <td>
                                    <button onClick={() => handleEdit(product)}>Изменить</button>
                                    <button onClick={() => handleDelete(product.item_id)} className="delete-btn">Удалить</button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center' }}>Товары не найдены</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default AdminProductPage;