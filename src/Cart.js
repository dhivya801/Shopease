import React, { useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { api, errMsg, DELIVERY_CHARGE, FREE_DELIVERY_ABOVE, money } from '../api.js';
import { useCart } from '../CartContext.jsx';

export default function Cart({ go, setOrderId, notify }) {
    const { items, setQty, remove, clear, count, subtotal, mrpTotal } = useCart();
    const [checkout, setCheckout] = useState(false);
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState({ customerName: '', phone: '', address: '' });
    const [errors, setErrors] = useState({});

    const delivery = subtotal >= FREE_DELIVERY_ABOVE || subtotal === 0 ? 0 : DELIVERY_CHARGE;
    const total = subtotal + delivery;
    const savings = mrpTotal - subtotal;

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const validate = () => {
        const e = {};
        if (!form.customerName.trim()) e.customerName = 'Enter your name';
        if (!/^[6-9][0-9]{9}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
        if (form.address.trim().length < 10) e.address = 'Enter your full delivery address';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const placeOrder = () => {
        if (!validate()) return;
        setBusy(true);
        api.post('/orders', {
            ...form,
            items: items.map((i) => ({ productId: i._id, quantity: i.quantity }))
        })
            .then((res) => {
                clear();
                setCheckout(false);
                setOrderId(res.data.orderId);
                notify('Order placed successfully!');
                go('tracking');
            })
            .catch((err) => notify(errMsg(err, 'Unable to place order'), 'error'))
            .finally(() => setBusy(false));
    };

    if (items.length === 0) {
        return (
            <div className="container">
                <div className="empty card">
                    <h3>Your cart is empty</h3>
                    <p>Add products to your cart and they will show up here.</p>
                    <button className="btn-primary" onClick={() => go('shop')}>Continue shopping</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container cart-layout">
            <section className="card cart-list">
                <h2 className="card-title">My Cart ({count})</h2>

                {items.map((i) => (
                    <div className="cart-item" key={i._id}>
                        <img src={i.image || 'https://placehold.co/120x120?text=Product'} alt={i.name} />
                        <div className="cart-info">
                            <h3>{i.name}</h3>
                            {i.brand && <span className="muted">{i.brand}</span>}
                            <div className="price-row">
                                <span className="price">{money(i.price)}</span>
                                {i.mrp > i.price && <span className="mrp">{money(i.mrp)}</span>}
                                {i.mrp > i.price && <span className="off">{Math.round(((i.mrp - i.price) / i.mrp) * 100)}% off</span>}
                            </div>
                            <div className="cart-actions">
                                <div className="stepper">
                                    <button onClick={() => setQty(i._id, i.quantity - 1)} disabled={i.quantity <= 1} aria-label="Decrease">−</button>
                                    <span>{i.quantity}</span>
                                    <button onClick={() => setQty(i._id, i.quantity + 1)} disabled={i.quantity >= i.stock} aria-label="Increase">+</button>
                                </div>
                                <button className="link-btn" onClick={() => remove(i._id)}>Remove</button>
                            </div>
                        </div>
                        <div className="cart-line-total">{money(i.price * i.quantity)}</div>
                    </div>
                ))}

                <div className="place-bar">
                    <button className="btn-buy lg" onClick={() => setCheckout(true)}>Place order</button>
                </div>
            </section>

            <aside className="card summary">
                <h2 className="card-title">Price details</h2>
                <div className="sum-row"><span>Price ({count} {count === 1 ? 'item' : 'items'})</span><span>{money(mrpTotal)}</span></div>
                <div className="sum-row"><span>Discount</span><span className="green">− {money(savings)}</span></div>
                <div className="sum-row">
                    <span>Delivery charges</span>
                    {delivery === 0 ? <span className="green">Free</span> : <span>{money(delivery)}</span>}
                </div>
                <div className="sum-total"><span>Total amount</span><span>{money(total)}</span></div>
                {savings > 0 && <p className="green save-note">You will save {money(savings)} on this order</p>}
                {delivery > 0 && <p className="muted">Add {money(FREE_DELIVERY_ABOVE - subtotal)} more for free delivery</p>}
            </aside>

            <Dialog open={checkout} onClose={() => !busy && setCheckout(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>Delivery details</DialogTitle>
                <DialogContent>
                    <div className="form-stack">
                        <TextField label="Full name" name="customerName" value={form.customerName} onChange={change}
                            error={Boolean(errors.customerName)} helperText={errors.customerName} fullWidth />
                        <TextField label="Mobile number" name="phone" value={form.phone} onChange={change}
                            inputProps={{ maxLength: 10, inputMode: 'numeric' }}
                            error={Boolean(errors.phone)} helperText={errors.phone} fullWidth />
                        <TextField label="Delivery address" name="address" value={form.address} onChange={change}
                            multiline rows={3} error={Boolean(errors.address)} helperText={errors.address} fullWidth />
                        <div className="sum-total"><span>Amount to pay</span><span>{money(total)}</span></div>
                        <p className="muted">Payment: Cash on delivery</p>
                    </div>
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <button className="btn-ghost" onClick={() => setCheckout(false)} disabled={busy}>Cancel</button>
                    <button className="btn-buy lg" onClick={placeOrder} disabled={busy}>
                        {busy ? 'Placing order…' : 'Confirm order'}
                    </button>
                </DialogActions>
            </Dialog>
        </div>
    );
}