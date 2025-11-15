import React, { useContext } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext';
import '../AdminPage.css';

const AdminPage = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-sidebar-header">
                    <h3>Админ-панель</h3>
                </div>
                <nav className="admin-nav">
                    <NavLink to="/admin/products">Управление товарами</NavLink>
                    <NavLink to="/admin/categories">Управление категориями</NavLink>
                    <NavLink to="/admin/user-discounts">Скидки</NavLink>
                    <NavLink to="/admin/orders" className="admin-nav-link">Управление заказами</NavLink>

                </nav>
                <div className="admin-sidebar-footer">
                    <a href="/" target="_blank" rel="noopener noreferrer">Открыть сайт</a>
                    <button onClick={handleLogout}>Выйти</button>
                </div>
            </aside>
            <main className="admin-content">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminPage;