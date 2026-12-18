import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Account.css';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/200x200?text=Product';
const steps = ['Order Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const tone = { 'Order Placed': 'info', Confirmed: 'info', Shipped: 'warn', 'Out for Delivery': 'warn', Delivered: 'ok', Cancelled: 'bad' };
const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const day = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

function OrderTracking({ orderId }) {
    const [searchId, setSearchId] = useState(orderId || '');
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');

    const trackOrder = (id) => {
        if (!id.trim()) {
            setError('Please enter your order ID');
            setOrder(null);
            return;
        }
        axios.get(`${API}/orders/${id.trim()}`)
            .then((res) => { setOrder(res.data); setError(''); })
            .catch(() => { setOrder(null); setError('Order not found. Please check your order ID.'); });
    };

    useEffect(() => {
        if (orderId) {
            setSearchId(orderId);
            trackOrder(orderId);
        }
    }, [orderId]);

    const index = order ? steps.indexOf(order.status) : -1;
    const expected = order ? new Date(new Date(order.orderDate).getTime() + 5 * 86400000) : null;

    return (
        <div className="tk">
            <div className="tk-inner">
                <div className="tk-crumb">Home › Your Orders › Track order</div>

                <form className="panel tk-search" onSubmit={(e) => { e.preventDefault(); trackOrder(searchId); }}>
                    <input placeholder="Enter your order ID (e.g. ORD1712345678901)" value={searchId}
                        onChange={(e) => setSearchId(e.target.value)} aria-label="Order ID" />
                    <button type="submit" className="btn primary" style={{ padding: '10px 28px' }}>Track order</button>
                </form>

                {error && <div className="tk-error">{error}</div>}

                {order && (
                    <>
                        <div className="tk-head">
                            <div>
                                <h1>Order #{order.orderId}</h1>
                                <p>Placed on {day(order.orderDate)}</p>
                            </div>
                            <span className={`badge ${tone[order.status]}`}>{order.status}</span>
                        </div>

                        <div className="tk-layout">
                            <section className="panel">
                                <div className="tk-product">
                                    <img src={order.product?.image || FALLBACK} alt={order.product?.name}
                                        onError={(e) => { if (e.currentTarget.src !== FALLBACK) e.currentTarget.src = FALLBACK; }} />
                                    <div>
                                        <h3>{order.product?.name}</h3>
                                        <p>Quantity: {order.product?.quantity}</p>
                                        <p className="price">{money(order.totalAmount)}</p>
                                    </div>
                                </div>

                                {order.status === 'Cancelled' ? (
                                    <div className="tk-cancel">This order has been cancelled.</div>
                                ) : (
                                    <>
                                        <ul className="track">
                                            {steps.map((label, i) => (
                                                <li key={label} className={`${i <= index ? 'done' : ''} ${i === index ? 'now' : ''}`}>
                                                    {label}
                                                </li>
                                            ))}
                                        </ul>
                                        <p style={{ marginTop: 22, fontSize: 14 }}>
                                            {order.status === 'Delivered'
                                                ? <b className="free">Your package has been delivered.</b>
                                                : <>Expected delivery by <b>{day(expected)}</b></>}
                                        </p>
                                    </>
                                )}
                            </section>

                            <aside className="tk-side" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <section className="panel">
                                    <h2>Delivery address</h2>
                                    <p><b>{order.customerName}</b></p>
                                    <p>{order.address}</p>
                                    <p>Phone: {order.phone}</p>
                                </section>
                                <section className="panel">
                                    <h2>Price details</h2>
                                    <div className="price-row"><span>Price ({order.product?.quantity} item)</span><span>{money(order.product?.price * order.product?.quantity)}</span></div>
                                    <div className="price-row"><span>Delivery charges</span><span className="free">Free</span></div>
                                    <div className="price-row total"><span>Total amount</span><span>{money(order.totalAmount)}</span></div>
                                </section>
                            </aside>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default OrderTracking;