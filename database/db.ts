import fs from 'fs';
import path from 'path';
import { MongoClient, Db } from 'mongodb';
import { Table, Customer, Booking } from '../src/types';

const DB_NAME = 'database_of_hotel';
const LOCAL_DB_DIR = path.join(process.cwd(), 'database', 'data_store');

// Ensure local directory exists for JSON DB fallback
if (!fs.existsSync(LOCAL_DB_DIR)) {
  fs.mkdirSync(LOCAL_DB_DIR, { recursive: true });
}

const LOCAL_FILES = {
  tables: path.join(LOCAL_DB_DIR, 'tables.json'),
  customers: path.join(LOCAL_DB_DIR, 'customers.json'),
  bookings: path.join(LOCAL_DB_DIR, 'bookings.json'),
  orders: path.join(LOCAL_DB_DIR, 'orders.json'),
};

// Default high-luxury tables setup (10 tables as specified)
const DEFAULT_TABLES: Table[] = [
  { tableNumber: 1, seats: 2, status: 'Available' },
  { tableNumber: 2, seats: 2, status: 'Available' },
  { tableNumber: 3, seats: 4, status: 'Available' },
  { tableNumber: 4, seats: 4, status: 'Available' },
  { tableNumber: 5, seats: 4, status: 'Available' },
  { tableNumber: 6, seats: 6, status: 'Available' },
  { tableNumber: 7, seats: 6, status: 'Available' },
  { tableNumber: 8, seats: 8, status: 'Available' },
  { tableNumber: 9, seats: 8, status: 'Available' },
  { tableNumber: 10, seats: 12, status: 'Available' }, // Grand Imperial VIP Table
];

// In-memory or JSON Helper routines
function readLocalJson<T>(filePath: string, defaultData: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), 'utf8');
      return defaultData;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Error reading ${filePath}, defaulting.`, err);
    return defaultData;
  }
}

function writeLocalJson<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing to ${filePath}`, err);
  }
}

// Client State container for MongoDB
let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let useFallback = true;

// Connect to MongoDB Atlas (if URI provided in environment)
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('🤖 MONGODB_URI environment variable is missing. Initializing HOTEL VRINDAVAN in HIGH-PERFORMANCE local glassmorphism storage mode.');
    initLocalDB();
    useFallback = true;
    return;
  }

  try {
    console.log('⚡ Attempting connection to MongoDB Atlas at URI:', uri.substring(0, 20) + '...');
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    mongoDb = mongoClient.db(DB_NAME);
    useFallback = false;
    console.log(`✅ MongoDB Connected successfully to database: "${DB_NAME}"`);

    // Ensure Default Tables are seeded in MongoDB
    const collections = await mongoDb.listCollections().toArray();
    const tablesExists = collections.some((c) => c.name === 'tables');
    if (!tablesExists) {
      const tablesColl = mongoDb.collection('tables');
      await tablesColl.insertMany(DEFAULT_TABLES as any);
      console.log('🌱 Seeded 10 premier dining tables inside MongoDB collection "tables"');
    } else {
      const count = await mongoDb.collection('tables').countDocuments();
      if (count === 0) {
        await mongoDb.collection('tables').insertMany(DEFAULT_TABLES as any);
        console.log('🌱 Seeded 10 premier dining tables (empty collection check) in "tables"');
      }
    }
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB. Switching to local JSON storage fallback to retain flawless system status. Error info:', error);
    initLocalDB();
    useFallback = true;
  }
}

// Ensure local tables file exists & is seeded
function initLocalDB() {
  const existingTables = readLocalJson<Table[]>(LOCAL_FILES.tables, []);
  if (!existingTables || existingTables.length === 0) {
    writeLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
    console.log('🌱 Seeded 10 premier dining tables inside local JSON database');
  }
}

// =================== DB OPERATIONS FOR REST API ===================

// -- TABLES --
export async function getTables(): Promise<Table[]> {
  if (!useFallback && mongoDb) {
    const list = await mongoDb.collection('tables').find({}).toArray();
    return list.map((item) => ({
      _id: item._id.toString(),
      tableNumber: item.tableNumber,
      seats: item.seats,
      status: item.status as any,
    }));
  } else {
    return readLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
  }
}

export async function updateTableStatus(tableNumber: number, status: 'Available' | 'Reserved'): Promise<boolean> {
  if (!useFallback && mongoDb) {
    const res = await mongoDb.collection('tables').updateOne(
      { tableNumber: Number(tableNumber) },
      { $set: { status } }
    );
    return res.modifiedCount > 0;
  } else {
    const tables = readLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
    const updated = tables.map((t) => {
      if (t.tableNumber === tableNumber) {
        return { ...t, status };
      }
      return t;
    });
    writeLocalJson(LOCAL_FILES.tables, updated);
    return true;
  }
}

