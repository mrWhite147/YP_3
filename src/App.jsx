import React, { useContext } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Cart } from './Cart.jsx';
import { AuthContext } from './AuthContext.jsx';
import { ThemeContext } from './ThemeContext.jsx';
import AdminPage from './pages/AdminPage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import CartPage from './pages/CartPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AdminProductPage from './pages/AdminProductPage.jsx';
import AdminCategoriesPage from './pages/AdminCategoriesPage.jsx';
import AdminUsersDiscountPage from './pages/AdminUsersDiscountPage.jsx';
import AdminOrdersPage from './pages/AdminOrdersPage.jsx';

import './App.css';

function App() {
    const { cart } = useContext(Cart);
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);

    const totalItemsInCart = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    const AdminRoute = ({ children }) => {
        if (!user) {
            return <Navigate to="/login" replace />;
        }
        if (user.role !== 'ADMIN') {
            return <Navigate to="/" replace />;
        }
        return children;
    };

    return (
        <Routes>
            <Route path="/*" element={
                <div className={`app-container theme-${theme}`}>
                    <header className="app-header">
                        <div className="logo">Dota2Sales</div>
                        <nav className="navigation">
                            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active-link' : '')}>Главная</NavLink>
                            <NavLink to="/" className={({ isActive }) => (isActive ? 'active-link' : '')}>Каталог</NavLink>
                            <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active-link' : '')}>Корзина ({totalItemsInCart})</NavLink>
                        </nav>
                        <div className="user-controls">
                            <button onClick={toggleTheme} className="theme-toggle-btn">
                                Сменить на {theme === 'light' ? 'тёмную' : 'светлую'}
                            </button>
                            {user ? (
                                <button onClick={logout}>Выйти</button>
                            ) : (
                                <NavLink to="/login" className="login-button">Войти</NavLink>
                            )}
                        </div>
                    </header>
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<CatalogPage />} />
                            <Route path="/cart" element={<CartPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route path="/dashboard" element={<DashboardPage />} />
                        </Routes>
                    </main>
                </div>
            } />
            <Route path="/admin" element={
                <AdminRoute>
                    <AdminPage />
                </AdminRoute>
            }>
                <Route index element={<AdminProductPage />} />
                <Route path="products" element={<AdminProductPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="user-discounts" element={<AdminUsersDiscountPage />} />
                <Route path="orders" element={<AdminOrdersPage />} /> 
            </Route>
        </Routes>
    );
}

export default App;