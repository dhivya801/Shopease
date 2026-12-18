import React, { useState, useEffect } from "react";
import axios from "axios";

import {
    Box,
    Typography,
    TextField,
    Button,
    Card,
    CardContent,
    CardMedia,
    Grid,
    IconButton,
    Stack,
    Paper
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import InventoryIcon from "@mui/icons-material/Inventory";

const API = "http://localhost:5000";

function AdminDashboard() {

    const [products, setProducts] = useState([]);

    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("");
    const [image, setImage] = useState("");
    const [description, setDescription] = useState("");

    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState("");

    // GET PRODUCTS
    const getProducts = async () => {

        try {

            const res = await axios.get(`${API}/products`);

            setProducts(res.data);

        } catch (err) {

            alert("Unable to fetch products");

        }

    };

    useEffect(() => {
        getProducts();
    }, []);

    // CLEAR FORM
    const clearForm = () => {

        setName("");
        setPrice("");
        setCategory("");
        setImage("");
        setDescription("");
        setEditId(null);

    };

    // ADD AND UPDATE
    const handleSubmit = async () => {

        if (!name || !price || !category || !image) {

            alert("Please fill all required fields");
            return;

        }

        const product = {
            name,
            price: Number(price),
            category,
            image,
            description
        };

        try {

            if (editId) {

                await axios.put(`${API}/products/${editId}`, product);

                alert("Product Updated Successfully");

            } else {

                await axios.post(`${API}/products`, product);

                alert("Product Added Successfully");

            }

            clearForm();

            getProducts();

        } catch (err) {

            alert("Something went wrong");

        }

    };

    // EDIT PRODUCT
    const handleEdit = (product) => {

        setName(product.name);
        setPrice(product.price);
        setCategory(product.category);
        setImage(product.image);
        setDescription(product.description || "");

        setEditId(product._id);

    };

    // DELETE PRODUCT
    const handleDelete = async (id) => {

        if (window.confirm("Are you sure you want to delete?")) {

            try {

                await axios.delete(`${API}/products/${id}`);

                alert("Product Deleted");

                getProducts();

            } catch (err) {

                alert("Unable to delete product");

            }

        }

    };

    // SEARCH PRODUCTS
    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
    );

    return (

        <Box>

            <Typography variant="h4" fontWeight="bold" color="#123b4a">
                Admin Dashboard
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Manage your store products
            </Typography>

            <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>

                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                    {editId ? "Update Product" : "Add New Product"}
                </Typography>

                <Grid container spacing={2}>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Product Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Price"
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            label="Image URL"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </Grid>

                    <Grid item xs={12}>

                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            sx={{ bgcolor: "#16877d" }}
                        >
                            {editId ? "Update Product" : "Add Product"}
                        </Button>

                        {editId && (

                            <Button
                                sx={{ ml: 2 }}
                                color="inherit"
                                onClick={clearForm}
                            >
                                Cancel
                            </Button>

                        )}

                    </Grid>

                </Grid>

            </Paper>

            {/* PRODUCT LIST */}

            <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ sm: "center" }}
                spacing={2}
                sx={{ mt: 4, mb: 3 }}
            >

                <Typography variant="h5" fontWeight="bold">
                    <InventoryIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                    All Products ({products.length})
                </Typography>

                <TextField
                    size="small"
                    label="Search Products"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </Stack>

            <Grid container spacing={3}>

                {filteredProducts.map((product) => (

                    <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>

                        <Card sx={{ borderRadius: 3, height: "100%" }}>

                            <CardMedia
                                component="img"
                                height="180"
                                image={product.image}
                                alt={product.name}
                            />

                            <CardContent>

                                <Typography variant="h6" fontWeight="bold">
                                    {product.name}
                                </Typography>

                                <Typography color="text.secondary">
                                    {product.category}
                                </Typography>

                                <Typography variant="h6" color="#16877d" sx={{ mt: 1 }}>
                                    ₹{product.price}
                                </Typography>

                                <Stack direction="row" spacing={1} sx={{ mt: 2 }}>

                                    <Button
                                        variant="outlined"
                                        startIcon={<EditIcon />}
                                        onClick={() => handleEdit(product)}
                                    >
                                        Edit
                                    </Button>

                                    <IconButton
                                        color="error"
                                        onClick={() => handleDelete(product._id)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>

                                </Stack>

                            </CardContent>

                        </Card>

                    </Grid>

                ))}

            </Grid>

            {filteredProducts.length === 0 && (
                <Typography align="center" sx={{ mt: 4 }}>
                    No Products Found
                </Typography>
            )}

        </Box>

    );

}

export default AdminDashboard;










