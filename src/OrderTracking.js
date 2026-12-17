
import React, { useEffect, useState } from 'react';
import axios from 'axios';

import {
    Container,
    Typography,
    TextField,
    Button,
    Card,
    CardContent,
    Box,
    Stepper,
    Step,
    StepLabel,
    Chip,
    Divider,
    InputAdornment
} from '@mui/material';

import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocationOnIcon from '@mui/icons-material/LocationOn';

const API = 'http://localhost:5000';

function OrderTracking({ orderId }) {

    const [searchId, setSearchId] = useState(orderId || '');
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');

    const steps = [
        'Order Placed',
        'Confirmed',
        'Shipped',
        'Out for Delivery',
        'Delivered'
    ];

    const trackOrder = (id) => {

        if (!id.trim()) {
            setError('Please enter your order ID');
            setOrder(null);
            return;
        }

        axios.get(`${API}/orders/${id.trim()}`)
            .then((res) => {
                setOrder(res.data);
                setError('');
            })
            .catch(() => {
                setOrder(null);
                setError('Order not found. Please check your order ID.');
            });
    };

    useEffect(() => {
        if (orderId) {
            setSearchId(orderId);
            trackOrder(orderId);
        }
    }, [orderId]);

    const currentStep = order
        ? steps.indexOf(order.status)
        : -1;

    return (

        <Box className="tracking-page">

            <Container maxWidth="md" sx={{ py: 6 }}>

                <Box className="tracking-heading">

                    <Box className="tracking-icon">
                        <LocalShippingIcon sx={{ fontSize: 38 }} />
                    </Box>

                    <Typography variant="h4" fontWeight="bold">
                        Track Your Order
                    </Typography>

                  

                </Box>

                <Card className="tracking-search-card">
                    <CardContent>

                        <Typography fontWeight="bold" sx={{ mb: 2 }}>
                            Enter your Order ID
                        </Typography>

                        <Box className="tracking-search">

                            <TextField
                                fullWidth
                                placeholder="Example: ORD123456"
                                value={searchId}
                                onChange={(e) => setSearchId(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        trackOrder(searchId);
                                    }
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    )
                                }}
                            />

                            <Button
                                variant="contained"
                                onClick={() => trackOrder(searchId)}
                            >
                                Track Order
                            </Button>

                        </Box>

                        {error && (
                            <Typography color="error" sx={{ mt: 2 }}>
                                {error}
                            </Typography>
                        )}

                    </CardContent>
                </Card>

                {order && (

                    <Card className="tracking-result-card">

                        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>

                            <Box className="tracking-order-header">

                                <Box>
                                    <Typography color="text.secondary">
                                        ORDER NUMBER
                                    </Typography>

                                    <Typography variant="h6" fontWeight="bold">
                                        {order.orderId}
                                    </Typography>
                                </Box>

                                <Chip
                                    label={order.status}
                                    color={
                                        order.status === 'Delivered'
                                            ? 'success'
                                            : order.status === 'Cancelled'
                                                ? 'error'
                                                : 'primary'
                                    }
                                />

                            </Box>

                            <Divider sx={{ my: 3 }} />

                            {order.status === 'Cancelled' ? (

                                <Box className="cancelled-box">
                                    <Typography color="error" fontWeight="bold">
                                        This order has been cancelled.
                                    </Typography>
                                </Box>

                            ) : (

                                <Box sx={{ mb: 5 }}>

                                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                                        Delivery Progress
                                    </Typography>

                                    <Stepper
                                        activeStep={currentStep < 0 ? 0 : currentStep}
                                        alternativeLabel
                                    >

                                        {steps.map((step) => (
                                            <Step key={step}>
                                                <StepLabel>{step}</StepLabel>
                                            </Step>
                                        ))}

                                    </Stepper>

                                    {order.status === 'Delivered' && (
                                        <Box className="delivered-message">
                                            <CheckCircleIcon color="success" />
                                            <Typography color="success.main" fontWeight="bold">
                                                Your order has been delivered!
                                            </Typography>
                                        </Box>
                                    )}

                                </Box>

                            )}

                            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                                Product Details
                            </Typography>

                            <Box className="tracking-product">

                                <img
                                    src={order.product?.image || 'https://placehold.co/120x120?text=Product'}
                                    alt={order.product?.name}
                                />

                                <Box sx={{ flex: 1 }}>
                                    <Typography fontWeight="bold">
                                        {order.product?.name}
                                    </Typography>

                                    <Typography color="text.secondary">
                                        Quantity: {order.product?.quantity}
                                    </Typography>

                                    <Typography color="text.secondary">
                                        Price: ₹{order.product?.price}
                                    </Typography>
                                </Box>

                            </Box>

                            <Divider sx={{ my: 3 }} />

                            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                                Delivery Information
                            </Typography>

                            <Box className="delivery-info">

                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Customer Name
                                    </Typography>
                                    <Typography fontWeight="medium">
                                        {order.customerName}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Phone Number
                                    </Typography>
                                    <Typography fontWeight="medium">
                                        {order.phone}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Delivery Address
                                    </Typography>

                                    <Typography fontWeight="medium">
                                        <LocationOnIcon
                                            sx={{
                                                fontSize: 17,
                                                verticalAlign: 'middle',
                                                mr: 0.5
                                            }}
                                        />
                                        {order.address}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography color="text.secondary" variant="body2">
                                        Order Date
                                    </Typography>

                                    <Typography fontWeight="medium">
                                        {new Date(order.orderDate).toLocaleString()}
                                    </Typography>
                                </Box>

                            </Box>

                            <Divider sx={{ my: 3 }} />

                            <Box className="tracking-total">
                                <Typography color="text.secondary">
                                    Total Amount
                                </Typography>

                                <Typography variant="h4" fontWeight="bold">
                                    ₹{order.totalAmount}
                                </Typography>
                            </Box>

                        </CardContent>

                    </Card>

                )}

            </Container>

        </Box>
    );
}

export default OrderTracking;
