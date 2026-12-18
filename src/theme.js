import React from 'react';
import { Box, Container, Typography } from '@mui/material';

export const card = { border: '1px solid #e3e9ef', borderRadius: 1, bgcolor: '#fff', p: { xs: 2, sm: 3 } };

export const statusColor = (s) =>
    s === 'Delivered' ? 'success' : s === 'Cancelled' ? 'error' : s === 'Order Placed' ? 'warning' : 'primary';

export function PageHeader({ title, subtitle, children }) {
    return (
        <Box sx={{ background: 'linear-gradient(120deg, #06636d, #087f8c)', color: '#fff', pt: 4, pb: 8 }}>
            <Container maxWidth="xl" sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" fontWeight={800}>{title}</Typography>
                    <Typography sx={{ opacity: 0.85 }}>{subtitle}</Typography>
                </Box>
                {children}
            </Container>
        </Box>
    );
}