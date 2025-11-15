import React, { useState, useEffect } from 'react';
import '../AdminCategoriesPage.css';

const AdminCategoriesPage = () => {
    const [heroes, setHeroes] = useState([]);
    const [rarities, setRarities] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newHeroName, setNewHeroName] = useState('');
    const [newRarityName, setNewRarityName] = useState('');

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [heroesRes, raritiesRes] = await Promise.all([
                fetch('http://localhost:3001/api/heroes'),
                fetch('http://localhost:3001/api/rarities')
            ]);
            setHeroes(await heroesRes.json());
            setRarities(await raritiesRes.json());
        } catch (error) {
            alert('Ошибка загрузки категорий');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = async (type) => {
        const name = type === 'hero' ? newHeroName.trim() : newRarityName.trim();
        const url = type === 'hero' ? '/api/heroes' : '/api/rarities';
        
        if (!name) {
            alert('Название не может быть пустым.');
            return;
        }
        if (type === 'hero') {
            const isDuplicate = heroes.some(hero => hero.name.toLowerCase() === name.toLowerCase());
            if (isDuplicate) {
                alert(`Герой с названием "${name}" уже существует.`);
                return;
            }
        } else {
            const isDuplicate = rarities.some(rarity => rarity.name.toLowerCase() === name.toLowerCase());
            if (isDuplicate) {
                alert(`Редкость с названием "${name}" уже существует.`);
                return;
            }
        }

        try {
            const response = await fetch(`http://localhost:3001${url}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || `Ошибка создания`);
            }
            
            if (type === 'hero') setNewHeroName(''); else setNewRarityName('');
            fetchData();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDelete = async (type, id) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту категорию?')) return;
        const url = type === 'hero' ? `/api/heroes/${id}` : `/api/rarities/${id}`;
        try {
            const response = await fetch(`http://localhost:3001${url}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `Ошибка удаления`);
            }
            fetchData();
        } catch (error) {
            alert(error.message);
        }
    };

    if (isLoading) return <div>Загрузка...</div>;
    return (
        <div className="admin-page">
            <h1>Управление категориями</h1>
            <div className="category-management-container">
                <div className="category-block">
                    <h2>Герои</h2>
                    <div className="add-form">
                        <input
                            type="text"
                            value={newHeroName}
                            onChange={(e) => setNewHeroName(e.target.value)}
                            placeholder="Имя нового героя"
                        />
                        <button onClick={() => handleCreate('hero')}>Добавить</button>
                    </div>
                    <ul className="category-list">
                        {heroes.map(hero => (
                            <li key={hero.hero_id}>
                                <span>{hero.name}</span>
                                <button onClick={() => handleDelete('hero', hero.hero_id)} className="delete-btn">Удалить</button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="category-block">
                    <h2>Редкости</h2>
                    <div className="add-form">
                        <input
                            type="text"
                            value={newRarityName}
                            onChange={(e) => setNewRarityName(e.target.value)}
                            placeholder="Название новой редкости"
                        />
                        <button onClick={() => handleCreate('rarity')}>Добавить</button>
                    </div>
                    <ul className="category-list">
                        {rarities.map(rarity => (
                            <li key={rarity.rarity_id}>
                                <span>{rarity.name}</span>
                                <button onClick={() => handleDelete('rarity', rarity.rarity_id)} className="delete-btn">Удалить</button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AdminCategoriesPage;