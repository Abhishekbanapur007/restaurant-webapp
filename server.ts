import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  connectDB, 
  getTables, 
  updateTableStatus, 
  createCustomer, 
  getCustomers, 
  createBooking, 
  getBookings, 
  getOrders, 
  updateBookingStatus, 
  deleteBooking,
  resetDatabase
} from './database/db';
import { sendBookingEmail } from './emails/mailer';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Connect to Database (real MongoDB or local JSON fallback)
  await connectDB();

  // ==================== BACKEND REST APIs ====================

  /**
   * Health Check
   */
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  /**
   * GET /api/tables - Fetch all 10 visual tables details
   */
  app.get('/api/tables', async (req, res) => {
    try {
      const tables = await getTables();
      res.json(tables);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve tables', message: err.message });
    }
  });

  /**
   * POST /api/customers - Register a new customer
   */
  app.post('/api/customers', async (req, res) => {
    try {
      const { name, phone, email } = req.body;
      if (!name || !phone || !email) {
        return res.status(400).json({ error: 'Name, phone, and email are required parameters.' });
      }
      const customer = await createCustomer({ name, phone, email });
      res.status(201).json(customer);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to register customer', message: err.message });
    }
  });

  /**
   * GET /api/customers - List registered customers
   */
  app.get('/api/customers', async (req, res) => {
    try {
      const customers = await getCustomers();
      res.json(customers);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve customers', message: err.message });
    }
  });

  /**
   * POST /api/bookings - Book a table & record complementary food item orders
   */
  app.post('/api/bookings', async (req, res) => {
    try {
      const { 
        customerName, 
        customerEmail, 
        customerPhone, 
        tableNumber, 
        seatsCount, 
        bookingDate, 
        bookingTime, 
        foodOrdered, 
        totalBill 
      } = req.body;

      if (!customerName || !customerEmail || !customerPhone || !tableNumber || !bookingDate || !bookingTime) {
        return res.status(400).json({ error: 'Missing mandatory booking parameters.' });
      }

      // 1. Write the booking/order record to database (also updates Table to 'Reserved')
      const booking = await createBooking({
        customerName,
        customerEmail,
        customerPhone,
        tableNumber: Number(tableNumber),
        seatsCount: Number(seatsCount),
        bookingDate,
        bookingTime,
        foodOrdered: foodOrdered || [],
        totalBill: Number(totalBill || 0),
        status: 'Confirmed',
        trackingStatus: 'Preparing'
      });

      // 2. Transmit confirmation email (triggers actual SMTP or simulated logging beautifully)
      const mailStatus = await sendBookingEmail(booking);

      res.status(211).json({
        message: 'Luxury table booked and confirmed successfully!',
        booking,
        emailStatus: mailStatus
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to issue booking', message: err.message });
    }
  });

  /**
   * GET /api/bookings - Retrieve all formal reservation bookings
   */
  app.get('/api/bookings', async (req, res) => {
    try {
      const bookings = await getBookings();
      res.json(bookings);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve bookings list', message: err.message });
    }
  });

  /**
   * GET /api/orders - Fetch detailed itemized orders in hotel database
   */
  app.get('/api/orders', async (req, res) => {
    try {
      const orders = await getOrders();
      res.json(orders);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve orders list', message: err.message });
    }
  });

  /**
   * PUT /api/bookings/:id - Alter booking state (status & trackingStatus)
   */
  app.put('/api/bookings/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { status, trackingStatus } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: 'Missing parameter "status"' });
      }

      const updated = await updateBookingStatus(id, status, trackingStatus);
      if (updated) {
        res.json({ message: 'Booking status revised successfully!' });
      } else {
        res.status(404).json({ error: 'Booking item not found or modification failed.' });
      }
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to edit booking info', message: err.message });
    }
  });

  /**
   * DELETE /api/bookings/:id - Eliminate booking and unlock respective table back to 'Available'
   */
  app.delete('/api/bookings/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await deleteBooking(id);
      if (deleted) {
        res.json({ message: 'Reservation cancelled successfully and table unlocked.' });
      } else {
        res.status(404).json({ error: 'Booking element not found' });
      }
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to drop booking reservation', message: err.message });
    }
  });

  /**
   * POST /api/tables/reset - Force unlock table status immediately (Admin utility)
   */
  app.post('/api/tables/:tableNumber/status', async (req, res) => {
    try {
      const tableNum = Number(req.params.tableNumber);
      const { status } = req.body;
      if (!status || (status !== 'Available' && status !== 'Reserved')) {
        return res.status(400).json({ error: 'Invalid tables status input' });
      }
      await updateTableStatus(tableNum, status);
      res.json({ message: `Table #${tableNum} status changed to ${status} successfully.` });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to update table status', message: err.message });
    }
  });

  /**
   * POST /api/reset-database - Clear all bookings, orders, customers, and reset tables (Admin utility)
   */
  app.post('/api/reset-database', async (req, res) => {
    try {
      await resetDatabase();
      res.json({ message: 'Database reset successfully!' });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to reset database', message: err.message });
    }
  });


  // ==================== FRONTEND RENDERING MIDDLEWARE ====================

  if (process.env.NODE_ENV !== 'production') {
    // Vite Dev Server Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets compiled inside /dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to host 0.0.0.0 and port 3000 as mandated by container specifications
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`👑 HOTEL VRINDAVAN Backend running at http://localhost:${PORT}`);
    console.log(`🚀 Node Environment Mode: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch((err) => {
  console.error('💥 Crash starting Express + Vite server:', err);
});
