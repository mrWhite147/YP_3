import React, { useState, useEffect } from 'react';
import Filter from '../Filter';
import ProductCard from '../ProductCard';
import '../CatalogPage.css'; 

const CatalogPage = () => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        heroes: [],
        rarities: [],
    });

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            setError(null);
            const params = new URLSearchParams();
            if (filters.heroes.length > 0) {
                params.append('heroes', filters.heroes.join(','));
            }
            if (filters.rarities.length > 0) {
                params.append('rarities', filters.rarities.join(','));
            }
            const queryString = params.toString();
            try {
                const response = await fetch(`http://localhost:3001/api/items?${queryString}`);
                if (!response.ok) {
                    throw new Error(`Ошибка HTTP: ${response.status}`);
                }
                const data = await response.json();
                setProducts(data);
            } catch (err) {
                setError(err.message);
                console.error("Ошибка при получении товаров:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, [filters]);
    return (
        <div>
            <h2>Каталог товаров</h2>
            <div className="catalog-container">
                <Filter onFilterChange={setFilters} />
                <main className="product-area">
                    {isLoading && <div>Загрузка товаров...</div>}
                    {error && <div>Ошибка: {error}</div>}
                    {!isLoading && !error && (
                        products.length > 0 
                            ? (
                                <div className="product-list">
                                    {products.map(product => (
                                        <ProductCard key={product.item_id} product={product} />
                                    ))}
                                </div>
                            )
                            : <div>Товары с выбранными параметрами не найдены.</div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default CatalogPage;