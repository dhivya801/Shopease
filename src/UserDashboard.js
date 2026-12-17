
import React, { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Container,
    Typography,
    Grid,
    Card,
    CardMedia,
    CardContent,
    CardActions,
    Button,
    TextField,
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    InputAdornment,
    Chip
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const API = 'http://localhost:5000';

function UserDashboard({ setPage, setOrderId }) {

    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');

    const [customer, setCustomer] = useState({
        customerName: '',
        phone: '',
        address: '',
        quantity: 1
    });

    const getProducts = () => {
        axios.get(`${API}/products`)
            .then((res) => setProducts(res.data))
            .catch((err) => console.log(err));
    };

    useEffect(() => {
        getProducts();
    }, []);

    const categories = [
        'All',
        ...new Set(products.map((item) => item.category).filter(Boolean))
    ];

    const filteredProducts = products.filter((item) => {

        const matchesSearch =
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.category.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            category === 'All' || item.category === category;

        return matchesSearch && matchesCategory;
    });

    const handleChange = (e) => {
        setCustomer({
            ...customer,
            [e.target.name]: e.target.value
        });
    };

    const openOrder = (product) => {

        setSelectedProduct(product);

        setCustomer({
            customerName: '',
            phone: '',
            address: '',
            quantity: 1
        });
    };

    const placeOrder = () => {

        if (
            !customer.customerName.trim() ||
            !customer.phone.trim() ||
            !customer.address.trim() ||
            !customer.quantity
        ) {
            alert('Please fill all order details');
            return;
        }

        if (!/^[0-9]{10}$/.test(customer.phone)) {
            alert('Enter a valid 10-digit phone number');
            return;
        }

        if (
            Number(customer.quantity) < 1 ||
            Number(customer.quantity) > selectedProduct.stock
        ) {
            alert('Please enter a valid available quantity');
            return;
        }

        axios.post(`${API}/orders`, {
            customerName: customer.customerName,
            phone: customer.phone,
            address: customer.address,
            productId: selectedProduct._id,
            quantity: Number(customer.quantity)
        })
            .then((res) => {

                alert('Order placed successfully!');

                setSelectedProduct(null);
                setOrderId(res.data.orderId);
                setPage('tracking');

            })
            .catch((err) => {
                alert(err.response?.data?.message || 'Unable to place order');
                getProducts();
            });
    };

    return (

        <Box className="shop-page">

            <Box className="shop-hero">
                <Container maxWidth="lg">

                    <Grid container alignItems="center" spacing={3}>

                        <Grid item xs={12} md={7}>

                            <Chip
                                icon={<LocalOfferIcon />}
                                label="SPECIAL SHOPPING COLLECTION"
                                className="hero-chip"
                            />

                            <Typography className="hero-title">
                                Find your favourites.
                                <br />
                                Shop smarter with ShopEase.
                            </Typography>

                            <Typography className="hero-description">
                                Discover quality products at great prices.
                                Your everyday shopping made simple.
                            </Typography>

                            <Button
                                variant="contained"
                                className="hero-button"
                                endIcon={<ArrowForwardIcon />}
                                onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
                            >
                                Explore Products
                            </Button>

                        </Grid>

                        <Grid item xs={12} md={5}>
                            <Box className="hero-image-box">
                                <img
                                    src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=900"
                                    alt="Shopping collection"
                                />
                            </Box>
                        </Grid>

                    </Grid>

                </Container>
            </Box>

            <Container maxWidth="lg" id="products-section" sx={{ py: 5 }}>

                <Box className="shop-heading">

                    <Box>
                        <Typography variant="h4" fontWeight="bold">
                            Explore Products
                        </Typography>

                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            Find the right products for your everyday needs.
                        </Typography>
                    </Box>

                    <Button
                        startIcon={<LocalOfferIcon />}
                        onClick={getProducts}
                        className="refresh-button"
                    >
                        Refresh Products
                    </Button>

                </Box>

                <TextField
                    fullWidth
                    placeholder="Search for products, categories..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="shop-search"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        )
                    }}
                />

                <Box className="category-list">

                    {categories.map((item) => (
                        <Button
                            key={item}
                            className={category === item ? 'category-active' : 'category-button'}
                            onClick={() => setCategory(item)}
                        >
                            {item}
                        </Button>
                    ))}

                </Box>

                <Box className="product-count">
                    <Typography fontWeight="bold">
                        {filteredProducts.length} Products
                    </Typography>
                </Box>

                <Grid container spacing={3}>

                    {filteredProducts.map((product) => (

                        <Grid item xs={12} sm={6} md={3} key={product._id}>

                            <Card className="store-product-card">

                                <Box className="store-image-box">

                                    <CardMedia
                                        component="img"
                                        image={product.image || 'https://placehold.co/400x300?text=Product'}
                                        alt={product.name}
                                        className="store-product-image"
                                    />

                                    <Chip
                                        label={product.category}
                                        className="product-category-chip"
                                    />

                                </Box>

                                <CardContent className="store-product-content">

                                    <Typography
                                        variant="h6"
                                        fontWeight="bold"
                                        className="store-product-name"
                                    >
                                        {product.name}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        className="store-product-description"
                                    >
                                        {product.description}
                                    </Typography>

                                    <Typography className="store-price">
                                        ₹{product.price}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color={product.stock > 0 ? 'success.main' : 'error'}
                                    >
                                        {product.stock > 0
                                            ? `${product.stock} items available`
                                            : 'Out of stock'}
                                    </Typography>

                                </CardContent>

                                <CardActions className="store-card-actions">

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        startIcon={<ShoppingCartIcon />}
                                        disabled={product.stock <= 0}
                                        onClick={() => openOrder(product)}
                                    >
                                        {product.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
                                    </Button>

                                </CardActions>

                            </Card>

                        </Grid>

                    ))}

                    {filteredProducts.length === 0 && (
                        <Grid item xs={12}>
                            <Box className="empty-products">
                                <ShoppingCartIcon sx={{ fontSize: 45 }} />
                                <Typography variant="h6" fontWeight="bold">
                                    No products found
                                </Typography>
                                <Typography color="text.secondary">
                                    Try another search or category.
                                </Typography>
                            </Box>
                        </Grid>
                    )}

                </Grid>

            </Container>

            <Dialog
                open={Boolean(selectedProduct)}
                onClose={() => setSelectedProduct(null)}
                fullWidth
                maxWidth="sm"
            >

                <DialogTitle className="order-dialog-title">
                    Complete Your Order
                </DialogTitle>

                <DialogContent>

                    {selectedProduct && (
                        <Box className="selected-product">

                            <img
                                src={selectedProduct.image || 'https://placehold.co/100x100?text=Product'}
                                alt={selectedProduct.name}
                            />

                            <Box>
                                <Typography fontWeight="bold">
                                    {selectedProduct.name}
                                </Typography>

                                <Typography color="primary" fontWeight="bold">
                                    ₹{selectedProduct.price}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Available stock: {selectedProduct.stock}
                                </Typography>
                            </Box>

                        </Box>
                    )}

                    <TextField
                        fullWidth
                        label="Customer Name"
                        name="customerName"
                        value={customer.customerName}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        label="Phone Number"
                        name="phone"
                        value={customer.phone}
                        onChange={handleChange}
                        inputProps={{ maxLength: 10 }}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Delivery Address"
                        name="address"
                        value={customer.address}
                        onChange={handleChange}
                        sx={{ mb: 2 }}
                    />

                    <TextField
                        fullWidth
                        type="number"
                        label="Quantity"
                        name="quantity"
                        value={customer.quantity}
                        onChange={handleChange}
                        inputProps={{
                            min: 1,
                            max: selectedProduct?.stock || 1
                        }}
                    />

                    {selectedProduct && (
                        <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>
                            Total: ₹{selectedProduct.price * Number(customer.quantity || 0)}
                        </Typography>
                    )}

                </DialogContent>

                <DialogActions sx={{ p: 3 }}>
                    <Button
                        color="inherit"
                        onClick={() => setSelectedProduct(null)}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={placeOrder}
                    >
                        Confirm Order
                    </Button>
                </DialogActions>

            </Dialog>

        </Box>
    );
}

export default UserDashboard;
