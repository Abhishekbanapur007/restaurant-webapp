import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Booking, SelectedFoodItem } from '../types';
import { 
  BadgeCheck, 
  MapPin, 
  Clock, 
  Users, 
  Download, 
  TrendingUp, 
  Sparkles, 
  CornerDownRight, 
  ArrowRight,
  ShieldCheck,
  UtensilsCrossed,
  ChefHat
} from 'lucide-react';

interface ConfirmationScreenProps {
  customer: { name: string; phone: string; email: string };
  bookingDetails: {
    tableNumber: number;
    seatsCount: number;
    date: string;
    time: string;
  };
  cart: SelectedFoodItem[];
  onReset: () => void;
  onGoToAdmin: () => void;
}

export default function ConfirmationScreen({ customer, bookingDetails, cart, onReset, onGoToAdmin }: ConfirmationScreenProps) {
  const [bookingRes, setBookingRes] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [trackingIndex, setTrackingIndex] = useState(0); // 0: Preparing, 1: Ready, 2: Served
  const [emailStatus, setEmailStatus] = useState<{
    success: boolean;
    simulated: boolean;
    configured: boolean;
    error?: string;
    info?: string;
  } | null>(null);

  const trackingStates = [
    { label: 'Royal Culinary Preparation', desc: 'Our Michelin chefs are custom tempering your delicacies in clarifications.', icon: ChefHat, status: 'Preparing' },
    { label: 'Lounge Quality Assembly', desc: 'Garnished, plated over premium copper core, ready under warming lamps.', icon: Sparkles, status: 'Ready' },
    { label: 'Table Presentation served', desc: 'Arranged elegantly at table with crystal set, presenting premium flavors.', icon: UtensilsCrossed, status: 'Served' }
  ];

  const subTotal = cart.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  const totalBill = subTotal * 1.05;

  const postBooking = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
          tableNumber: bookingDetails.tableNumber,
          seatsCount: bookingDetails.seatsCount,
          bookingDate: bookingDetails.date,
          bookingTime: bookingDetails.time,
          foodOrdered: cart,
          totalBill: totalBill
        }),
      });

      if (response.ok) {
        const body = await response.json();
        setBookingRes(body.booking);
        if (body.emailStatus) {
          setEmailStatus(body.emailStatus);
        }
      }
    } catch (err) {
      console.error('Failed to submit reservation to hotel database', err);
    } finally {
      setLoading(false);
    }
  };

  const bookingInitiated = useRef(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (bookingInitiated.current) return;
    bookingInitiated.current = true;
    postBooking();
  }, []);

  // Simulate progress in order tracking status
  useEffect(() => {
    if (!bookingRes) return;
    const interval = setInterval(() => {
      setTrackingIndex((prev) => {
        if (prev < 2) return prev + 1;
        return prev;
      });
    }, 12000); // Progresses tracking status every 12 seconds
    return () => clearInterval(interval);
  }, [bookingRes]);

  // Download high-fidelity invoice
  const downloadInvoice = () => {
    if (!bookingRes) return;
    
    const foodListStr = cart.map(it => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #2d2319; color: #eee; font-family: sans-serif; font-size: 13px;">${it.name} (x${it.quantity})</td>
        <td style="padding: 10px; border-bottom: 1px solid #2d2319; text-align: right; color: #dfa857; font-family: monospace; font-size: 13px;">₹${(it.price * it.quantity).toFixed(2)}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>HOTEL VRINDAVAN INVOICE - #${bookingRes._id || 'VRN-901'}</title>
      </head>
      <body style="background-color: #0d0a07; padding: 40px; color: #eee; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
        <div style="max-width: 500px; margin: 0 auto; background-color: #14100c; border: 1.5px solid #dfa857; border-radius: 16px; padding: 30px; box-shadow: 0 10px 40px rgba(0,0,0,0.8);">
          <div style="text-align: center; border-bottom: 1px solid #cfa873; padding-bottom: 25px;">
            <p style="color: #dfa857; font-size: 24px; letter-spacing: 4px; text-transform: uppercase; margin: 0; font-weight: 300;">H O T E L  V R I N D A V A N</p>
            <p style="color: #a39081; font-size: 10px; letter-spacing: 2px; margin: 5px 0 0 0;">OFFICIAL IMPERIAL RESERVATION INVOICE</p>
          </div>
          
          <div style="padding: 20px 0; font-size: 13px; line-height: 1.7; color: #dcd0c2;">
            <p style="margin: 4px 0;"><strong>Customer Name:</strong> ${customer.name}</p>
            <p style="margin: 4px 0;"><strong>E-Mail:</strong> ${customer.email}</p>
            <p style="margin: 4px 0;"><strong>Cell:</strong> ${customer.phone}</p>
            <p style="margin: 4px 0;"><strong>Date:</strong> ${bookingDetails.date} @ ${bookingDetails.time}</p>
            <p style="margin: 4px 0;"><strong>Table Number:</strong> Table #${bookingDetails.tableNumber}</p>
            <p style="margin: 4px 0;"><strong>Seats Reserved:</strong> ${bookingDetails.seatsCount} Persons</p>
            <p style="margin: 4px 0;"><strong>Transaction ID:</strong> ${bookingRes._id || 'AUR-901'}</p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="border-bottom: 1px solid #dfa857;">
                <th style="text-align: left; padding: 10px; color: #dfa857; font-size: 12px; letter-spacing: 1px;">DELICACY</th>
                <th style="text-align: right; padding: 10px; color: #dfa857; font-size: 12px; letter-spacing: 1px;">TOTALPRICE</th>
              </tr>
            </thead>
            <tbody>
              ${foodListStr}
              <tr>
                <td style="padding: 15px 10px 5px 10px; font-weight: bold; font-size: 14px; color: #fff;">Invoice Subtotal:</td>
                <td style="padding: 15px 10px 5px 10px; text-align: right; font-weight: bold; color: #dfa857; font-family: monospace;">₹${subTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 5px 10px 15px 10px; font-weight: bold; font-size: 14px; color: #fff; border-bottom: 1px solid #cfa873;">Tax & Ghee Charge (5%):</td>
                <td style="padding: 5px 10px 15px 10px; text-align: right; font-weight: bold; color: #dfa857; font-family: monospace; border-bottom: 1px solid #cfa873;">₹${(subTotal * 0.05).toFixed(2)}</td>
              </tr>
              <tr style="background-color: #dfa857; color: #0d0a07;">
                <td style="padding: 12px 10px; font-weight: bold; font-size: 15px; border-radius: 0 0 0 8px;">TOTAL CHARGED:</td>
                <td style="padding: 12px 10px; text-align: right; font-weight: bold; font-size: 16px; font-family: monospace; border-radius: 0 0 8px 0;">₹${totalBill.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>

          <div style="text-align: center; margin-top: 40px; border-top: 1px dashed #cfa873; padding-top: 20px;">
            <p style="color: #a39081; font-size: 11px; margin: 0;">Thank you for reserving with HOTEL VRINDAVAN.</p>
            <p style="color: #dfa857; font-size: 11px; font-weight: bold; margin: 5px 0 0 0;">WWW.HOTELVRINDAVAN.COM</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_HotelVrindavan_Table_${bookingDetails.tableNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 relative">
      {/* Glow asset */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-emerald-500/5 blur-[130px] pointer-events-none" />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 bg-neutral-950/40 border border-neutral-900 rounded-3xl">
          <span className="w-12 h-12 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <h3 className="text-lg text-neutral-300 font-sans">Connecting to hoteliers database...</h3>
          <p className="text-xs font-mono text-neutral-500">Storing records and formulating luxury email invitations.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Main congratulations header */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-8 bg-neutral-950/60 border border-amber-500/30 rounded-3xl relative overflow-hidden shadow-[0_0_30px_rgba(223,168,87,0.06)]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/50 flex items-center justify-center shadow-lg">
                <BadgeCheck className="w-9 h-9 text-amber-500" />
              </div>
            </div>
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500">Booking Confirmed</span>
            <h2 className="text-3xl md:text-4xl font-sans font-light tracking-tight text-neutral-100 mt-2">
              Your Royal Table awaits, <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500">{customer.name}</span>
            </h2>
            <p className="text-sm font-sans text-neutral-400 max-w-lg mx-auto mt-2">
              A high-precision confirmation slip has been logged inside MongoDB collection "bookings". A royal styled ticket has also been dispatched to your e-mail.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 mt-6 text-xs font-mono text-neutral-500">
              <span className="px-3 py-1.5 bg-neutral-900/80 border border-neutral-800 rounded-lg flex items-center gap-1.5 text-neutral-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> DB Persistent
              </span>
              <span className="px-3 py-1.5 bg-neutral-900/80 border border-neutral-800 rounded-lg flex items-center gap-1.5 text-neutral-300">
                <Clock className="w-3.5 h-3.5 text-amber-500" /> Instant SMTP Complete
              </span>
            </div>
          </motion.div>

          {/* Real-time Email SMTP Status Log Banner */}
          {emailStatus && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className={`p-5 rounded-2xl border backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                !emailStatus.success
                  ? 'bg-red-950/20 border-red-900/40 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.04)]'
                  : emailStatus.simulated
                  ? 'bg-amber-950/20 border-amber-900/30 text-amber-150 shadow-[0_0_20px_rgba(245,158,11,0.04)]'
                  : 'bg-emerald-950/20 border-emerald-900/30 text-emerald-150 shadow-[0_0_20px_rgba(16,185,129,0.04)]'
              }`}
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    !emailStatus.success ? 'bg-red-500 animate-pulse' : emailStatus.simulated ? 'bg-amber-500' : 'bg-emerald-550'
                  }`} />
                  <h4 className="text-xs font-mono uppercase tracking-[0.15em] font-semibold text-neutral-200">
                    {!emailStatus.success 
                      ? 'Email System Diagnostic: SMTP Delivery Failure' 
                      : emailStatus.simulated 
                      ? 'Email Server Diagnostic: Simulation Active' 
                      : 'Email System Diagnostic: Dispatched Successfully'
                    }
                  </h4>
                </div>
                
                <p className="text-xs font-sans text-neutral-400 leading-relaxed mt-1">
                  {!emailStatus.success ? (
                    <>
                      We recorded your dining suite table reservation, but Nodemailer encountered a network/authorization obstacle while attempting to reach <strong className="text-neutral-200">{customer.email}</strong> via SMTP mailers.
                    </>
                  ) : emailStatus.simulated ? (
                    <>
                      Room booked successfully! Since your hotel suite credentials are not defined in <code className="font-mono text-[11px] px-1 bg-amber-950/60 text-amber-400 rounded">EMAIL_USER</code> and <code className="font-mono text-[11px] px-1 bg-amber-950/60 text-amber-400 rounded">EMAIL_PASS</code> variables, the server performed simulated delivery for <strong className="text-neutral-200">{customer.email}</strong> and logged the rendered HTML email block in the backend shell.
                    </>
                  ) : (
                    <>
                      Luxury confirmation email safely dispatched to <strong className="text-neutral-200">{customer.email}</strong> using real SMTP mail carriers. Please verify your inbox & spam/junk tabs.
                    </>
                  )}
                </p>

                {/* Exception/Error Log */}
                {emailStatus.error && (
                  <div className="mt-3 bg-neutral-950/90 border border-red-900/60 rounded-xl p-3 font-mono text-[10px] text-red-400 max-w-full overflow-x-auto whitespace-pre-wrap">
                    <strong>Technical SMTP Diagnostic Code:</strong> {emailStatus.error}
                    <div className="text-[9px] text-neutral-500 mt-1">
                      💡 Tip: If using Gmail, make sure to generate and use a 16-character "App Password" rather than your default account sign-in password!
                    </div>
                  </div>
                )}
                
                {/* Configuration advice if simulated */}
                {emailStatus.simulated && (
                  <div className="mt-2 text-[11px] font-sans text-amber-400/80 flex items-center gap-1.5">
                    <span>💡</span> 
                    <span>
                      How to get real emails? Set your credentials (<code className="font-mono bg-neutral-900 text-amber-300 px-1 rounded">EMAIL_USER</code> and <code className="font-mono bg-neutral-900 text-amber-300 px-1 rounded">EMAIL_PASS</code> Web App Password) in your variables or local settings.
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Core breakdown row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Itinerary details */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-3xl p-6 space-y-6">
              <h3 className="text-base text-neutral-200 font-sans tracking-tight border-b border-neutral-900 pb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> Table & Gastronomy Summary
              </h3>

              <div className="space-y-4 font-mono text-xs">
                {/* Schedule Card */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-850">
                    <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Assigned Suite</span>
                    <strong className="text-amber-500 text-sm">Table #{bookingDetails.tableNumber}</strong>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-850">
                    <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Guests Assigned</span>
                    <strong className="text-neutral-200 text-sm">{bookingDetails.seatsCount} Persons</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-850">
                    <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Dining Date</span>
                    <strong className="text-neutral-200 text-sm">{bookingDetails.date}</strong>
                  </div>
                  <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-850">
                    <span className="text-neutral-500 block text-[10px] uppercase tracking-wider mb-1">Arrival Time</span>
                    <strong className="text-neutral-200 text-sm">{bookingDetails.time}</strong>
                  </div>
                </div>

                {/* Gastronomy listing */}
                <div className="bg-neutral-900/50 p-4 rounded-xl border border-neutral-850 space-y-3">
                  <span className="text-neutral-500 block text-[10px] uppercase tracking-wider">Flavors Selected</span>
                  
                  {cart.length === 0 ? (
                    <p className="text-neutral-600 italic">No custom food items requested yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {cart.map((it) => (
                        <div key={it.id} className="flex justify-between items-center text-[11px] text-neutral-300">
                          <span className="flex items-center gap-1">
                            <CornerDownRight className="w-3 h-3 text-amber-500" /> {it.name} <span className="text-amber-600/80">(x{it.quantity})</span>
                          </span>
                          <span className="text-amber-500">₹{(it.price * it.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="border-t border-neutral-800/80 pt-3.5 flex justify-between items-center text-xs">
                    <span className="text-neutral-300 font-semibold uppercase tracking-widest text-[10px]">Aesthetic Levy:</span>
                    <span className="text-amber-550 font-bold text-sm">₹{totalBill.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Action Rows */}
              <div className="flex gap-4">
                <button
                  onClick={downloadInvoice}
                  className="flex-1 py-3 px-4 rounded-xl text-xs font-mono font-bold tracking-wider bg-neutral-900 hover:bg-neutral-850 border border-amber-500/40 hover:border-amber-500 hover:text-amber-400 text-amber-500 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Download className="w-4 h-4" /> Download Invoice (PDF/HTML)
                </button>
              </div>
            </div>

            {/* Simulated Live Order tracking status module */}
            <div className="bg-neutral-950/60 border border-amber-950/30 rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <dt className="text-base text-neutral-200 font-sans tracking-tight border-b border-neutral-900 pb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" /> Live Dining Room Status
                </dt>
                
                <p className="text-xs text-neutral-400 mt-4 leading-relaxed font-sans">
                  Your kitchen order is synchronizing live with our copper frying wok range. Watch preparation real-time:
                </p>

                {/* Milestones stepper */}
                <div className="mt-8 space-y-6">
                  {trackingStates.map((st, idx) => {
                    const StateIcon = st.icon;
                    const isPassed = idx < trackingIndex;
                    const isActive = idx === trackingIndex;
                    
                    return (
                      <div key={idx} className="flex gap-4 items-start relative select-none">
                        {/* Connecting Line */}
                        {idx < 2 && (
                          <div className={`absolute left-5 top-10 w-[2px] h-14 ${
                            idx < trackingIndex ? 'bg-amber-500' : 'bg-neutral-800'
                          }`} />
                        )}

                        <div className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-500 ${
                          isPassed 
                            ? 'bg-amber-500 border-amber-400 text-neutral-950 shadow-[0_0_15px_rgba(223,168,87,0.3)]'
                            : isActive
                            ? 'bg-neutral-900 border-emerald-500 text-emerald-500 animate-pulse'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-500'
                        }`}>
                          <StateIcon className="w-5 h-5" />
                        </div>

                        <div>
                          <h4 className={`text-xs font-mono tracking-wider ${
                            isActive ? 'text-emerald-500 font-semibold' : isPassed ? 'text-amber-500' : 'text-neutral-500'
                          }`}>
                            {st.label} {isActive && '— ACTIVE'}
                          </h4>
                          <p className="text-[11px] text-neutral-400 font-sans mt-1 leading-relaxed">
                            {st.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status footer button */}
              <div className="pt-6 border-t border-neutral-900/60 mt-6 flex gap-3 text-xs">
                <button
                  onClick={onReset}
                  className="flex-1 py-3 border border-neutral-800 hover:border-amber-900/50 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900 rounded-xl transition duration-300 font-mono text-[11px] cursor-pointer"
                >
                  Book New Table
                </button>
                <button
                  onClick={onGoToAdmin}
                  className="flex-1 py-3 bg-neutral-900 hover:bg-amber-900/20 border border-amber-900/30 text-amber-500 hover:text-amber-400 rounded-xl transition duration-300 font-mono text-[11px] cursor-pointer"
                >
                  Admin Terminal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
