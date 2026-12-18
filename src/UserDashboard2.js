import React, { useState, useEffect } from 'react';
import {
  Typography,
  TextField,
  Paper,
  Box,
  Card,
  CardContent,
  CardActions,
  Chip,
  MenuItem,
  Button,
  Divider,
} from '@mui/material';
import {
  Restaurant as FoodIcon,
  DirectionsCar as TransportIcon,
  Bolt as UtilitiesIcon,
  Movie as EntertainmentIcon,
  ShoppingBag as ShoppingIcon,
  Category as OtherIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';

const API_URL = 'http://localhost:5000/api/expenses';
const STORAGE_KEY = 'expense_tracker_data';
const CATEGORIES = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping', 'Other'];

const getCategoryVisual = (category) => {
  switch (category) {
    case 'Food':
      return { icon: <FoodIcon sx={{ fontSize: 56, color: '#e65100' }} />, bg: '#fff3e0' };
    case 'Transport':
      return { icon: <TransportIcon sx={{ fontSize: 56, color: '#0277bd' }} />, bg: '#e1f5fe' };
    case 'Utilities':
      return { icon: <UtilitiesIcon sx={{ fontSize: 56, color: '#f9a825' }} />, bg: '#fffde7' };
    case 'Entertainment':
      return { icon: <EntertainmentIcon sx={{ fontSize: 56, color: '#6a1b9a' }} />, bg: '#f3e5f5' };
    case 'Shopping':
      return { icon: <ShoppingIcon sx={{ fontSize: 56, color: '#2e7d32' }} />, bg: '#e8f5e9' };
    default:
      return { icon: <OtherIcon sx={{ fontSize: 56, color: '#455a64' }} />, bg: '#eceff1' };
  }
};

export default function UserDashboard2() {
  const [expenses, setExpenses] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();
        setExpenses(data);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (error) {
        const cached = sessionStorage.getItem(STORAGE_KEY);
        if (cached) setExpenses(JSON.parse(cached));
      }
    };
    fetchExpenses();
  }, []);

  const filteredExpenses =
    categoryFilter === 'All'
      ? expenses
      : expenses.filter((item) => item.category === categoryFilter);

  const totalAmount = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );

  return (
    <Box>
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="overline" color="text.secondary" fontWeight="bold">
            TOTAL CATALOG VALUE ({categoryFilter.toUpperCase()})
          </Typography>
          <Typography variant="h4" fontWeight="bold" color="primary">
            ₹{totalAmount.toFixed(2)}
          </Typography>
        </Box>

        <TextField
          select
          label="Filter Category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          size="small"
          sx={{ minWidth: 220 }}
        >
          <MenuItem value="All">All Categories</MenuItem>
          {CATEGORIES.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      {filteredExpenses.length === 0 ? (
        <Paper elevation={1} sx={{ p: 5, textAlign: 'center', borderRadius: 3 }}>
          <Typography color="text.secondary" variant="h6">
            No items available in this category.
          </Typography>
        </Paper>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 3,
          }}
        >
          {filteredExpenses.map((expense) => {
            const visual = getCategoryVisual(expense.category);
            return (
              <Card
                key={expense.id}
                elevation={2}
                sx={{
                  width: '100%',
                  height: 310,
                  borderRadius: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  overflow: 'hidden',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    boxShadow: 6,
                  },
                }}
              >
                <Box
                  sx={{
                    height: 140,
                    minHeight: 140,
                    bgcolor: visual.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <Chip
                    label={expense.category}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      maxWidth: 110,
                      bgcolor: 'white',
                      fontWeight: 'bold',
                      boxShadow: 1,
                    }}
                  />
                  <Chip
                    label={`#${expense.id}`}
                    size="small"
                    variant="outlined"
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      maxWidth: 80,
                      bgcolor: 'rgba(255,255,255,0.8)',
                      fontWeight: 'bold',
                    }}
                  />
                  {visual.icon}
                </Box>

                <CardContent
                  sx={{
                    height: 110,
                    minHeight: 110,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    py: 1.5,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    noWrap
                    title={expense.name}
                    gutterBottom
                  >
                    {expense.name}
                  </Typography>
                  <Typography
                    variant="h5"
                    fontWeight="800"
                    color="text.primary"
                    noWrap
                  >
                    ₹{Number(expense.price).toFixed(2)}
                  </Typography>
                </CardContent>

                <Divider />

              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
