import React from 'react';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import { Link } from 'react-router-dom';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DashboardIcon from '@mui/icons-material/Dashboard';
import StorageIcon from '@mui/icons-material/Storage';

function Navbar() {
  return (
    <AppBar position="static">
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <ReceiptIcon sx={{ display: 'flex', mr: 1 }} />
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ flexGrow: 1, display: 'flex' }}
          >
            LogiEdge Billing Dashboard
          </Typography>
          <Button 
            color="inherit" 
            component={Link} 
            to="/"
            startIcon={<DashboardIcon />}
            sx={{ mx: 1 }}
          >
            Dashboard
          </Button>
          <Button 
            color="inherit" 
            component={Link} 
            to="/billing"
            startIcon={<ReceiptIcon />}
            sx={{ mx: 1 }}
          >
            Billing
          </Button>
          <Button 
            color="inherit" 
            component={Link} 
            to="/master-data"
            startIcon={<StorageIcon />}
            sx={{ mx: 1 }}
          >
            Master Data
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
