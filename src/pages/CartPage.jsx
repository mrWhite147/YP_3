import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cart } from '../Cart.jsx';
import { AuthContext } from '../AuthContext.jsx';
import '../CartPage.css';

const CartPage = () => {
    const { cart, removeFromCart, addToCart, decreaseQuantity, clearCart } = useContext(Cart);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    if (!cart || cart.items.length === 0) {
        return <h2>Ваша корзина пуста</h2>;
    }

    const subtotal = cart.items.reduce(
        (sum, item) => sum + item.finalPrice * item.quantity, 0
    );

    let finalTotal = subtotal;
    let userDiscountInfo = null;
    
    if (user && user.discount && new Date(user.discount.expiry) > new Date()) {
        const discountDetails = user.discount;
        
        if (discountDetails.type === 'percentage') {
            const discountAmount = subtotal * (parseFloat(discountDetails.value) / 100);
            finalTotal = subtotal - discountAmount;
            userDiscountInfo = `Скидка "${discountDetails.code}" (${discountDetails.value}%): -${discountAmount.toLocaleString('ru-RU')} руб.`;
        } else if (discountDetails.type === 'fixed') {
            const discountAmount = parseFloat(discountDetails.value);
            finalTotal = subtotal - discountAmount;
            if (finalTotal < 0) finalTotal = 0;
            userDiscountInfo = `Скидка "${discountDetails.code}": -${discountAmount.toLocaleString('ru-RU')} руб.`;
        }
    }

    const handleCheckout = async () => {
        if (!user) {
            alert('Пожалуйста, войдите в аккаунт, чтобы оформить заказ.');
            navigate('/login');
            return;
        }
        
        try {
            const response = await fetch('http://localhost:3001/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.user_id,
                    total_amount: finalTotal,
                    items: cart.items
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Не удалось оформить заказ');
            }
            
            alert('Спасибо! Ваш заказ успешно оформлен.');
            clearCart();
            navigate('/');
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div className="cart-page">
            <h2>Ваша корзина</h2>
            <ul className="cart-list">
                {cart.items.map((item) => (
                    <li key={item.item_id} className="cart-item">
                        <div className="cart-item-info">
                            <img src={item.image_url} alt={item.name} className="cart-item-image" />
                            <div className="cart-item-details">
                                <span className="cart-item-name">{item.name}</span>
                                <span className="cart-item-price">{item.finalPrice.toLocaleString('ru-RU')} руб.</span>
                            </div>
                        </div>
                        <div className="cart-item-controls">
                            <button onClick={() => decreaseQuantity(item.item_id)} className="quantity-btn">-</button>
                            <span className="cart-item-quantity">{item.quantity}</span>
                            <button onClick={() => addToCart(item)} className="quantity-btn">+</button>
                            <button onClick={() => removeFromCart(item.item_id)} className="remove-btn">Удалить</button>
                        </div>
                    </li>
                ))}
            </ul>
            <div className="total-price-summary">
                <h4 className="subtotal">Сумма товаров: {subtotal.toLocaleString('ru-RU')} руб.</h4>
                {userDiscountInfo && <h4 className="discount-info">{userDiscountInfo}</h4>}
                <h3 className="final-total">Итого к оплате: {finalTotal.toLocaleString('ru-RU')} руб.</h3>
                <button className="checkout-btn" onClick={handleCheckout}>Оформить заказ</button>
            </div>
        </div>
    );
};

export default CartPage;