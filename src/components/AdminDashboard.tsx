import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Booking, Table, Customer } from '../types';
import { 
  Users, 
  Trash2, 
  RefreshCcw, 
  CalendarDays, 
  IndianRupee, 
  CheckCircle, 
  Clock, 
  XCircle, 
  ExternalLink, 
  Loader2,
  Lock,
  ChevronDown,
  Unlock,
  AlertTriangle,
  UserCheck,
  FileSpreadsheet,
  Download
} from 'lucide-react';

interface AdminDashboardProps {
  onBackToBooking: () => void;
}

export default function AdminDashboard({ onBackToBooking }: AdminDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'bookings' | 'customers' | 'tables'>('bookings');
  
  // Filtering & searching
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleResetDatabase = async () => {
    setResetting(true);
    setResetError('');
    try {
      const response = await fetch('/api/reset-database', { method: 'POST' });
      if (response.ok) {
        await loadSystemData();
        setShowResetConfirm(false);
      } else {
        setResetError('Failed to reset the system database.');
      }
    } catch (err) {
      console.error(err);
      setResetError('Network error resetting the database.');
    } finally {
      setResetting(false);
    }
  };

  // Load system data from MongoDB
  const loadSystemData = async () => {
    setLoading(true);
    try {
      const bookingsRes = await fetch('/api/bookings');
      const tablesRes = await fetch('/api/tables');
      const customersRes = await fetch('/api/customers');

      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (tablesRes.ok) setTables(await tablesRes.json());
      if (customersRes.ok) setCustomers(await customersRes.json());
    } catch (err) {
      console.error('Failed to reload admin system logs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSystemData();
  }, []);

  // Modify booking status (Confirmed, Completed, Cancelled)
  const handleUpdateStatus = async (id: string, newStatus: 'Confirmed' | 'Completed' | 'Cancelled') => {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Optimistic state updates
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, status: newStatus } : b))
        );
        // Reload layout changes (e.g., if booked table changes status)
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Modify individual tracking status
  const handleUpdateTracking = async (id: string, trackingStatus: 'Preparing' | 'Ready' | 'Served') => {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Confirmed', trackingStatus }),
      });

      if (response.ok) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, trackingStatus } : b))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete booking (restores table)
  const handleDeleteBooking = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you wish to delete this royal reservation booking? This will immediately restore table status to Available.')) {
      return;
    }

    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setBookings((prev) => prev.filter((b) => b._id !== id));
        loadSystemData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle table status manually
  const handleToggleTable = async (tableNum: number, currentStatus: 'Available' | 'Reserved') => {
    const nextStatus = currentStatus === 'Available' ? 'Reserved' : 'Available';
    try {
      const response = await fetch(`/api/tables/${tableNum}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        setTables((prev) =>
          prev.map((t) => (t.tableNumber === tableNum ? { ...t, status: nextStatus } : t))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Compute live admin statistics summary boxes
  const calculateStats = () => {
    const totalBookingsCount = bookings.length;
    const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed').length;
    const grossRevenue = bookings.reduce((acc, curr) => {
      if (curr.status !== 'Cancelled') {
        return acc + (curr.totalBill || 0);
      }
      return acc;
    }, 0);
    const totalGrooms = bookings.reduce((acc, curr) => curr.status === 'Confirmed' ? acc + (curr.seatsCount || 0) : acc, 0);

    return { totalBookingsCount, confirmedBookings, grossRevenue, totalGrooms };
  };

  const stats = calculateStats();

  // Excel (.csv) conversion and download generator
  const exportToExcel = (type: 'bookings' | 'customers' | 'tables') => {
    let csvContent = '\uFEFF'; // Excel UTF-8 Byte Order Mark (BOM)
    let fileName = '';

    const escapeCsvValue = (val: any) => {
      if (val === null || val === undefined) return '';
      let str = String(val);
      str = str.replace(/"/g, '""'); // Double double-gilding quotes
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str}"`;
      }
      return str;
    };

    if (type === 'bookings') {
      const headers = [
        'Booking ID',
        'Customer Name',
        'Customer Email',
        'Customer Phone',
        'Table Number',
        'Seats Count',
        'Booking Date',
        'Booking Time',
        'Supplemental Food Packages',
        'Total Bill Amount (₹)',
        'Reserving Status',
        'Kitchen Cook Prep Status',
        'Reservation Created At'
      ];
      csvContent += headers.map(escapeCsvValue).join(',') + '\n';

      bookings.forEach((b) => {
        const foodStr = b.foodOrdered && b.foodOrdered.length > 0
          ? b.foodOrdered.map((item) => `${item.name} (x${item.quantity})`).join('; ')
          : 'None';
        const row = [
          b._id || '',
          b.customerName,
          b.customerEmail,
          b.customerPhone,
          String(b.tableNumber),
          String(b.seatsCount),
          b.bookingDate,
          b.bookingTime,
          foodStr,
          String(b.totalBill || 0),
          b.status,
          b.trackingStatus || 'Preparing',
          b.createdAt ? new Date(b.createdAt).toLocaleString() : ''
        ];
        csvContent += row.map(escapeCsvValue).join(',') + '\n';
      });

      fileName = `HotelVrindavan_Bookings_Database_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'customers') {
      const headers = ['Customer DB ID', 'Customer Full Name', 'Contact Phone', 'E-Mail Address', 'Registry Date'];
      csvContent += headers.map(escapeCsvValue).join(',') + '\n';

      customers.forEach((c) => {
        const row = [
          c._id || '',
          c.name,
          c.phone,
          c.email,
          c.createdAt ? new Date(c.createdAt).toLocaleString() : ''
        ];
        csvContent += row.map(escapeCsvValue).join(',') + '\n';
      });

      fileName = `HotelVrindavan_CustomerRegistry_Database_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'tables') {
      const headers = ['Table Suite Number', 'Maximum Cabin Seats', 'Current Allocation Status'];
      csvContent += headers.map(escapeCsvValue).join(',') + '\n';

      tables.forEach((t) => {
        const row = [
          String(t.tableNumber),
          String(t.seats),
          t.status
        ];
        csvContent += row.map(escapeCsvValue).join(',') + '\n';
      });

      fileName = `HotelVrindavan_TablesState_Database_${new Date().toISOString().slice(0, 10)}.csv`;
    }

    // Create stream and execute browser download anchor
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.setAttribute('download', fileName);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
    URL.revokeObjectURL(url);
  };

  // Booking details filtration
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch = b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          b.customerPhone.includes(searchQuery);
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title / stats header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-amber-900/10 pb-6 gap-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500">Aura Suite — Master Control</span>
          <h2 className="text-3xl font-sans font-light tracking-tight text-neutral-100 mt-1">
            Admin Console & <span className="text-amber-500 font-medium">Hotel Analytics</span>
          </h2>
          <p className="text-sm font-sans text-neutral-400 mt-1">
            Live database records containing reservations, kitchen woks tracker, and seating logs.
          </p>
        </div>

        {/* Console Buttons */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <button
            onClick={() => {
              setResetError('');
              setShowResetConfirm(true);
            }}
            className="px-4 py-3 bg-red-950/20 border border-red-900/40 text-red-400 hover:bg-red-950/40 hover:border-red-500 rounded-xl duration-300 transform active:scale-95 cursor-pointer flex items-center gap-2 text-xs font-mono font-medium uppercase tracking-wider"
            title="Clear all database content and reset tables status"
          >
            <Trash2 className="w-3.5 h-3.5" /> Reset App Data
          </button>
          <button
            onClick={loadSystemData}
            disabled={loading}
            className="p-3 bg-neutral-900 border border-neutral-800 hover:border-amber-900/30 text-amber-500 rounded-xl hover:bg-neutral-850 duration-300 transform active:scale-95 cursor-pointer flex items-center gap-2 text-xs font-mono"
            title="Force reload database state"
          >
            <RefreshCcw className={`w-4 h-4 ${loading && 'animate-spin'}`} /> Reload DB
          </button>
          <button
            onClick={onBackToBooking}
            className="px-5 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-neutral-950 rounded-xl text-xs font-bold tracking-wider uppercase transition duraion-300 hover:shadow-[0_4px_15px_rgba(223,168,87,0.3)] cursor-pointer"
          >
            Back to Booking Panel
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 bg-neutral-950/40 border border-neutral-900 rounded-3xl">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          <h4 className="text-sm font-mono text-neutral-400">Gleaning operational metrics...</h4>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Dashboard statistics summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Sales revenue */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
              <div className="p-3.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                <IndianRupee className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block">Gross Rev Sales</span>
                <strong className="text-2xl font-mono text-neutral-100">₹{stats.grossRevenue.toFixed(2)}</strong>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 blur-[30px] rounded-full pointer-events-none" />
            </div>

            {/* Total active booking count */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
              <div className="p-3.5 rounded-xl bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
                <CalendarDays className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block">Reservations</span>
                <strong className="text-2xl font-mono text-neutral-100">{stats.totalBookingsCount} Total</strong>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 blur-[30px] rounded-full pointer-events-none" />
            </div>

            {/* Active confirmed table booking count */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block">Confirmed Seats</span>
                <strong className="text-2xl font-mono text-neutral-100">{stats.totalGrooms} Guests</strong>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 blur-[30px] rounded-full pointer-events-none" />
            </div>

            {/* General seating density metric */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden">
              <div className="p-3.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 block">Clients Recorded</span>
                <strong className="text-2xl font-mono text-neutral-100">{customers.length} Accounts</strong>
              </div>
              <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 blur-[30px] rounded-full pointer-events-none" />
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex border-b border-neutral-900 gap-1">
            {(['bookings', 'customers', 'tables'] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 border-b-2 text-xs uppercase font-mono tracking-wider transition-colors cursor-pointer ${
                    isActive
                      ? 'border-amber-500 text-amber-500 font-semibold'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENTS */}
          <AnimatePresence mode="wait">
            {activeTab === 'bookings' && (
              <motion.div
                key="bookings-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Search & filters row */}
                <div className="flex flex-col xl:flex-row items-center gap-4 justify-between bg-neutral-900/35 p-4 rounded-xl border border-neutral-905">
                  <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto">
                    <input
                      type="text"
                      placeholder="Search client account details..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full sm:w-72 bg-neutral-950 border border-neutral-800 text-xs rounded-lg px-4 py-2.5 text-neutral-200 focus:outline-none focus:border-amber-500"
                    />

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <span className="text-[10px] font-mono uppercase text-neutral-500">Status Layer:</span>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 rounded-lg px-3 py-2.5 focus:outline-none cursor-pointer"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => exportToExcel('bookings')}
                    className="p-2.5 px-4 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-neutral-950 border border-amber-500/30 rounded-xl text-xs font-mono font-medium duration-300 flex items-center justify-center gap-2 cursor-pointer w-full xl:w-auto"
                    title="Export all reserving database lines into formatted Excel .csv layout"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Export Bookings to Excel (.csv)
                  </button>
                </div>

                {/* Grid Layout for Bookings & Food Orders */}
                <div className="space-y-4">
                  {filteredBookings.length === 0 ? (
                    <div className="text-center p-14 border border-neutral-900 rounded-2xl bg-neutral-950/20">
                      <p className="text-xs font-mono text-neutral-500">No matching bookings recorded inside hotel database</p>
                    </div>
                  ) : (
                    filteredBookings.map((b) => (
                      <div 
                        key={b._id} 
                        className={`bg-neutral-950/60 border rounded-2xl p-6 relative overflow-hidden transition-all hover:border-amber-900/30 ${
                          b.status === 'Cancelled' ? 'border-red-950/30 bg-red-950/5 opacity-70' :
                          b.status === 'Completed' ? 'border-emerald-950/35 bg-emerald-950/5' :
                          'border-neutral-900'
                        }`}
                      >
                        {/* Summary Header of booking info */}
                        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 pb-4 border-b border-neutral-900/60">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h4 className="text-sm font-sans font-medium text-neutral-200">{b.customerName}</h4>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-amber-500 border border-neutral-800">#{b._id}</span>
                              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                b.status === 'Confirmed' ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400' :
                                b.status === 'Completed' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' :
                                'bg-red-500/10 border border-red-500/30 text-red-400'
                              }`}>{b.status}</span>
                            </div>

                            <div className="flex flex-wrap text-[11px] font-mono text-neutral-400 gap-x-4 mt-1.5 leading-relaxed">
                              <span>📅 {b.bookingDate}</span>
                              <span>⏰ {b.bookingTime}</span>
                              <span className="text-amber-500">🍽️ Table #{b.tableNumber} ({b.seatsCount} Seats)</span>
                            </div>
                          </div>

                          {/* Quick statuses modify selection */}
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[10px] font-mono text-neutral-500 uppercase">Aura Actions:</span>
                            
                            {b.status === 'Confirmed' && (
                              <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-lg border border-neutral-850">
                                {/* Tracking step dropdown */}
                                <select
                                  value={b.trackingStatus || 'Preparing'}
                                  onChange={(e: any) => handleUpdateTracking(b._id!, e.target.value)}
                                  className="bg-transparent border-none text-[10px] font-mono text-neutral-300 py-0.5 focus:outline-none cursor-pointer"
                                >
                                  <option value="Preparing" className="bg-neutral-950">Preparing</option>
                                  <option value="Ready" className="bg-neutral-950">Ready</option>
                                  <option value="Served" className="bg-neutral-950">Served</option>
                                </select>
                              </div>
                            )}

                            <select
                              value={b.status}
                              onChange={(e) => handleUpdateStatus(b._id!, e.target.value as any)}
                              className="bg-neutral-900 border border-neutral-800 text-[10px] font-mono text-neutral-200 rounded px-2 py-1.5 focus:outline-none cursor-pointer"
                            >
                              <option value="Confirmed">Confirmed</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>

                            <button
                              onClick={() => handleDeleteBooking(b._id!)}
                              className="p-1 px-2.5 rounded bg-red-950/20 hover:bg-red-950 text-red-450 hover:text-red-200 hover:border-red-500 transition border border-red-900/30 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                              title="Delete booking completely and restore table status"
                            >
                              <Trash2 className="w-3 h-3" /> Dismiss
                            </button>
                          </div>
                        </div>

                        {/* Customer direct credentials & detailed orders block */}
                        <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-[11px] font-mono">
                          {/* Details */}
                          <div className="space-y-2 bg-neutral-900/20 p-4 rounded-xl border border-neutral-900">
                            <h5 className="text-[10px] uppercase text-neutral-500 tracking-wider">Client Identity</h5>
                            <p className="text-neutral-300"><span className="text-neutral-500">Email:</span> {b.customerEmail}</p>
                            <p className="text-neutral-300"><span className="text-neutral-500">Phone:</span> {b.customerPhone}</p>
                            {b.createdAt && <p className="text-[10px] text-neutral-600">Created: {new Date(b.createdAt).toLocaleString()}</p>}
                          </div>

                          {/* Itemized food table order summary */}
                          <div className="space-y-2 bg-neutral-900/20 p-4 rounded-xl border border-neutral-900">
                            <h5 className="text-[10px] uppercase text-neutral-500 tracking-wider flex justify-between">
                              <span>Estimated Food Pairing</span>
                              <span className="text-amber-500">Sum Total: ₹{b.totalBill?.toFixed(2)}</span>
                            </h5>
                            
                            {b.foodOrdered && b.foodOrdered.length > 0 ? (
                              <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                                {b.foodOrdered.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-neutral-400">
                                    <span>• {item.name} <span className="text-neutral-600">(x{item.quantity})</span></span>
                                    <span className="text-amber-500/70">₹{(item.price * item.quantity).toFixed(2)}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-neutral-600 italic">No supplemental appetizers paired with table.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'customers' && (
              <motion.div
                key="customers-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="bg-neutral-950/60 border border-neutral-900 rounded-2xl overflow-hidden p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                    <h4 className="text-sm font-sans font-semibold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-amber-500" /> Historical Customer Registry
                    </h4>
                    <button
                      onClick={() => exportToExcel('customers')}
                      className="p-2 px-3.5 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-neutral-950 border border-amber-500/30 rounded-lg text-xs font-mono duration-300 flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                      title="Download registered customer database in Excel-compatible CSV format"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Export Customers to Excel (.csv)
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-xs text-neutral-400 border-collapse">
                      <thead>
                        <tr className="border-b border-neutral-900 text-amber-500 pb-3">
                          <th className="py-3 px-4">Client Name</th>
                          <th className="py-3 px-4">Cell Phone Number</th>
                          <th className="py-3 px-4">E-Mail Address</th>
                          <th className="py-3 px-4 text-right">Registry Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="text-center py-10 text-neutral-600 italic">No customers registered in database yet.</td>
                          </tr>
                        ) : (
                          customers.map((c) => (
                            <tr key={c._id} className="border-b border-neutral-900/60 hover:bg-neutral-900/30 transition duration-300">
                              <td className="py-3 px-4 text-neutral-250 font-sans font-medium">{c.name}</td>
                              <td className="py-3 px-4 text-neutral-350">{c.phone}</td>
                              <td className="py-3 px-4 text-neutral-300">{c.email}</td>
                              <td className="py-3 px-4 text-right text-neutral-500">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'N/A'}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'tables' && (
              <motion.div
                key="tables-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-neutral-950/60 border border-neutral-900 rounded-2xl p-6">
                  <div className="flex flex-col xl:flex-row justify-between xl:items-center gap-4 mb-6">
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-200 uppercase tracking-widest">
                        Table Overrides Panel
                      </h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Toggle seating suite reservations manually without deleting official logs.</p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto justify-between xl:justify-end">
                      <button
                        onClick={() => exportToExcel('tables')}
                        className="p-2 px-3.5 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-neutral-950 border border-amber-500/30 rounded-lg text-xs font-mono duration-300 flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                        title="Download modern table suite statuses database in Excel-compatible CSV layout"
                      >
                        <FileSpreadsheet className="w-4 h-4" /> Export Tables Status to Excel (.csv)
                      </button>

                      <div className="flex gap-4 text-xs font-mono w-full sm:w-auto justify-center sm:justify-start">
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Reserved</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
                    {tables.map((t) => {
                      const isReserved = t.status === 'Reserved';
                      return (
                        <div 
                          key={t.tableNumber}
                          className={`p-4 border rounded-xl flex flex-col justify-between min-h-[120px] transition duration-300 ${
                            isReserved 
                              ? 'bg-red-950/5 border-red-900/20' 
                              : 'bg-emerald-950/5 border-emerald-900/20'
                          }`}
                        >
                          <div className="flex justify-between items-center font-mono">
                            <span className="text-xs text-neutral-500">Suite #{String(t.tableNumber).padStart(2, '0')}</span>
                            <span className={`w-2 h-2 rounded-full ${isReserved ? 'bg-red-500' : 'bg-emerald-500'}`} />
                          </div>

                          <div className="my-2.5 text-xs text-neutral-200">
                            <p className="font-sans font-medium text-amber-500/90">{t.tableNumber === 10 ? 'VIP Lounge' : 'Standard Suite'}</p>
                            <p className="text-[11px] font-mono text-neutral-500 mt-1">{t.seats} Persons Max</p>
                          </div>

                          <button
                            onClick={() => handleToggleTable(t.tableNumber, t.status)}
                            className={`w-full py-2 border rounded-lg text-[10px] font-mono tracking-wide uppercase transition duration-300 flex items-center justify-center gap-1.5 cursor-pointer ${
                              isReserved 
                                ? 'border-emerald-900/40 hover:border-emerald-500 hover:text-emerald-450 text-emerald-500 hover:bg-emerald-950/20' 
                                : 'border-red-900/40 hover:border-red-500 hover:text-red-450 text-red-500 hover:bg-red-950/20'
                            }`}
                          >
                            {isReserved ? (
                              <>
                                <Unlock className="w-3.5 h-3.5" /> Force Unlock
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5" /> Force Reserve
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      {/* Global Database Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-[100] p-4 text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#14100c] border border-red-500/30 rounded-2xl p-6 w-full max-w-sm relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] space-y-6"
            >
              {/* Glow indicators */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-[40px] rounded-full pointer-events-none" />
              
              <div className="text-center space-y-2 relative">
                <div className="w-12 h-12 rounded-full border border-red-500/30 flex items-center justify-center bg-red-500/10 text-red-500 mx-auto">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="text-lg font-sans tracking-widest text-neutral-100 uppercase font-light">
                  Reset <span className="text-red-500 font-medium font-mono">App Database</span>
                </h3>
                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">
                  Destructive Operational Control
                </p>
              </div>

              <div className="space-y-4 text-center">
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  Are you absolutely sure you want to reset the system? This action is <strong className="text-red-400">permanent</strong> and will:
                </p>
                <ul className="text-[11px] text-neutral-400 space-y-1 inline-block text-left font-mono">
                  <li>• Wipe all Customer profiles list</li>
                  <li>• Wipe all Bookings &amp; reservations</li>
                  <li>• Wipe all complementary Food Orders</li>
                  <li>• Release all Seating Tables back to "Available"</li>
                </ul>
              </div>

              {resetError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[11px] font-mono text-red-400 text-center">
                  {resetError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 border border-neutral-800 hover:bg-neutral-900 rounded-xl text-xs font-mono text-neutral-400 uppercase tracking-wider transition duration-300 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={handleResetDatabase}
                  className="flex-1 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-neutral-100 font-semibold rounded-xl text-xs font-mono uppercase tracking-wider hover:opacity-90 shadow-[0_4px_20px_rgba(239,68,68,0.2)] transition duration-305 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {resetting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Resetting...
                    </>
                  ) : (
                    'Wipe & Reset'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
