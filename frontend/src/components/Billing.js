import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  IconButton,
  Alert,
  Card,
  CardContent
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Billing() {
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerGST, setCustomerGST] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [invoiceGenerated, setInvoiceGenerated] = useState(null);

  useEffect(() => {
    loadCustomers();
    loadItems();
  }, []);

  const loadCustomers = async () => {
    try {
      const response = await axios.get(`${API_URL}/customers`);
      setCustomers(response.data);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadItems = async () => {
    try {
      const response = await axios.get(`${API_URL}/items`);
      setItems(response.data);
    } catch (error) {
      console.error('Error loading items:', error);
    }
  };

  const handleCustomerChange = (event) => {
    const custId = event.target.value;
    setSelectedCustomer(custId);
    const customer = customers.find(c => c.cust_id === custId);
    setCustomerGST(customer?.cust_gst ? 'Y' : 'N');
  };

  const handleAddItem = () => {
    if (!selectedItem || quantity < 1) return;
    const item = items.find(i => i.item_code === selectedItem);
    const existingItem = cartItems.find(i => i.item_code === selectedItem);
    
    if (existingItem) {
      setCartItems(cartItems.map(i => 
        i.item_code === selectedItem 
          ? { ...i, quantity: i.quantity + quantity, total: (i.quantity + quantity) * i.price }
          : i
      ));
    } else {
      setCartItems([...cartItems, {
        item_code: item.item_code,
        item_name: item.item_name,
        quantity: quantity,
        price: item.selling_price,
        total: quantity * item.selling_price
      }]);
    }
    setSelectedItem('');
    setQuantity(1);
  };

  const handleRemoveItem = (itemCode) => {
    setCartItems(cartItems.filter(i => i.item_code !== itemCode));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.total, 0);
  };

  const calculateGST = () => {
    const subtotal = calculateSubtotal();
    return customerGST === 'N' ? subtotal * 0.18 : 0;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateGST();
  };

  const handleGenerateInvoice = async () => {
    if (!selectedCustomer || cartItems.length === 0) return;
    
    const invoiceData = {
      cust_id: selectedCustomer,
      items: cartItems.map(({ item_code, quantity, price }) => ({
        item_code,
        quantity,
        price
      })),
      is_gst_registered: customerGST
    };
    
    try {
      const response = await axios.post(`${API_URL}/invoices`, invoiceData);
      setInvoiceGenerated(response.data.invoiceId);
      setCartItems([]);
      setSelectedCustomer('');
      setCustomerGST('');
    } catch (error) {
      console.error('Error generating invoice:', error);
      alert('Failed to generate invoice');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Generate Invoice
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Select Customer</InputLabel>
                  <Select
                    value={selectedCustomer}
                    onChange={handleCustomerChange}
                    label="Select Customer"
                  >
                    {customers.map((customer) => (
                      <MenuItem key={customer.cust_id} value={customer.cust_id}>
                        {customer.cust_name} - {customer.cust_id}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <Alert severity={customerGST === 'Y' ? 'info' : 'warning'}>
                  {customerGST === 'Y' ? 'GST Registered - No GST Applied' : 'Non-GST Registered - 18% GST Applied'}
                </Alert>
              </Grid>
            </Grid>

            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
              Add Items
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={5}>
                <FormControl fullWidth>
                  <InputLabel>Select Item</InputLabel>
                  <Select
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                    label="Select Item"
                  >
                    {items.map((item) => (
                      <MenuItem key={item.item_code} value={item.item_code}>
                        {item.item_name} - ₹{item.selling_price}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="number"
                  label="Quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleAddItem}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Grid>
            </Grid>

            {cartItems.length > 0 && (
              <>
                <TableContainer sx={{ mt: 3 }}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Item Name</TableCell>
                        <TableCell align="right">Quantity</TableCell>
                        <TableCell align="right">Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                        <TableCell align="center">Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cartItems.map((item) => (
                        <TableRow key={item.item_code}>
                          <TableCell>{item.item_name}</TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell align="right">₹{item.price}</TableCell>
                          <TableCell align="right">₹{item.total}</TableCell>
                          <TableCell align="center">
                            <IconButton onClick={() => handleRemoveItem(item.item_code)} color="error">
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Card sx={{ mt: 3, bgcolor: '#f5f5f5' }}>
                  <CardContent>
                    <Typography variant="h6">Bill Summary</Typography>
                    <Typography>Subtotal: ₹{calculateSubtotal()}</Typography>
                    <Typography>GST (18%): ₹{calculateGST()}</Typography>
                    <Typography variant="h6">Total: ₹{calculateTotal()}</Typography>
                  </CardContent>
                </Card>

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={handleGenerateInvoice}
                  sx={{ mt: 2 }}
                >
                  Generate Invoice
                </Button>
              </>
            )}

            {invoiceGenerated && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Invoice generated! ID: {invoiceGenerated}
              </Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Billing;
