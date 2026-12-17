
import React, { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Container,
    Typography,
    TextField,
    Button,
    Grid,
    Card,
    CardContent,
    Box,
    MenuItem,
    Chip,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Paper
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import RefreshIcon from '@mui/icons-material/Refresh';

const API = 'http://localhost:5000';

function AdminDashboard() {

    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [editId, setEditId] = useState('');

    const [product, setProduct] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        image: ''
    });

    const statuses = [
        'Order Placed',
        'Confirmed',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled'
    ];

    const getProducts = () => {
        axios.get(`${API}/products`)
            .then((res) => setProducts(res.data))
            .catch((err) => console.log(err));
    };

    const getOrders = () => {
        axios.get(`${API}/orders`)
            .then((res) => setOrders(res.data))
            .catch((err) => console.log(err));
    };

    const refreshData = () => {
        getProducts();
        getOrders();
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleChange = (e) => {
        setProduct({
            ...product,
            [e.target.name]: e.target.value
        });
    };

    const clearForm = () => {
        setProduct({
            name: '',
            description: '',
            price: '',
            category: '',
            stock: '',
            image: ''
        });

        setEditId('');
    };

    const saveProduct = () => {

        if (
            !product.name.trim() ||
            !product.description.trim() ||
            !product.price ||
            !product.category.trim() ||
            product.stock === '' ||
            Number(product.price) <= 0 ||
            Number(product.stock) < 0
        ) {
            alert('Please enter valid product details');
            return;
        }

        const productData = {
            ...product,
            price: Number(product.price),
            stock: Number(product.stock)
        };

        if (editId) {

            axios.put(`${API}/products/${editId}`, productData)
                .then(() => {
                    alert('Product updated successfully');
                    clearForm();
                    getProducts();
                })
                .catch((err) => {
                    alert(err.response?.data?.message || 'Unable to update product');
                });

        } else {

            axios.post(`${API}/products`, productData)
                .then(() => {
                    alert('Product added successfully');
                    clearForm();
                    getProducts();
                })
                .catch((err) => {
                    alert(err.response?.data?.message || 'Unable to add product');
                });
        }
    };

    const editProduct = (item) => {

        setEditId(item._id);

        setProduct({
            name: item.name,
            description: item.description,
            price: item.price,
            category: item.category,
            stock: item.stock,
            image: item.image || ''
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const deleteProduct = (id) => {

        if (window.confirm('Are you sure you want to delete this product?')) {

            axios.delete(`${API}/products/${id}`)
                .then(() => {
                    alert('Product deleted successfully');
                    getProducts();
                })
                .catch((err) => {
                    alert(err.response?.data?.message || 'Unable to delete product');
                });
        }
    };

    const updateStatus = (id, status) => {

        axios.put(`${API}/orders/${id}/status`, { status })
            .then(() => {
                alert('Order status updated');
                getOrders();
            })
            .catch((err) => {
                alert(err.response?.data?.message || 'Unable to update status');
            });
    };

    return (

        <Box className="admin-page">

            <Container maxWidth="xl" sx={{ py: 4 }}>

                <Box className="admin-heading">

                    <Box>
                        <Typography variant="h4" fontWeight="bold">
                            Admin Dashboard
                        </Typography>

                       
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={refreshData}
                    >
                        Refresh
                    </Button>

                </Box>

                <Grid container spacing={3} sx={{ mb: 4 }}>

                    <Grid item xs={12} sm={6} md={4}>
                        <Card className="admin-stat-card">
                            <CardContent>
                                <Box className="stat-icon blue-stat">
                                    <Inventory2Icon />
                                </Box>

                                <Typography color="text.secondary">
                                    Total Products
                                </Typography>

                                <Typography variant="h4" fontWeight="bold">
                                    {products.length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={4}>
                        <Card className="admin-stat-card">
                            <CardContent>
                                <Box className="stat-icon orange-stat">
                                    <ShoppingBagIcon />
                                </Box>

                                <Typography color="text.secondary">
                                    Total Orders
                                </Typography>

                                <Typography variant="h4" fontWeight="bold">
                                    {orders.length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} sm={6} md={4}>
                        <Card className="admin-stat-card">
                            <CardContent>
                                <Box className="stat-icon green-stat">
                                    <LocalShippingIcon />
                                </Box>

                                <Typography color="text.secondary">
                                    Delivered Orders
                                </Typography>

                                <Typography variant="h4" fontWeight="bold">
                                    {orders.filter((item) => item.status === 'Delivered').length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                </Grid>

                <Card className="admin-panel">
                    <CardContent>

                        <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
                            {editId ? 'Edit Product' : 'Add New Product'}
                        </Typography>

                        <Grid container spacing={2}>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Product Name"
                                    name="name"
                                    value={product.name}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Category"
                                    name="category"
                                    value={product.category}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    name="description"
                                    value={product.description}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Price"
                                    name="price"
                                    value={product.price}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Stock"
                                    name="stock"
                                    value={product.stock}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Product Image URL"
                                    name="image"
                                    value={product.image}
                                    onChange={handleChange}
                                />
                            </Grid>

                        </Grid>

                        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>

                            <Button
                                variant="contained"
                                startIcon={editId ? <EditIcon /> : <AddIcon />}
                                onClick={saveProduct}
                            >
                                {editId ? 'Update Product' : 'Add Product'}
                            </Button>

                            {editId && (
                                <Button variant="outlined" onClick={clearForm}>
                                    Cancel
                                </Button>
                            )}

                        </Box>

                    </CardContent>
                </Card>

                <Box sx={{ mt: 5, mb: 2 }}>
                    <Typography variant="h5" fontWeight="bold">
                        Product Management
                    </Typography>

                    <Typography color="text.secondary">
                        View and manage all products in your store.
                    </Typography>
                </Box>

                <Grid container spacing={3}>

                    {products.map((item) => (

                        <Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>

                            <Card className="admin-product-card">

                                <img
                                    src={item.image || 'https://placehold.co/400x250?text=Product'}
                                    alt={item.name}
                                />

                                <CardContent>
                                    <Chip
                                        size="small"
                                        label={item.category}
                                        color="primary"
                                        variant="outlined"
                                        sx={{ mb: 1 }}
                                    />

                                    <Typography fontWeight="bold" variant="h6">
                                        {item.name}
                                    </Typography>

                                    <Typography color="text.secondary" variant="body2">
                                        {item.description}
                                    </Typography>

                                    <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>
                                        ₹{item.price}
                                    </Typography>

                                    <Typography variant="body2" color="text.secondary">
                                        Stock: {item.stock}
                                    </Typography>
                                </CardContent>

                                <Box className="admin-product-actions">

                                    <Button
                                        size="small"
                                        startIcon={<EditIcon />}
                                        onClick={() => editProduct(item)}
                                    >
                                        Edit
                                    </Button>

                                    <Button
                                        size="small"
                                        color="error"
                                        startIcon={<DeleteIcon />}
                                        onClick={() => deleteProduct(item._id)}
                                    >
                                        Delete
                                    </Button>

                                </Box>

                            </Card>

                        </Grid>

                    ))}

                </Grid>

                <Box sx={{ mt: 6, mb: 2 }}>
                    <Typography variant="h5" fontWeight="bold">
                        Customer Orders
                    </Typography>

                </Box>

                <Paper className="orders-table" elevation={0}>

                    <Table>

                        <TableHead>
                            <TableRow>
                                <TableCell>Order ID</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Product</TableCell>
                                <TableCell>Total</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Update Status</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>

                            {orders.map((order) => (

                                <TableRow key={order._id}>

                                    <TableCell>
                                        <Typography fontWeight="bold">
                                            {order.orderId}
                                        </Typography>
                                    </TableCell>

                                    <TableCell>
                                        {order.customerName}
                                    </TableCell>

                                    <TableCell>
                                        {order.product?.name} × {order.product?.quantity}
                                    </TableCell>

                                    <TableCell>
                                        ₹{order.totalAmount}
                                    </TableCell>

                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={order.status}
                                            color={
                                                order.status === 'Delivered'
                                                    ? 'success'
                                                    : order.status === 'Cancelled'
                                                        ? 'error'
                                                        : 'primary'
                                            }
                                        />
                                    </TableCell>

                                    <TableCell>
                                        <TextField
                                            select
                                            size="small"
                                            value={order.status}
                                            onChange={(e) => updateStatus(order._id, e.target.value)}
                                            sx={{ minWidth: 170 }}
                                        >
                                            {statuses.map((status) => (
                                                <MenuItem key={status} value={status}>
                                                    {status}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                    </TableCell>

                                </TableRow>

                            ))}

                            {orders.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No orders available.
                                    </TableCell>
                                </TableRow>
                            )}

                        </TableBody>

                    </Table>

                </Paper>

            </Container>

        </Box>
    );
}

export default AdminDashboard;
