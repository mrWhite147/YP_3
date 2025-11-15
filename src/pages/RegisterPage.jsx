import React, { useState, useContext } from 'react';
import { AuthContext } from '../AuthContext.jsx';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { register } = useContext(AuthContext);
    
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email || !password) {
            alert('Пожалуйста, заполните все поля');
            return;
        }
        register(email, password);
    };

    return (
        <div style={{ maxWidth: '400px', margin: '40px auto' }}>
            <h2>Регистрация</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: '10px' }}
                />
                <input
                    type="password"
                    placeholder="Пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ padding: '10px' }}
                />
                <button type="submit">Зарегистрироваться</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '15px' }}>
                Уже есть аккаунт? <Link to="/login">Войти</Link>
            </p>
        </div>
    );
};

export default RegisterPage;