// -- CUSTOMERS --
export async function createCustomer(customer: Customer): Promise<Customer> {
  const newCust = {
    ...customer,
    createdAt: new Date().toISOString(),
  };

  if (!useFallback && mongoDb) {
    const res = await mongoDb.collection('customers').insertOne(newCust as any);
    return { ...newCust, _id: res.insertedId.toString() };
  } else {
    const customers = readLocalJson<Customer[]>(LOCAL_FILES.customers, []);
    newCust._id = 'cust_' + Math.random().toString(36).substr(2, 9);
    customers.push(newCust);
    writeLocalJson(LOCAL_FILES.customers, customers);
    return newCust;
  }
}

export async function getCustomers(): Promise<Customer[]> {
  if (!useFallback && mongoDb) {
    const list = await mongoDb.collection('customers').find({}).toArray();
    return list.map((it) => ({ ...it, _id: it._id.toString() } as any));
  } else {
    return readLocalJson<Customer[]>(LOCAL_FILES.customers, []);
  }
}

// -- BOOKINGS --
export async function createBooking(booking: Booking): Promise<Booking> {
  // Deduplicate: check if a booking with identical parameters already exists
  if (!useFallback && mongoDb) {
    const existingObj = await mongoDb.collection('bookings').findOne({
      customerEmail: booking.customerEmail,
      tableNumber: Number(booking.tableNumber),
      bookingDate: booking.bookingDate,
      bookingTime: booking.bookingTime,
    });
    if (existingObj) {
      return {
        ...existingObj,
        _id: existingObj._id.toString()
      } as any;
    }
  } else {
    const bookings = readLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
    const existingObj = bookings.find((b) =>
      b.customerEmail === booking.customerEmail &&
      b.tableNumber === Number(booking.tableNumber) &&
      b.bookingDate === booking.bookingDate &&
      b.bookingTime === booking.bookingTime
    );
    if (existingObj) {
      return existingObj;
    }
  }

  const newBooking = {
    ...booking,
    status: 'Confirmed' as const,
    trackingStatus: 'Preparing' as const,
    createdAt: new Date().toISOString(),
  };

  // 1. Create booking in database
  if (!useFallback && mongoDb) {
    const res = await mongoDb.collection('bookings').insertOne(newBooking as any);
    newBooking._id = res.insertedId.toString();

    // 2. Insert order directly in 'orders' collection too (requested: "orders collection")
    if (newBooking.foodOrdered && newBooking.foodOrdered.length > 0) {
      await mongoDb.collection('orders').insertOne({
        bookingId: newBooking._id,
        customerName: newBooking.customerName,
        customerEmail: newBooking.customerEmail,
        tableNumber: newBooking.tableNumber,
        items: newBooking.foodOrdered,
        totalBill: newBooking.totalBill,
        createdAt: newBooking.createdAt,
      });
    }

    // 3. Automatically reserve the booked table in MongoDB!
    await mongoDb.collection('tables').updateOne(
      { tableNumber: Number(newBooking.tableNumber) },
      { $set: { status: 'Reserved' } }
    );
  } else {
    // Falls back to local json
    const bookings = readLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
    newBooking._id = 'book_' + Math.random().toString(36).substr(2, 9);
    bookings.push(newBooking);
    writeLocalJson(LOCAL_FILES.bookings, bookings);

    // Write to orders json
    if (newBooking.foodOrdered && newBooking.foodOrdered.length > 0) {
      const orders = readLocalJson<any[]>(LOCAL_FILES.orders, []);
      orders.push({
        _id: 'ord_' + Math.random().toString(36).substr(2, 9),
        bookingId: newBooking._id,
        customerName: newBooking.customerName,
        customerEmail: newBooking.customerEmail,
        tableNumber: newBooking.tableNumber,
        items: newBooking.foodOrdered,
        totalBill: newBooking.totalBill,
        createdAt: newBooking.createdAt,
      });
      writeLocalJson(LOCAL_FILES.orders, orders);
    }

    // Automatically reserve the booked table locally
    const tables = readLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
    const updatedTables = tables.map((t) => {
      if (t.tableNumber === newBooking.tableNumber) {
        return { ...t, status: 'Reserved' as const };
      }
      return t;
    });
    writeLocalJson(LOCAL_FILES.tables, updatedTables);
  }

  return newBooking;
}

export async function getBookings(): Promise<Booking[]> {
  if (!useFallback && mongoDb) {
    const list = await mongoDb.collection('bookings').find({}).toArray();
    return list.map((it) => ({ ...it, _id: it._id.toString() } as any));
  } else {
    return readLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
  }
}

export async function getOrders(): Promise<any[]> {
  if (!useFallback && mongoDb) {
    const list = await mongoDb.collection('orders').find({}).toArray();
    return list.map((it) => ({ ...it, _id: it._id.toString() } as any));
  } else {
    return readLocalJson<any[]>(LOCAL_FILES.orders, []);
  }
}

