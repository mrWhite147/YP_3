import React, { useState, useEffect } from 'react';
import '../AdminUsersDiscountPage.css';

const AdminUsersDiscountPage = () => {
    const [users, setUsers] = useState([]);
    const [discounts, setDiscounts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newDiscount, setNewDiscount] = useState({
        code: '',
        discount_type: 'percentage',
        discount_value: ''
    });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [usersRes, discountsRes] = await Promise.all([
                fetch('http://localhost:3001/api/users'),
                fetch('http://localhost:3001/api/discounts')
            ]);

            if (!usersRes.ok || !discountsRes.ok) {
                throw new Error('Не удалось загрузить данные');
            }

            const usersData = await usersRes.json();
            const discountsData = await discountsRes.json();
            setUsers(usersData);
            setDiscounts(discountsData);
        } catch (error) {
            alert(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAssignDiscount = async (userId, discountId) => {
        if (!discountId) return;

        try {
            const response = await fetch(`http://localhost:3001/api/users/${userId}/assign-discount`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ discount_id: discountId })
            });

            if (!response.ok) {
                throw new Error('Не удалось назначить скидку');
            }
            
            alert('Скидка успешно назначена на 24 часа!');
            fetchData();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDiscountInputChange = (e) => {
        const { name, value } = e.target;
        setNewDiscount(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateDiscount = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:3001/api/discounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newDiscount)
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Ошибка создания скидки');
            }
            alert('Скидка успешна создана!');
            setNewDiscount({ code: '', discount_type: 'percentage', discount_value: '' });
            fetchData();
        } catch (error) {
            alert(error.message);
        }
    };

    const handleDeleteDiscount = async (discountId) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту скидку?')) return;
        
        try {
            const response = await fetch(`http://localhost:3001/api/discounts/${discountId}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Ошибка удаления скидки');
            }
            alert('Скидка успешно удален');
            fetchData();
        } catch (error) {
            alert(error.message);
        }
    };

    if (isLoading) return <div>Загрузка...</div>;

    return (
        <div className="admin-page">
            <div className="form-container">
                <h2>Создать новую скидку</h2>
                <form onSubmit={handleCreateDiscount} className="discount-form">
                    <input name="code" value={newDiscount.code} onChange={handleDiscountInputChange} placeholder="Название скидки" required />
                    <input name="discount_value" type="number" step="0.01" value={newDiscount.discount_value} onChange={handleDiscountInputChange} placeholder="Значение" required />
                    <select name="discount_type" value={newDiscount.discount_type} onChange={handleDiscountInputChange}>
                        <option value="percentage">%</option>
                        <option value="fixed">Руб.</option>
                    </select>
                    <button type="submit">Создать</button>
                </form>
            </div>

            <div className="discounts-list-container">
                <h2>Существующие скидки</h2>
                <ul className="discounts-list">
                    {discounts.map(d => (
                        <li key={d.discount_id}>
                            <span className="discount-info">
                                <strong>{d.code}</strong> - {d.discount_value}{d.discount_type === 'percentage' ? '%' : ' руб.'}
                            </span>
                            <button onClick={() => handleDeleteDiscount(d.discount_id)} className="delete-btn">Удалить</button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="table-container">
                <h2>Назначение персональных скидок</h2>
                <p>Выберите пользователя и назначьте ему скидку. Скидка будет действовать 24 часа.</p>
                
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Email пользователя</th>
                            <th>Текущая скидка</th>
                            <th>Назначить новую скидку</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.filter(u => u.role_name !== 'ADMIN').map(user => (
                            <tr key={user.user_id}>
                                <td>{user.email}</td>
                                <td>{user.discount_code || 'Нет'}</td>
                                <td>
                                    <select 
                                        className="discount-select"
                                        onChange={(e) => handleAssignDiscount(user.user_id, e.target.value)}
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Выберите скидку</option>
                                        {discounts.map(d => (
                                            <option key={d.discount_id} value={d.discount_id}>
                                                {d.code} ({d.discount_value}{d.discount_type === 'percentage' ? '%' : ' руб.'})
                                            </option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsersDiscountPage;