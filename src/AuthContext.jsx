import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            localStorage.removeItem('user');
        } finally {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            const response = await fetch('http://localhost:3001/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Не удалось войти');
            }
            const { user } = await response.json();            
            localStorage.setItem('user', JSON.stringify(user));
            setUser(user);
            if (user.role === 'ADMIN') {
                navigate('/admin/products');
            } else {
                navigate('/dashboard');
            }
        } catch (error) { 
            alert(error.message); 
        }
    };
    
    const register = async (email, password) => {
        try {
            const response = await fetch('http://localhost:3001/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Ошибка регистрации');
            }
            alert('Регистрация прошла успешно! Теперь вы можете войти.');
            navigate('/login');
        } catch (error) { 
            alert(error.message); 
        }
    };
    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/');
    };
    const value = { user, login, logout, register, loading };

    if (loading) {
        return <div>Загрузка приложения...</div>;
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};