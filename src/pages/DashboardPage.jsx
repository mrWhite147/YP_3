import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../AuthContext.jsx';

const DashboardPage = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
    if (!user) {
        navigate('/login');
    }
    }, [user, navigate]);
    if (!user) {
    return null;
    }
    return (
    <div>
        <h1>Главная страница сайта</h1>
        <p>Добро пожаловать</p>
    </div>
    );
};

export default DashboardPage;