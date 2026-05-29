import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Table } from '../types';
import { Calendar, Clock, Sofa, BadgeCheck, Utensils, Loader2 } from 'lucide-react';

interface TableGridProps {
  onSelect: (bookingDetails: {
    tableNumber: number;
    seatsCount: number;
    date: string;
    time: string;
  }) => void;
  selectedTableNumber?: number;
}

export default function TableGrid({ onSelect, selectedTableNumber }: TableGridProps) {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States of Date & Time picker
  const [selectedDate, setSelectedDate] = useState(() => {
    // Default to tomorrow
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    return tom.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState('19:00'); // Default to prime time 7:00 PM
  const [activeTable, setActiveTable] = useState<Table | null>(null);

  const TIME_SLOTS = [
    { label: '12:00 PM Lunch', value: '12:00' },
    { label: '02:00 PM Matinee', value: '14:00' },
    { label: '05:30 PM Early Bird', value: '17:30' },
    { label: '07:00 PM Prime', value: '19:00' },
    { label: '08:30 PM Royal', value: '20:30' },
    { label: '10:00 PM Late Night', value: '22:00' },
  ];

  // Fetch tables from backend API
  const fetchTables = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/tables');
      if (response.ok) {
        const data = await response.json();
        setTables(data);
        // Pre-select first available table if exists
        const available = data.find((t: Table) => t.status === 'Available');
        if (available && !selectedTableNumber) {
          setActiveTable(available);
        } else if (selectedTableNumber) {
          const matched = data.find((t: Table) => t.tableNumber === selectedTableNumber);
          if (matched) setActiveTable(matched);
        }
      }
    } catch (err) {
      console.error('Failed to query tables', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleSelectTable = (table: Table) => {
    if (table.status === 'Reserved') return;
    setActiveTable(table);
  };

  const handleProceed = () => {
    if (!activeTable) return;
    onSelect({
      tableNumber: activeTable.tableNumber,
      seatsCount: activeTable.seats,
      date: selectedDate,
      time: selectedTime,
    });
  };

  // Get minimum date limits (today or tomorrow)
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-10">
      {/* Step Info Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-amber-900/20 pb-6 gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-orange-500">Step 2 & 3 — Date, Time & Lounge Suite</span>
          <h2 className="text-2xl md:text-3xl font-sans font-light text-neutral-100 mt-1">
            Choose Your <span className="text-amber-500 font-medium">Bespoke Table</span>
          </h2>
        </div>

        {/* Schedule Inputs Picker Card */}
        <div className="flex flex-wrap items-center gap-4 bg-neutral-900/60 border border-neutral-800 p-3 rounded-2xl">
          {/* Date Picker */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" />
            <input
              type="date"
              value={selectedDate}
              min={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent border-none text-xs text-neutral-300 focus:outline-none font-mono py-1 cursor-pointer"
            />
          </div>
          
          <div className="hidden sm:block h-6 w-[1px] bg-neutral-800" />

          {/* Time Picker */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <select
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="bg-transparent border-none text-xs text-neutral-300 focus:outline-none font-mono py-1 cursor-pointer"
            >
              {TIME_SLOTS.map((t) => (
                <option key={t.value} value={t.value} className="bg-neutral-950 text-neutral-300">
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
          <p className="text-sm font-mono text-neutral-500">Retrieving imperial live layouts...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tables Matrix List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-neutral-400">
                Live Royal Dining Room Layout (10 Tables)
              </span>
              <div className="flex gap-4 text-xs font-mono">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-600/20 border border-amber-500/50" /> Available</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-neutral-900 border border-neutral-800" /> Reserved</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
              {tables.map((t) => {
                const isSelected = activeTable?.tableNumber === t.tableNumber;
                return (
                  <motion.div
                    key={t.tableNumber}
                    whileHover={{ scale: t.status === 'Available' ? 1.04 : 1 }}
                    whileTap={{ scale: t.status === 'Available' ? 0.98 : 1 }}
                    onClick={() => handleSelectTable(t)}
                    className={`relative cursor-pointer p-5 rounded-2xl border transition-all duration-300 min-h-[140px] flex flex-col justify-between ${
                      t.status === 'Reserved'
                        ? 'bg-neutral-950/40 border-neutral-900 opacity-40 cursor-not-allowed'
                        : isSelected
                        ? 'bg-gradient-to-b from-amber-650/45 to-orange-650/30 border-amber-400 shadow-[0_0_20px_rgba(223,168,87,0.25)]'
                        : 'bg-neutral-900/30 border-amber-950/40 hover:border-amber-500/30'
                    }`}
                  >
                    {/* Seat indicator */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-neutral-500">#{String(t.tableNumber).padStart(2, '0')}</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${t.status === 'Available' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    </div>

                    {/* Table visually */}
                    <div className="my-3 flex flex-col items-center">
                      <div className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected ? 'bg-amber-500 text-neutral-950 border-amber-300' : 'bg-neutral-900 border-neutral-800 text-amber-500'
                      }`}>
                        <Utensils className="w-5 h-5 animate-pulse" />
                      </div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400 mt-2">
                        {t.tableNumber === 10 ? 'VIP TABLE' : 'STANDARD'}
                      </span>
                    </div>

                    {/* Seats count */}
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-neutral-400 flex items-center gap-1">
                        <Sofa className="w-3.5 h-3.5" /> {t.seats}
                      </span>
                      <span className={`text-[10px] ${t.status === 'Available' ? 'text-amber-500' : 'text-neutral-600'}`}>
                        {t.status === 'Available' ? (isSelected ? 'Select' : 'Open') : 'Booked'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Active Selection Details Card */}
          <div className="space-y-6">
            <div className="bg-neutral-950/80 border border-amber-900/30 rounded-3xl p-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-orange-600/5 blur-[50px] pointer-events-none" />
              <h3 className="text-lg text-neutral-200 font-sans tracking-tight mb-4 flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-amber-500" />
                Selected Itinerary
              </h3>

              {activeTable ? (
                <div className="space-y-5 font-mono text-xs">
                  {/* Table details */}
                  <div className="flex justify-between items-center bg-neutral-900/50 p-3 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 uppercase tracking-wider">Dining Option:</span>
                    <span className="text-amber-500 text-sm font-semibold">Table #{activeTable.tableNumber} {activeTable.tableNumber === 10 && '👑'}</span>
                  </div>

                  {/* Seat capacity */}
                  <div className="flex justify-between items-center bg-neutral-900/50 p-3 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 uppercase tracking-wider">Cozy Level:</span>
                    <span className="text-neutral-200">{activeTable.seats} Seats Cap</span>
                  </div>

                  {/* Schedule details */}
                  <div className="flex justify-between items-center bg-neutral-900/50 p-3 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 uppercase tracking-wider">Selected Date:</span>
                    <span className="text-neutral-200">{selectedDate}</span>
                  </div>

                  {/* Arrival timing */}
                  <div className="flex justify-between items-center bg-neutral-900/50 p-3 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 uppercase tracking-wider">Arrival Time:</span>
                    <span className="text-neutral-200">
                      {TIME_SLOTS.find((s) => s.value === selectedTime)?.label || selectedTime}
                    </span>
                  </div>

                  {/* Description promo */}
                  <div className="p-3 bg-amber-950/10 border border-amber-900/20 text-neutral-400 font-sans tracking-tight leading-relaxed rounded-xl text-[11px]">
                    {activeTable.tableNumber === 10 ? (
                      <p>👑 You have selected our Grand Royal Imperial suite. Comprises velvet-trim seating, acoustic insulation, private live violin performance options, and curated dessert platters.</p>
                    ) : (
                      <p>✨ Indulge in cozy warmth within our classic lounge sections, flanked by warm lighting, floating glass structures, and custom botanical flora arrangements.</p>
                    )}
                  </div>

                  {/* Proceed Button */}
                  <button
                    onClick={handleProceed}
                    className="w-full py-4 rounded-xl text-neutral-950 text-xs font-bold tracking-wider uppercase bg-gradient-to-r from-amber-400 to-orange-500 hover:from-orange-500 hover:to-amber-500 transition-all duration-300 shadow-[0_4px_15px_rgba(223,168,87,0.25)] hover:shadow-[0_4px_25px_rgba(226,88,34,0.4)] flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    Procure Reservation & Choose Feast
                  </button>
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-xs font-mono text-neutral-500">Select a table from layout matrix to schedule your reservation</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