/*import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Snackbar
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/SpaceDashboard';
import InventoryIcon from '@mui/icons-material/Inventory2';
import BagIcon from '@mui/icons-material/ShoppingBag';
import RupeeIcon from '@mui/icons-material/CurrencyRupee';
import WarningIcon from '@mui/icons-material/WarningAmber';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import './Account.css';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/100x100?text=Item';
const statuses = ['Order Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
const tone = { 'Order Placed': 'info', Confirmed: 'info', Shipped: 'warn', 'Out for Delivery': 'warn', Delivered: 'ok', Cancelled: 'bad' };
const empty = { name: '', description: '', price: '', category: '', stock: '', image: '' };
const fields = [['name', 'Product name'], ['category', 'Category'], ['description', 'Description'],
    ['price', 'Price (₹)', 'number'], ['stock', 'Stock', 'number'], ['image', 'Image URL']];
const money = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const onImgError = (e) => { if (e.currentTarget.src !== FALLBACK) e.currentTarget.src = FALLBACK; };

function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [product, setProduct] = useState(empty);
    const [editId, setEditId] = useState('');
    const [open, setOpen] = useState(false);
    const [view, setView] = useState('overview');
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [message, setMessage] = useState('');

    const getProducts = () => axios.get(`${API}/products`)
        .then((res) => setProducts(res.data)).catch(() => setMessage('Unable to load products'));
    const getOrders = () => axios.get(`${API}/orders`)
        .then((res) => setOrders(res.data)).catch(() => setMessage('Unable to load orders'));
    const refresh = () => { getProducts(); getOrders(); };

    useEffect(() => { refresh(); }, []);

    const fail = (text) => (err) => setMessage(err.response?.data?.message || text);

    const openForm = (item) => {
        setEditId(item?._id || '');
        setProduct(item ? {
            name: item.name, description: item.description, price: item.price,
            category: item.category, stock: item.stock, image: item.image || ''
        } : empty);
        setOpen(true);
    };

    const saveProduct = () => {
        const { name, description, category, price, stock } = product;
        if (!name.trim() || !description.trim() || !category.trim() || stock === '' ||
            Number(price) <= 0 || Number(stock) < 0) {
            setMessage('Please enter valid product details');
            return;
        }
        const data = { ...product, price: Number(price), stock: Number(stock) };
        const request = editId
            ? axios.put(`${API}/products/${editId}`, data)
            : axios.post(`${API}/products`, data);
        request.then(() => {
            setMessage(editId ? 'Product updated' : 'Product added');
            setOpen(false);
            getProducts();
        }).catch(fail('Unable to save product'));
    };

    const deleteProduct = (id) => {
        if (window.confirm('Delete this product?')) {
            axios.delete(`${API}/products/${id}`)
                .then(() => { setMessage('Product deleted'); getProducts(); })
                .catch(fail('Unable to delete product'));
        }
    };

    const updateStatus = (id, status) => axios.put(`${API}/orders/${id}/status`, { status })
        .then(() => { setMessage('Order status updated'); getOrders(); })
        .catch(fail('Unable to update status'));

    const shown = products.filter((p) =>
        `${p.name} ${p.category}`.toLowerCase().includes(query.toLowerCase()));
    const revenue = orders.filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const low = products.filter((p) => Number(p.stock) <= 5);
    const stats = [
        ['Products', products.length, InventoryIcon, '#007185'],
        ['Orders', orders.length, BagIcon, '#2874f0'],
        ['Order value', money(revenue), RupeeIcon, '#067d62'],
        ['Low stock', low.length, WarningIcon, '#c45500']
    ];

    const orderTable = (list) => (
        <div className="table-wrap">
            <table className="tbl">
                <thead><tr>
                    {['Order ID', 'Customer', 'Product', 'Total', 'Date', 'Status', 'Update'].map((h) => <th key={h}>{h}</th>)}
                </tr></thead>
                <tbody>
                    {list.map((o) => (
                        <tr key={o._id}>
                            <td><b>{o.orderId}</b></td>
                            <td>{o.customerName}<br /><small>{o.phone}</small></td>
                            <td>{o.product?.name} × {o.product?.quantity}</td>
                            <td>{money(o.totalAmount)}</td>
                            <td>{new Date(o.orderDate).toLocaleDateString('en-IN')}</td>
                            <td><span className={`badge ${tone[o.status]}`}>{o.status}</span></td>
                            <td>
                                <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}>
                                    {statuses.map((s) => <option key={s}>{s}</option>)}
                                </select>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {!list.length && <p className="empty">No orders to show.</p>}
        </div>
    );

    const nav = [['overview', 'Overview', DashboardIcon], ['products', 'Products', InventoryIcon], ['orders', 'Orders', BagIcon]];
    const titles = {
        overview: ['Seller dashboard', 'A quick look at your store today.'],
        products: ['Manage products', `${products.length} products in your catalogue.`],
        orders: ['Manage orders', `${orders.length} orders received.`]
    };

    return (
        <div className="ad">
            <nav className="ad-side">
                <h3>SELLER CENTRAL</h3>
                {nav.map(([key, label, Icon]) => (
                    <button key={key} type="button" className={view === key ? 'active' : ''} onClick={() => setView(key)}>
                        <Icon fontSize="small" />{label}
                    </button>
                ))}
            </nav>

            <main className="ad-main">
                <div className="ad-top">
                    <div>
                        <h1>{titles[view][0]}</h1>
                        <p>{titles[view][1]}</p>
                    </div>
                    <div className="ad-actions">
                        <button type="button" className="btn" onClick={refresh}>Refresh</button>
                        <button type="button" className="btn primary" onClick={() => openForm()}><AddIcon fontSize="small" />Add product</button>
                    </div>
                </div>

                {view === 'overview' && (
                    <>
                        <div className="ad-stats">
                            {stats.map(([label, value, Icon, color]) => (
                                <div className="ad-stat" key={label} style={{ '--c': color }}>
                                    <span className="ico"><Icon /></span>
                                    <div><small>{label}</small><strong>{value}</strong></div>
                                </div>
                            ))}
                        </div>

                        <div className="ad-two">
                            <section className="panel">
                                <h2>Orders by status</h2>
                                {statuses.map((status) => {
                                    const count = orders.filter((o) => o.status === status).length;
                                    return (
                                        <div className="bar-row" key={status}>
                                            <span>{status}</span>
                                            <div className="bar"><i style={{ width: `${orders.length ? (count / orders.length) * 100 : 0}%` }} /></div>
                                            <b>{count}</b>
                                        </div>
                                    );
                                })}
                            </section>
                            <section className="panel">
                                <h2>Restock soon</h2>
                                {low.map((p) => (
                                    <div className="restock-row" key={p._id}>
                                        <span>{p.name} <b className="stock-low">({p.stock} left)</b></span>
                                        <button type="button" className="btn" onClick={() => openForm(p)}>Edit</button>
                                    </div>
                                ))}
                                {!low.length && <p className="empty">All products have enough stock.</p>}
                            </section>
                        </div>

                        <section className="panel">
                            <h2>Recent orders</h2>
                            {orderTable(orders.slice(0, 5))}
                        </section>
                    </>
                )}

                {view === 'products' && (
                    <section className="panel">
                        <div className="tools">
                            <label className="search">
                                <SearchIcon fontSize="small" />
                                <input placeholder="Search by name or category" value={query}
                                    onChange={(e) => setQuery(e.target.value)} />
                            </label>
                        </div>
                        <div className="table-wrap">
                            <table className="tbl">
                                <thead><tr>
                                    {['Product', 'Category', 'Price', 'Stock', 'Actions'].map((h) => <th key={h}>{h}</th>)}
                                </tr></thead>
                                <tbody>
                                    {shown.map((item) => (
                                        <tr key={item._id}>
                                            <td>
                                                <div className="pcell">
                                                    <img src={item.image || FALLBACK} alt={item.name} onError={onImgError} />
                                                    <div><b title={item.name}>{item.name}</b><small>{item.description?.slice(0, 50)}</small></div>
                                                </div>
                                            </td>
                                            <td>{item.category}</td>
                                            <td><b>{money(item.price)}</b></td>
                                            <td>
                                                <span className={item.stock > 5 ? 'stock-ok' : 'stock-low'}>
                                                    {item.stock <= 0 ? 'Out of stock' : `${item.stock} units`}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="ad-actions">
                                                    <button type="button" className="btn" onClick={() => openForm(item)}>Edit</button>
                                                    <button type="button" className="btn danger" onClick={() => deleteProduct(item._id)}>Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {!shown.length && <p className="empty">No products found.</p>}
                        </div>
                    </section>
                )}

                {view === 'orders' && (
                    <section className="panel">
                        <div className="tools">
                            <div className="chips">
                                {['All', ...statuses].map((s) => (
                                    <button key={s} type="button" className={`chip ${statusFilter === s ? 'active' : ''}`}
                                        onClick={() => setStatusFilter(s)}>{s}</button>
                                ))}
                            </div>
                        </div>
                        {orderTable(orders.filter((o) => statusFilter === 'All' || o.status === statusFilter))}
                    </section>
                )}
            </main>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle fontWeight="bold">{editId ? 'Edit product' : 'Add product'}</DialogTitle>
                <DialogContent>
                    {fields.map(([key, label, type]) => (
                        <TextField key={key} fullWidth margin="dense" label={label} type={type || 'text'}
                            value={product[key]}
                            onChange={(e) => setProduct({ ...product, [key]: e.target.value })} />
                    ))}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button color="inherit" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={saveProduct}>
                        {editId ? 'Save changes' : 'Add product'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={!!message} message={message} autoHideDuration={3000} onClose={() => setMessage('')} />
        </div>
    );
}

export default AdminDashboard;*/