export async function updateBookingStatus(
  bookingId: string, 
  status: 'Confirmed' | 'Completed' | 'Cancelled',
  trackingStatus?: 'Preparing' | 'Ready' | 'Served'
): Promise<boolean> {
  if (!useFallback && mongoDb) {
    const { ObjectId } = require('mongodb');
    const updatePayload: any = { status };
    if (trackingStatus) {
      updatePayload.trackingStatus = trackingStatus;
    }
    
    // Look up tableNumber before updating
    const booking = await mongoDb.collection('bookings').findOne({ _id: new ObjectId(bookingId) });
    const tableNum = booking ? booking.tableNumber : null;
    
    const res = await mongoDb.collection('bookings').updateOne(
      { _id: new ObjectId(bookingId) },
      { $set: updatePayload }
    );
    
    if (res.modifiedCount > 0 && tableNum !== null) {
      const isAvailable = (status === 'Completed' || status === 'Cancelled');
      await mongoDb.collection('tables').updateOne(
        { tableNumber: Number(tableNum) },
        { $set: { status: isAvailable ? 'Available' : 'Reserved' } }
      );
    }
    return res.modifiedCount > 0;
  } else {
    const bookings = readLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
    let tableNum: number | null = null;
    const updated = bookings.map((b) => {
      if (b._id === bookingId) {
        tableNum = b.tableNumber;
        const item = { ...b, status };
        if (trackingStatus) {
          item.trackingStatus = trackingStatus;
        }
        return item;
      }
      return b;
    });
    writeLocalJson(LOCAL_FILES.bookings, updated);

    if (tableNum !== null) {
      const isAvailable = (status === 'Completed' || status === 'Cancelled');
      const tables = readLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
      const updatedTables = tables.map((t) => {
        if (t.tableNumber === tableNum) {
          return { ...t, status: isAvailable ? 'Available' : 'Reserved' };
        }
        return t;
      });
      writeLocalJson(LOCAL_FILES.tables, updatedTables);
    }
    return true;
  }
}

export async function deleteBooking(bookingId: string): Promise<boolean> {
  // 1. We should know what table number this booking had so we can release the table status back to 'Available'!
  let tableNumberToRelease: number | null = null;
  
  if (!useFallback && mongoDb) {
    const { ObjectId } = require('mongodb');
    const b = await mongoDb.collection('bookings').findOne({ _id: new ObjectId(bookingId) });
    if (b) {
      tableNumberToRelease = b.tableNumber;
    }
    
    const res = await mongoDb.collection('bookings').deleteOne({ _id: new ObjectId(bookingId) });
    if (new RegExp(bookingId).test(bookingId)) {
      await mongoDb.collection('orders').deleteMany({ bookingId: bookingId });
    }

    if (tableNumberToRelease !== null) {
      await mongoDb.collection('tables').updateOne(
        { tableNumber: Number(tableNumberToRelease) },
        { $set: { status: 'Available' } }
      );
    }
    return res.deletedCount > 0;
  } else {
    const bookings = readLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
    const b = bookings.find((bk) => bk._id === bookingId);
    if (b) {
      tableNumberToRelease = b.tableNumber;
    }

    const filtered = bookings.filter((bk) => bk._id !== bookingId);
    writeLocalJson(LOCAL_FILES.bookings, filtered);

    // Also remove respective order
    const orders = readLocalJson<any[]>(LOCAL_FILES.orders, []);
    const filteredOrders = orders.filter((o) => o.bookingId !== bookingId);
    writeLocalJson(LOCAL_FILES.orders, filteredOrders);

    // Release table
    if (tableNumberToRelease !== null) {
      const tables = readLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
      const updatedTables = tables.map((t) => {
        if (t.tableNumber === tableNumberToRelease) {
          return { ...t, status: 'Available' as const };
        }
        return t;
      });
      writeLocalJson(LOCAL_FILES.tables, updatedTables);
    }
    return true;
  }
}

export async function resetDatabase(): Promise<boolean> {
  if (!useFallback && mongoDb) {
    await mongoDb.collection('bookings').deleteMany({});
    await mongoDb.collection('orders').deleteMany({});
    await mongoDb.collection('customers').deleteMany({});
    await mongoDb.collection('tables').updateMany({}, { $set: { status: 'Available' } });
    return true;
  } else {
    writeLocalJson<Booking[]>(LOCAL_FILES.bookings, []);
    writeLocalJson<any[]>(LOCAL_FILES.orders, []);
    writeLocalJson<Customer[]>(LOCAL_FILES.customers, []);
    writeLocalJson<Table[]>(LOCAL_FILES.tables, DEFAULT_TABLES);
    return true;
  }
}

