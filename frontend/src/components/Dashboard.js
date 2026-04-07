import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid,
  Tabs,
  Tab,
  Box
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    loadRecentInvoices();
  }, []);

  const loadRecentInvoices = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices`);
      setRecentInvoices(response.data);
    } catch (error) {
      console.error('Error loading invoices:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchId) return;
    try {
      const response = await axios.get(`${API_URL}/invoices/search/${searchId}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching invoice:', error);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Invoice Search
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
              <TextField
                fullWidth
                label="Enter Invoice ID"
                variant="outlined"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
              <Button
                variant="contained"
                onClick={handleSearch}
                startIcon={<SearchIcon />}
              >
                Search
              </Button>
            </Box>
            {searchResults.length > 0 && (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Invoice ID</TableCell>
                      <TableCell>Customer Name</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Total Amount</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {searchResults.map((invoice) => (
                      <TableRow key={invoice.invoice_id}>
                        <TableCell>{invoice.invoice_id}</TableCell>
                        <TableCell>{invoice.cust_name}</TableCell>
                        <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                        <TableCell>₹{invoice.total_amount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              Recent Invoices
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Invoice ID</TableCell>
                    <TableCell>Customer Name</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Subtotal</TableCell>
                    <TableCell>GST</TableCell>
                    <TableCell>Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentInvoices.map((invoice) => (
                    <TableRow key={invoice.invoice_id}>
                      <TableCell>{invoice.invoice_id}</TableCell>
                      <TableCell>{invoice.cust_name}</TableCell>
                      <TableCell>{new Date(invoice.invoice_date).toLocaleDateString()}</TableCell>
                      <TableCell>₹{invoice.subtotal}</TableCell>
                      <TableCell>₹{invoice.gst_amount}</TableCell>
                      <TableCell>₹{invoice.total_amount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

export default Dashboard;
