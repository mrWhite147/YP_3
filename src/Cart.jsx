import React, { createContext, useReducer } from 'react';

const initialState = {
    items: [],
};

const getFinalPrice = (item) => {
    if (item.discount_percent > 0) {
        return parseFloat(item.price) * (1 - item.discount_percent / 100);
    }
    return parseFloat(item.price);
};

const cartReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_TO_CART': {
            const itemIndex = state.items.findIndex(item => item.item_id === action.payload.item_id);
            if (itemIndex > -1) {
                const updatedItems = state.items.map((item, index) =>
                    index === itemIndex ? { ...item, quantity: item.quantity + 1 } : item
                );
                return { ...state, items: updatedItems };
            } 
            else {
                const newItem = {
                    ...action.payload,
                    quantity: 1,
                    finalPrice: getFinalPrice(action.payload)
                };
                return { ...state, items: [...state.items, newItem] };
            }
        }

        case 'DECREASE_QUANTITY': {
            const itemIndex = state.items.findIndex(item => item.item_id === action.payload);
            if (itemIndex > -1) {
                const item = state.items[itemIndex];
                if (item.quantity > 1) {
                    const updatedItems = state.items.map((currentItem, index) =>
                        index === itemIndex ? { ...currentItem, quantity: currentItem.quantity - 1 } : currentItem
                    );
                    return { ...state, items: updatedItems };
                } 
                else {
                    return { ...state, items: state.items.filter(i => i.item_id !== action.payload) };
                }
            }
            return state;
        }

        case 'REMOVE_FROM_CART': {
            return { ...state, items: state.items.filter(item => item.item_id !== action.payload) };
        }

        case 'CLEAR_CART': {
            return { ...state, items: [] };
        }

        default:
            return state;
    }
};

export const Cart = createContext();
export const CartProvider = ({ children }) => {
    const [state, dispatch] = useReducer(cartReducer, initialState);

    const addToCart = (product) => {
        dispatch({ type: 'ADD_TO_CART', payload: product });
    };

    const decreaseQuantity = (itemId) => {
        dispatch({ type: 'DECREASE_QUANTITY', payload: itemId });
    };

    const removeFromCart = (itemId) => {
        dispatch({ type: 'REMOVE_FROM_CART', payload: itemId });
    };
    
    const clearCart = () => {
        dispatch({ type: 'CLEAR_CART' });
    };
    const value = { cart: state, addToCart, decreaseQuantity, removeFromCart, clearCart };

    return (
        <Cart.Provider value={value}>
            {children}
        </Cart.Provider>
    );
};