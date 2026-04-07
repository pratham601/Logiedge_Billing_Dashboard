import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Grid,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function MasterData() {
  const [tabValue, setTabValue] = useState(0);
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    cust_id: '',
    cust_name: '',
    cust_address: '',
    cust_pan: '',
    cust_gst: ''
  });
  const [itemForm, setItemForm] = useState({
    item_code: '',
    item_name: '',
    selling_price: ''
  });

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

  const handleSaveCustomer = async () => {
    try {
      await axios.post(`${API_URL}/customers`, customerForm);
      loadCustomers();
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const handleSaveItem = async () => {
    try {
      await axios.post(`${API_URL}/items`, itemForm);
      loadItems();
      setOpenDialog(false);
    } catch (error) {
      console.error('Error saving item:', error);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Master Data Management
            </Typography>
            
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
              <Tab label="Customers" />
              <Tab label="Items" />
            </Tabs>
            
            {tabValue === 0 && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setCustomerForm({ cust_id: `C${String(customers.length + 1).padStart(5, '0')}`, cust_name: '', cust_address: '', cust_pan: '', cust_gst: '' });
                      setOpenDialog(true);
                      setCurrentItem('customer');
                    }}
                  >
                    Add Customer
                  </Button>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Customer ID</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Address</TableCell>
                        <TableCell>PAN</TableCell>
                        <TableCell>GST</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {customers.map((customer) => (
                        <TableRow key={customer.cust_id}>
                          <TableCell>{customer.cust_id}</TableCell>
                          <TableCell>{customer.cust_name}</TableCell>
                          <TableCell>{customer.cust_address}</TableCell>
                          <TableCell>{customer.cust_pan}</TableCell>
                          <TableCell>{customer.cust_gst || 'N/A'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
            
            {tabValue === 1 && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setItemForm({ item_code: `IT${String(items.length + 1).padStart(5, '0')}`, item_name: '', selling_price: '' });
                      setOpenDialog(true);
                      setCurrentItem('item');
                    }}
                  >
                    Add Item
                  </Button>
                </Box>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Item Code</TableCell>
                        <TableCell>Item Name</TableCell>
                        <TableCell>Selling Price</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.item_code}>
                          <TableCell>{item.item_code}</TableCell>
                          <TableCell>{item.item_name}</TableCell>
                          <TableCell>₹{item.selling_price}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
      
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add {currentItem === 'customer' ? 'Customer' : 'Item'}</DialogTitle>
        <DialogContent>
          {currentItem === 'customer' ? (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField fullWidth label="Customer ID" value={customerForm.cust_id} disabled />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Customer Name" value={customerForm.cust_name} onChange={(e) => setCustomerForm({ ...customerForm, cust_name: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Address" value={customerForm.cust_address} onChange={(e) => setCustomerForm({ ...customerForm, cust_address: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="PAN" value={customerForm.cust_pan} onChange={(e) => setCustomerForm({ ...customerForm, cust_pan: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField fullWidth label="GST" value={customerForm.cust_gst} onChange={(e) => setCustomerForm({ ...customerForm, cust_gst: e.target.value })} />
              </Grid>
            </Grid>
          ) : (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField fullWidth label="Item Code" value={itemForm.item_code} disabled />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Item Name" value={itemForm.item_name} onChange={(e) => setItemForm({ ...itemForm, item_name: e.target.value })} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth type="number" label="Selling Price" value={itemForm.selling_price} onChange={(e) => setItemForm({ ...itemForm, selling_price: e.target.value })} />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={currentItem === 'customer' ? handleSaveCustomer : handleSaveItem} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default MasterData;
