import React, { useState, useEffect } from 'react';
import {
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Grid,
  Chip,
  MenuItem,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  AddCircle as AddIcon,
  Update as UpdateIcon,
} from '@mui/icons-material';

const API_URL = 'http://localhost:5000/api/expenses';
const STORAGE_KEY = 'expense_tracker_data';
const FORM_STORAGE_KEY = 'expense_form_draft';
const CATEGORIES = ['Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping', 'Other'];

export default function AdminDashboard2() {
  const [expenses, setExpenses] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [formData, setFormData] = useState(() => {
    const savedDraft = sessionStorage.getItem(FORM_STORAGE_KEY);
    return savedDraft
      ? JSON.parse(savedDraft)
      : { id: '', category: '', name: '', price: '' };
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const syncStorage = (data) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const showToast = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const fetchExpenses = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setExpenses(data);
      syncStorage(data);
    } catch (error) {
      const cached = sessionStorage.getItem(STORAGE_KEY);
      if (cached) setExpenses(JSON.parse(cached));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...formData, [name]: value };
    setFormData(updatedForm);
    sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(updatedForm));
  };

  const resetForm = () => {
    const emptyForm = { id: '', category: '', name: '', price: '' };
    setFormData(emptyForm);
    sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(emptyForm));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.id || !formData.category || !formData.name || !formData.price) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    const expensePayload = {
      ...formData,
      price: parseFloat(formData.price),
    };

    if (isEditing) {
      try {
        const response = await fetch(`${API_URL}/${expensePayload.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expensePayload),
        });

        if (response.ok) {
          const updatedList = expenses.map((item) =>
            item.id === expensePayload.id ? expensePayload : item
          );
          setExpenses(updatedList);
          syncStorage(updatedList);
          setIsEditing(false);
          resetForm();
          showToast('Expense updated successfully!', 'info');
        }
      } catch (error) {
        showToast('Failed to update expense', 'error');
      }
    } else {
      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(expensePayload),
        });

        if (!response.ok) {
          const err = await response.json();
          showToast(err.message || 'Error creating expense', 'error');
          return;
        }

        const created = await response.json();
        const updatedList = [...expenses, created];
        setExpenses(updatedList);
        syncStorage(updatedList);
        resetForm();
        showToast('Expense added successfully!');
      } catch (error) {
        showToast('Failed to add expense', 'error');
      }
    }
  };

  const handleEditClick = (expense) => {
    setFormData(expense);
    sessionStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(expense));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    resetForm();
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const filteredList = expenses.filter((item) => item.id !== id);
        setExpenses(filteredList);
        syncStorage(filteredList);
        showToast('Expense deleted!', 'warning');
      }
    } catch (error) {
      showToast('Failed to delete expense', 'error');
    }
  };

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom fontWeight="bold" color="primary">
          {isEditing ? 'Update Expense' : 'Create New Expense'}
        </Typography>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={2}>
              <TextField
                fullWidth
                label="ID"
                name="id"
                value={formData.id}
                onChange={handleInputChange}
                disabled={isEditing}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                select
                fullWidth
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                size="small"
              >
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Expense Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <TextField
                fullWidth
                label="Price (₹)"
                name="price"
                type="number"
                inputProps={{ step: '0.01' }}
                value={formData.price}
                onChange={handleInputChange}
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={2} sx={{ display: 'flex', gap: 1 }}>
              <Button
                type="submit"
                variant="contained"
                color={isEditing ? 'warning' : 'primary'}
                fullWidth
                startIcon={isEditing ? <UpdateIcon /> : <AddIcon />}
              >
                {isEditing ? 'Update' : 'Submit'}
              </Button>
              {isEditing && (
                <Button variant="outlined" color="inherit" onClick={handleCancelEdit}>
                  Cancel
                </Button>
              )}
            </Grid>
          </Grid>
        </form>
      </Paper>

      <TableContainer component={Paper} elevation={3} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'grey.100' }}>
            <TableRow>
              <TableCell><strong>ID</strong></TableCell>
              <TableCell><strong>Category</strong></TableCell>
              <TableCell><strong>Name</strong></TableCell>
              <TableCell><strong>Price</strong></TableCell>
              <TableCell align="right"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {expenses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  No expenses recorded. Use the form above to add one.
                </TableCell>
              </TableRow>
            ) : (
              expenses.map((expense) => (
                <TableRow key={expense.id} hover>
                  <TableCell>{expense.id}</TableCell>
                  <TableCell>
                    <Chip label={expense.category} color="primary" variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>{expense.name}</TableCell>
                  <TableCell>₹{Number(expense.price).toFixed(2)}</TableCell>
                  <TableCell align="right">
                    <IconButton color="primary" onClick={() => handleEditClick(expense)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(expense.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={notification.open}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() => setNotification({ ...notification, open: false })}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
