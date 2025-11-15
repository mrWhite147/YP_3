import React, { useState, useEffect } from 'react';
import '../AdminPage.css';

const AdminOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [ordersRes, statusesRes] = await Promise.all([
                fetch('http://localhost:3001/api/orders'),
                fetch('http://localhost:3001/api/statuses')
            ]);
            if (!ordersRes.ok || !statusesRes.ok) {
                throw new Error('Не удалось загрузить данные');
            }
            const ordersData = await ordersRes.json();
            const statusesData = await statusesRes.json();
            setOrders(ordersData);
            setStatuses(statusesData);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleStatusChange = async (orderId, newStatusId) => {
        try {
            const response = await fetch(`http://localhost:3001/api/orders/${orderId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status_id: newStatusId })
            });
            if (!response.ok) {
                throw new Error('Ошибка обновления статуса');
            }
            setOrders(prevOrders =>
                prevOrders.map(order => {
                    if (order.order_id === orderId) {
                        const newStatus = statuses.find(s => s.status_id === parseInt(newStatusId));
                        return { ...order, status_name: newStatus ? newStatus.name : order.status_name };
                    }
                    return order;
                })
            );
        } catch (error) {
            alert(error.message);
            fetchData();
        }
    };

    if (isLoading) return <div>Загрузка заказов...</div>;
    if (error) return <div>Ошибка: {error}</div>;

    return (
        <div className="admin-page">
            <h1>Управление заказами</h1>
            
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Email клиента</th>
                        <th>Статус</th>
                        <th>Кол-во товаров</th>
                        <th>Итоговая сумма</th>
                        <th>Дата создания</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.length > 0 ? orders.map(order => (
                        <tr key={order.order_id}>
                            <td>{order.email}</td>
                            <td>
                                <select 
                                    className="status-select"
                                    value={statuses.find(s => s.name === order.status_name)?.status_id || ''}
                                    onChange={(e) => handleStatusChange(order.order_id, e.target.value)}
                                >
                                    {statuses.map(s => (
                                        <option key={s.status_id} value={s.status_id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </td>
                            <td>{order.total_items}</td>
                            <td>{parseFloat(order.total_amount).toLocaleString('ru-RU')} руб.</td>
                            <td>{new Date(order.created_at).toLocaleString('ru-RU')}</td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5" style={{ textAlign: 'center' }}>Заказов пока нет</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default AdminOrdersPage;