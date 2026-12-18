import React, { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle,
    Drawer, FormControlLabel, MenuItem, Snackbar, TextField, Typography
} from '@mui/material';

import FlashOnIcon from '@mui/icons-material/FlashOn';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import CartIcon from '@mui/icons-material/ShoppingCart';
import AddCartIcon from '@mui/icons-material/AddShoppingCart';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import CloseIcon from '@mui/icons-material/Close';

import './Shop.css';
import './ShopExtras.css';

const API = 'http://localhost:5000';
const FALLBACK = 'https://placehold.co/400x400?text=Product';
const PAGE_SIZE = 15;

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

// Show a placeholder if an image link is broken
const onImgError = (e) => {
    // Stop here if the placeholder itself failed, otherwise it retries forever
    if (e.currentTarget.src !== FALLBACK) {
        e.currentTarget.src = FALLBACK;
    }
};

// Cart and wishlist survive a page refresh
const load = (key) => {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
};

const emptyCustomer = { customerName: '', phone: '', address: '', quantity: 1 };

function UserDashboard({ setPage, setOrderId, search, setSearch }) {

    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [detail, setDetail] = useState(null);
    const [category, setCategory] = useState('All');
    const [maxPrice, setMaxPrice] = useState(0);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [wishOnly, setWishOnly] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [limit, setLimit] = useState(PAGE_SIZE);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [toast, setToast] = useState('');

    const [cart, setCart] = useState(() => load('se-cart'));          // [{ id, qty }]
    const [wishlist, setWishlist] = useState(() => load('se-wish'));  // [productId]
    const [recent, setRecent] = useState([]);                         // [productId]
    const [cartOpen, setCartOpen] = useState(false);
    const [placing, setPlacing] = useState(false);

    const [customer, setCustomer] = useState(emptyCustomer);
    const [ship, setShip] = useState({ customerName: '', phone: '', address: '' });

    useEffect(() => { localStorage.setItem('se-cart', JSON.stringify(cart)); }, [cart]);
    useEffect(() => { localStorage.setItem('se-wish', JSON.stringify(wishlist)); }, [wishlist]);

    const getProducts = () => {
        axios.get(`${API}/products`)
            .then((res) => {
                setProducts(res.data);
                setLoadError('');
            })
            .catch(() => setLoadError('Unable to load products. Check that the server is running.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        getProducts();
    }, []);

    // One tile per category, using the first product image of that category
    const categories = [
        ...new Set(products.map((item) => item.category).filter(Boolean))
    ];

    const term = search.trim().toLowerCase();

    const filtered = products
        .filter((item) =>
            (item.name || '').toLowerCase().includes(term) ||
            (item.category || '').toLowerCase().includes(term))
        .filter((item) => category === 'All' || item.category === category)
        .filter((item) => !maxPrice || item.price <= maxPrice)
        .filter((item) => !inStockOnly || item.stock > 0)
        .filter((item) => !wishOnly || wishlist.includes(item._id))
        .sort((a, b) => {
            if (sortBy === 'low') return a.price - b.price;
            if (sortBy === 'high') return b.price - a.price;
            return 0; // server already sends newest first
        });

    const visibleProducts = filtered.slice(0, limit);

    const clearFilters = () => {
        setSearch('');
        setCategory('All');
        setMaxPrice(0);
        setInStockOnly(false);
        setWishOnly(false);
        setLimit(PAGE_SIZE);
    };

    // ----- Wishlist -----
    const toggleWish = (id) => {
        setWishlist((list) => list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    };

    // ----- Cart -----
    const cartLines = cart
        .map((c) => ({ product: products.find((p) => p._id === c.id), qty: c.qty }))
        .filter((l) => l.product && l.product.stock > 0)
        .map((l) => ({ ...l, qty: Math.min(l.qty, l.product.stock) }));

    const cartCount = cartLines.reduce((n, l) => n + l.qty, 0);
    const cartTotal = cartLines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

    const addToCart = (product, qty = 1) => {
        const existing = cart.find((c) => c.id === product._id)?.qty || 0;
        if (existing + qty > product.stock) {
            setToast(`Only ${product.stock} available in stock`);
            return;
        }
        setCart(existing
            ? cart.map((c) => c.id === product._id ? { ...c, qty: existing + qty } : c)
            : [...cart, { id: product._id, qty }]);
        setToast('Added to cart');
    };

    const changeQty = (product, delta) => {
        const line = cartLines.find((l) => l.product._id === product._id);
        const next = line.qty + delta;
        if (next > product.stock) {
            setToast(`Only ${product.stock} available in stock`);
            return;
        }
        if (next < 1) return;
        setCart(cart.map((c) => c.id === product._id ? { ...c, qty: next } : c));
    };

    const removeFromCart = (id) => setCart(cart.filter((c) => c.id !== id));

    const checkoutCart = async () => {
        if (!ship.customerName.trim() || !ship.phone.trim() || !ship.address.trim()) {
            setToast('Please fill all delivery details');
            return;
        }
        if (!/^[0-9]{10}$/.test(ship.phone)) {
            setToast('Enter a valid 10-digit phone number');
            return;
        }

        setPlacing(true);
        const placed = [];   // { productId, orderId }

        // One order per item, placed one after another so order IDs stay unique
        try {
            for (const line of cartLines) {
                const res = await axios.post(`${API}/orders`, {
                    ...ship,
                    productId: line.product._id,
                    quantity: line.qty
                });
                placed.push({ productId: line.product._id, orderId: res.data.orderId });
            }
            setCartOpen(false);
            setShip({ customerName: '', phone: '', address: '' });
            setToast(placed.length > 1
                ? `${placed.length} orders placed. Tracking the first one.`
                : 'Order placed successfully!');
            setOrderId(placed[0].orderId);
            setPage('tracking');
        } catch (err) {
            setToast(err.response?.data?.message || 'Unable to place all orders');
        } finally {
            // Items that were ordered leave the cart, even if a later one failed
            setCart((c) => c.filter((x) => !placed.some((p) => p.productId === x.id)));
            setPlacing(false);
            getProducts();
        }
    };

    // ----- Quick view -----
    const openDetail = (product) => {
        setDetail(product);
        setRecent((list) => [product._id, ...list.filter((x) => x !== product._id)].slice(0, 6));
    };

    const recentProducts = recent
        .map((id) => products.find((p) => p._id === id))
        .filter(Boolean);

    // ----- Buy now -----
    const handleChange = (e) => {
        setCustomer({
            ...customer,
            [e.target.name]: e.target.value
        });
    };

    const openOrder = (product) => {
        setDetail(null);
        setSelectedProduct(product);
        setCustomer(emptyCustomer);
    };

    const placeOrder = () => {

        if (
            !customer.customerName.trim() ||
            !customer.phone.trim() ||
            !customer.address.trim() ||
            !customer.quantity
        ) {
            setToast('Please fill all order details');
            return;
        }

        if (!/^[0-9]{10}$/.test(customer.phone)) {
            setToast('Enter a valid 10-digit phone number');
            return;
        }

        const quantity = Number(customer.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > selectedProduct.stock) {
            setToast('Please enter a valid available quantity');
            return;
        }

        axios.post(`${API}/orders`, {
            customerName: customer.customerName,
            phone: customer.phone,
            address: customer.address,
            productId: selectedProduct._id,
            quantity
        })
            .then((res) => {
                setToast('Order placed successfully!');
                setSelectedProduct(null);
                setOrderId(res.data.orderId);
                setPage('tracking');
            })
            .catch((err) => {
                setToast(err.response?.data?.message || 'Unable to place order');
                getProducts();
            });
    };

    const stockText = (p) => p.stock <= 0 ? 'Out of stock' : p.stock <= 5 ? `Only ${p.stock} left` : 'In stock';

    return (

        <Box className="se-shop">

            {/* Category strip */}
            <div className="se-categories">
                {['All', ...categories].map((name) => {
                    const sample = name === 'All'
                        ? products[0]
                        : products.find((item) => item.category === name);

                    return (
                        <button
                            type="button"
                            key={name}
                            className={`se-category ${category === name ? 'active' : ''}`}
                            onClick={() => setCategory(name)}
                        >
                            <img src={sample?.image || FALLBACK} alt="" onError={onImgError} />
                            <span>{name}</span>
                        </button>
                    );
                })}
            </div>

            {/* Offer banner */}
            <div className="se-banner">
                <div>
                    <p className="se-banner-tag">SHOPEASE COLLECTION</p>
                    <h1>Everyday favourites, great prices</h1>
                    <p>Electronics, fashion, accessories and home products.</p>
                    <button
                        type="button"
                        onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
                    >
                        Shop now
                    </button>
                </div>
                <img
                    src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=900"
                    alt="Shopping bags"
                />
            </div>

            <div className="se-layout" id="products-section">

                {/* Filters */}
                <aside className="se-filters">
                    <div className="se-filters-head">
                        <h2>Filters</h2>
                        <button type="button" onClick={clearFilters}>Clear all</button>
                    </div>

                    <TextField
                        select
                        fullWidth
                        label="Category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        {['All', ...categories].map((name) => (
                            <MenuItem key={name} value={name}>{name}</MenuItem>
                        ))}
                    </TextField>

                    <TextField
                        select
                        fullWidth
                        label="Price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                    >
                        <MenuItem value={0}>Any price</MenuItem>
                        <MenuItem value={500}>Up to ₹500</MenuItem>
                        <MenuItem value={1000}>Up to ₹1,000</MenuItem>
                        <MenuItem value={2000}>Up to ₹2,000</MenuItem>
                        <MenuItem value={5000}>Up to ₹5,000</MenuItem>
                    </TextField>

                    <FormControlLabel
                        control={<Checkbox checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />}
                        label="In stock only"
                    />

                    <FormControlLabel
                        control={<Checkbox checked={wishOnly} onChange={(e) => setWishOnly(e.target.checked)} />}
                        label={`Wishlist only (${wishlist.length})`}
                    />
                </aside>

                {/* Products */}
                <section className="se-results">
                    <div className="se-results-head">
                        <h2>
                            {category === 'All' ? 'All Products' : category}
                            <span> ({filtered.length} items)</span>
                        </h2>

                        <TextField
                            select
                            label="Sort by"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            sx={{ minWidth: 190 }}
                        >
                            <MenuItem value="newest">Newest first</MenuItem>
                            <MenuItem value="low">Price: Low to High</MenuItem>
                            <MenuItem value="high">Price: High to Low</MenuItem>
                        </TextField>
                    </div>

                    {loading && <p className="se-message">Loading products...</p>}
                    {loadError && <p className="se-message se-error">{loadError}</p>}

                    <div className="se-grid">
                        {visibleProducts.map((product) => (
                            <article className="se-card" key={product._id}>

                                <div className="se-card-image" onClick={() => openDetail(product)}>
                                    <button
                                        type="button"
                                        className={`se-heart ${wishlist.includes(product._id) ? 'on' : ''}`}
                                        aria-label="Add to wishlist"
                                        onClick={(e) => { e.stopPropagation(); toggleWish(product._id); }}
                                    >
                                        {wishlist.includes(product._id)
                                            ? <FavoriteIcon fontSize="small" />
                                            : <FavoriteBorderIcon fontSize="small" />}
                                    </button>
                                    <img
                                        src={product.image || FALLBACK}
                                        alt={product.name}
                                        onError={onImgError}
                                    />
                                </div>

                                <div className="se-card-body">
                                    <p className="se-card-category">{product.category}</p>
                                    <h3 title={product.name} onClick={() => openDetail(product)}>{product.name}</h3>
                                    <p className="se-card-description">{product.description}</p>
                                    <p className="se-price">{formatPrice(product.price)}</p>
                                    <p className={product.stock > 5 ? 'se-stock' : 'se-stock low'}>
                                        {stockText(product)}
                                    </p>

                                    <div className="se-actions">
                                        <button
                                            type="button"
                                            className="se-add"
                                            disabled={product.stock <= 0}
                                            onClick={() => addToCart(product)}
                                        >
                                            <AddCartIcon fontSize="small" />
                                            Add to Cart
                                        </button>
                                        <button
                                            type="button"
                                            className="se-buy"
                                            disabled={product.stock <= 0}
                                            onClick={() => openOrder(product)}
                                        >
                                            <FlashOnIcon fontSize="small" />
                                            {product.stock <= 0 ? 'Out of Stock' : 'Buy Now'}
                                        </button>
                                    </div>
                                </div>

                            </article>
                        ))}
                    </div>

                    {filtered.length > limit && (
                        <button type="button" className="se-more" onClick={() => setLimit(limit + PAGE_SIZE)}>
                            Show more products
                        </button>
                    )}

                    {!loading && !loadError && filtered.length === 0 && (
                        <div className="se-message">
                            <SearchOffIcon sx={{ fontSize: 46 }} />
                            <p>{wishOnly ? 'Your wishlist is empty. Tap the heart on a product to save it.' : 'No products found. Try clearing the filters.'}</p>
                        </div>
                    )}

                    {recentProducts.length > 0 && (
                        <div className="se-recent">
                            <h2>Recently viewed</h2>
                            <div className="se-recent-row">
                                {recentProducts.map((p) => (
                                    <div className="se-recent-item" key={p._id} onClick={() => openDetail(p)}>
                                        <img src={p.image || FALLBACK} alt={p.name} onError={onImgError} />
                                        <p>{p.name}</p>
                                        <b>{formatPrice(p.price)}</b>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {/* Floating cart button */}
            <button type="button" className="se-fab" onClick={() => setCartOpen(true)}>
                <CartIcon /> Cart <b>{cartCount}</b>
            </button>

            {/* Cart drawer */}
            <Drawer anchor="right" open={cartOpen} onClose={() => setCartOpen(false)}>
                <div className="se-cart">
                    <div className="se-cart-head">
                        <h2>Your Cart ({cartCount})</h2>
                        <button type="button" onClick={() => setCartOpen(false)} aria-label="Close cart"><CloseIcon /></button>
                    </div>

                    <div className="se-cart-body">
                        {cartLines.length === 0 && (
                            <div className="se-cart-empty">
                                <CartIcon sx={{ fontSize: 56 }} />
                                <p>Your cart is empty. Add something you like.</p>
                            </div>
                        )}

                        {cartLines.map(({ product, qty }) => (
                            <div className="se-line" key={product._id}>
                                <img src={product.image || FALLBACK} alt={product.name} onError={onImgError} />
                                <div className="se-line-info">
                                    <p className="se-line-name">{product.name}</p>
                                    <p className="se-line-price">{formatPrice(product.price * qty)}</p>
                                    <div className="se-qty">
                                        <button type="button" onClick={() => changeQty(product, -1)} aria-label="Decrease"><RemoveIcon fontSize="small" /></button>
                                        <span>{qty}</span>
                                        <button type="button" onClick={() => changeQty(product, 1)} aria-label="Increase"><AddIcon fontSize="small" /></button>
                                    </div>
                                    <button type="button" className="se-remove" onClick={() => removeFromCart(product._id)}>Remove</button>
                                </div>
                            </div>
                        ))}

                        {cartLines.length > 0 && (
                            <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                <Typography fontWeight="bold">Delivery details</Typography>
                                <TextField size="small" label="Customer Name" value={ship.customerName}
                                    onChange={(e) => setShip({ ...ship, customerName: e.target.value })} />
                                <TextField size="small" label="Phone Number" value={ship.phone}
                                    inputProps={{ maxLength: 10 }}
                                    onChange={(e) => setShip({ ...ship, phone: e.target.value })} />
                                <TextField size="small" multiline rows={2} label="Delivery Address" value={ship.address}
                                    onChange={(e) => setShip({ ...ship, address: e.target.value })} />
                            </Box>
                        )}
                    </div>

                    {cartLines.length > 0 && (
                        <div className="se-cart-foot">
                            <div className="se-sum"><span>Subtotal ({cartCount} items)</span><span>{formatPrice(cartTotal)}</span></div>
                            <div className="se-sum"><span>Delivery</span><span className="se-free">Free</span></div>
                            <div className="se-sum total"><span>Total</span><span>{formatPrice(cartTotal)}</span></div>
                            <Button variant="contained" color="secondary" disabled={placing} onClick={checkoutCart}>
                                {placing ? 'Placing orders...' : 'Place order'}
                            </Button>
                        </div>
                    )}
                </div>
            </Drawer>

            {/* Quick view dialog */}
            <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} fullWidth maxWidth="md">
                {detail && (
                    <DialogContent>
                        <div className="se-detail">
                            <img src={detail.image || FALLBACK} alt={detail.name} onError={onImgError} />
                            <div>
                                <p className="se-card-category">{detail.category}</p>
                                <Typography variant="h5" fontWeight="bold">{detail.name}</Typography>
                                <p className="se-price">{formatPrice(detail.price)}</p>
                                <p className={detail.stock > 5 ? 'se-stock' : 'se-stock low'}>{stockText(detail)}</p>
                                <Typography color="text.secondary">{detail.description}</Typography>

                                <div className="se-detail-actions">
                                    <button type="button" className="se-add" disabled={detail.stock <= 0}
                                        onClick={() => addToCart(detail)}>
                                        <AddCartIcon fontSize="small" /> Add to Cart
                                    </button>
                                    <button type="button" className="se-buy" disabled={detail.stock <= 0}
                                        onClick={() => openOrder(detail)}>
                                        <FlashOnIcon fontSize="small" /> Buy Now
                                    </button>
                                </div>
                                <Button sx={{ mt: 1 }} color="inherit" onClick={() => toggleWish(detail._id)}
                                    startIcon={wishlist.includes(detail._id) ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}>
                                    {wishlist.includes(detail._id) ? 'Saved to wishlist' : 'Add to wishlist'}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                )}
            </Dialog>

            {/* Buy now dialog */}
            <Dialog
                open={Boolean(selectedProduct)}
                onClose={() => setSelectedProduct(null)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle fontWeight="bold">Complete Your Order</DialogTitle>

                <DialogContent>

                    {selectedProduct && (
                        <div className="se-selected">
                            <img
                                src={selectedProduct.image || FALLBACK}
                                alt={selectedProduct.name}
                                onError={onImgError}
                            />
                            <div>
                                <Typography fontWeight="bold">{selectedProduct.name}</Typography>
                                <Typography fontWeight="bold">{formatPrice(selectedProduct.price)}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Available stock: {selectedProduct.stock}
                                </Typography>
                            </div>
                        </div>
                    )}

                    <TextField fullWidth label="Customer Name" name="customerName"
                        value={customer.customerName} onChange={handleChange} sx={{ mb: 2 }} />

                    <TextField fullWidth label="Phone Number" name="phone"
                        value={customer.phone} onChange={handleChange}
                        inputProps={{ maxLength: 10 }} sx={{ mb: 2 }} />

                    <TextField fullWidth multiline rows={3} label="Delivery Address" name="address"
                        value={customer.address} onChange={handleChange} sx={{ mb: 2 }} />

                    <TextField fullWidth type="number" label="Quantity" name="quantity"
                        value={customer.quantity} onChange={handleChange}
                        inputProps={{ min: 1, max: selectedProduct?.stock || 1 }} />

                    {selectedProduct && (
                        <Typography variant="h6" fontWeight="bold" sx={{ mt: 2 }}>
                            Total: {formatPrice(selectedProduct.price * Number(customer.quantity || 0))}
                        </Typography>
                    )}

                </DialogContent>

                <DialogActions sx={{ p: 3 }}>
                    <Button color="inherit" onClick={() => setSelectedProduct(null)}>
                        Cancel
                    </Button>
                    <Button variant="contained" color="secondary" onClick={placeOrder}>
                        Confirm Order
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={!!toast} message={toast} autoHideDuration={2500} onClose={() => setToast('')} />

        </Box>
    );
}

export default UserDashboard;