import React, { useContext } from 'react';
import { Cart } from './Cart.jsx';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(Cart);

  const handleAddToCart = () => {
    if (product.stock > 0) {
      addToCart(product);
      alert(`"${product.name}" добавлен в корзину!`);
    }
  };

  const price = parseFloat(product.price);
  const discount = product.discount_percent;
  let discountedPrice = null;

  if (discount > 0) {
    discountedPrice = price * (1 - discount / 100);
  }

  return (
    <div className={`product-card ${product.stock === 0 ? 'out-of-stock' : ''}`}>
      <img src={product.image_url} alt={product.name} />
      
      <h3>{product.name}</h3>
      
      {product.description && <p className="product-description">{product.description}</p>}
      
      {discountedPrice !== null ? (
        <div className="price-container">
          <p className="original-price">{price.toLocaleString('ru-RU')} руб.</p>
          <div className="discounted-price-wrapper">
            <p className="discounted-price">{discountedPrice.toLocaleString('ru-RU')} руб.</p>
            <span className="discount-percentage">(-{discount}%)</span>
          </div>
        </div>
      ) : (
        <p className="price-single">Цена: {price.toLocaleString('ru-RU')} руб.</p>
      )}
      
      <p className="product-stock">
          {product.stock > 0 ? `В наличии: ${product.stock} шт.` : 'Нет в наличии'}
      </p>
      
      <button onClick={handleAddToCart} disabled={product.stock === 0}>
        {product.stock > 0 ? 'В корзину' : 'Распродано'}
      </button>
    </div>
  );
};

export default ProductCard;