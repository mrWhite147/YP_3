import React, { useState, useEffect } from 'react';
import './Filter.css';

const Filter = ({ onFilterChange }) => { 
    const [heroes, setHeroes] = useState([]);
    const [rarities, setRarities] = useState([]);
    const [selectedFilters, setSelectedFilters] = useState({
        heroes: [],
        rarities: [],
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchFilterData = async () => {
            try {
                const [heroesRes, raritiesRes] = await Promise.all([
                    fetch('http://localhost:3001/api/heroes'),
                    fetch('http://localhost:3001/api/rarities'),
                ]);

                if (!heroesRes.ok || !raritiesRes.ok) {
                    throw new Error('Не удалось загрузить данные для фильтров');
                }

                const heroesData = await heroesRes.json();
                const raritiesData = await raritiesRes.json();

                setHeroes(heroesData);
                setRarities(raritiesData);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchFilterData();
    }, []);

    const handleCheckboxChange = (type, id) => {
        const newSelected = { ...selectedFilters };
        const currentSelection = newSelected[type];

        if (currentSelection.includes(id)) {
            newSelected[type] = currentSelection.filter(item => item !== id);
        } else {
            newSelected[type].push(id);
        }

        setSelectedFilters(newSelected);
        onFilterChange(newSelected);
    };

    if (isLoading) return <aside className="filter-sidebar"><div>Загрузка фильтров...</div></aside>;
    if (error) return <aside className="filter-sidebar"><div>Ошибка: {error}</div></aside>;

    return (
        <aside className="filter-sidebar">
            <h3>Фильтры</h3>

            <div className="filter-group">
                <h4>Герои</h4>
                {heroes.map(hero => (
                    <div key={hero.hero_id} className="checkbox-container">
                        <input
                            type="checkbox"
                            id={`hero-${hero.hero_id}`}
                            onChange={() => handleCheckboxChange('heroes', hero.hero_id)}
                            checked={selectedFilters.heroes.includes(hero.hero_id)}
                        />
                        <label htmlFor={`hero-${hero.hero_id}`}>{hero.name}</label>
                    </div>
                ))}
            </div>

            <div className="filter-group">
                <h4>Редкость</h4>
                {rarities.map(rarity => (
                    <div key={rarity.rarity_id} className="checkbox-container">
                        <input
                            type="checkbox"
                            id={`rarity-${rarity.rarity_id}`}
                            onChange={() => handleCheckboxChange('rarities', rarity.rarity_id)}
                            checked={selectedFilters.rarities.includes(rarity.rarity_id)}
                        />
                        <label htmlFor={`rarity-${rarity.rarity_id}`}>{rarity.name}</label>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default Filter;