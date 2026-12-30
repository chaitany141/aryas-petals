import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Search, Package, Sparkles, Clock, CheckCircle2, XCircle, Phone } from 'lucide-react';
import { trackOrdersByPhone } from '../services/api';

const ORDER_STEPS = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Delivered'];
const CUSTOM_STEPS = ['New', 'Contacted', 'In Progress', 'Completed'];

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  Preparing: 'bg-purple-50 text-purple-700 border-purple-200',
  Ready: 'bg-teal-50 text-teal-700 border-teal-200',
  Delivered: 'bg-sage-100 text-sage-600 border-sage-200',
  Cancelled: 'bg-red-50 text-red-600 border-red-200',
  New: 'bg-amber-50 text-amber-700 border-amber-200',
  Contacted: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-purple-50 text-purple-700 border-purple-200',
  Completed: 'bg-sage-100 text-sage-600 border-sage-200',
  Rejected: 'bg-red-50 text-red-600 border-red-200'
};

function StatusProgress({ steps, currentStatus }) {
  if (currentStatus === 'Cancelled' || currentStatus === 'Rejected') {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-red-600 mt-3">
        <XCircle className="w-4 h-4" />
        <span>This order was {currentStatus.toLowerCase()}.</span>
      </div>
    );
  }

  const currentIdx = steps.indexOf(currentStatus);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-1">
        {steps.map((step, idx) => {
          const isCompleted = idx <= currentIdx;
          return (
            <div key={step} className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-center">
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx === 0 ? 'invisible' : isCompleted ? 'bg-sage-500' : 'bg-cream-200'
                  }`}
                />
                <div
                  className={`w-3 h-3 rounded-full shrink-0 border-2 ${
                    isCompleted
                      ? 'bg-sage-500 border-sage-500'
                      : 'bg-white border-cream-300'
                  }`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    idx === steps.length - 1 ? 'invisible' : idx < currentIdx ? 'bg-sage-500' : 'bg-cream-200'
                  }`}
                />
              </div>
              <span
                className={`mt-1.5 text-[10px] sm:text-xs text-center ${
                  idx === currentIdx
                    ? 'font-semibold text-charcoal-900'
                    : isCompleted
                    ? 'text-sage-500 font-medium'
                    : 'text-gray-400'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [results, setResults] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setLoading(true);
      setErrorMessage('');
      const res = await trackOrdersByPhone(phone);
      if (res.success) {
        setResults({
          orders: res.orders || [],
          customRequests: res.customRequests || []
        });
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Unable to fetch order status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const totalFound = results ? results.orders.length + results.customRequests.length : 0;

  return (
    <div className="min-h-screen flex flex-col bg-cream-100">
      <Navbar />

      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-xl mx-auto mb-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-100 text-sage-500 text-xs font-semibold uppercase tracking-wider">
              <Package className="w-3.5 h-3.5" />
              <span>Order Status</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal-900 tracking-tight">
              Track Your Order
            </h1>
            <p className="text-sm sm:text-base text-charcoal-800/80 font-light">
              Enter the mobile number you used while placing your bouquet or custom order to check its live status.
            </p>
          </div>

          {/* Search Form Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-cream-200 mb-8">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Phone className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your 10-digit mobile number (e.g. 9876543210)"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-cream-300 bg-cream-50 text-sm focus:outline-none focus:border-blush-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-charcoal-900 text-white font-semibold text-xs uppercase tracking-wider hover:bg-blush-400 transition-colors disabled:opacity-60"
              >
                <Search className="w-4 h-4" />
                <span>{loading ? 'Checking...' : 'Check Status'}</span>
              </button>
            </form>

            {errorMessage && (
              <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
                {errorMessage}
              </div>
            )}
          </div>

          {/* Results */}
          {results && (
            <div className="space-y-6">
              {totalFound === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-cream-200 space-y-3">
                  <Clock className="w-10 h-10 text-gray-400 mx-auto" />
                  <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                    No Orders Found
                  </h3>
                  <p className="text-sm text-charcoal-800/75 max-w-md mx-auto">
                    We couldn't find any orders or custom requests matching that mobile number. Please double-check the number you entered.
                  </p>
                </div>
              ) : (
                <>
                  {/* Regular Orders */}
                  {results.orders.map((order) => (
                    <div
                      key={order._id}
                      className="bg-white rounded-3xl p-6 shadow-sm border border-cream-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 pb-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <Package className="w-3.5 h-3.5 text-blush-500" />
                            <span>Bouquet Order</span>
                            <span>•</span>
                            <span>Placed on {formatDate(order.createdAt)}</span>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                            {order.productName} {order.quantity > 1 ? `× ${order.quantity}` : ''}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Customer: {order.customerName}
                            {order.totalPrice > 0 && ` • ₹${order.totalPrice.toLocaleString('en-IN')}`}
                          </p>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[order.status] || 'bg-cream-100 text-charcoal-800 border-cream-300'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <StatusProgress steps={ORDER_STEPS} currentStatus={order.status} />
                    </div>
                  ))}

                  {/* Custom Order Requests */}
                  {results.customRequests.map((req) => (
                    <div
                      key={req._id}
                      className="bg-white rounded-3xl p-6 shadow-sm border border-cream-200"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 pb-4">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                            <Sparkles className="w-3.5 h-3.5 text-sage-500" />
                            <span>Custom Bouquet Request</span>
                            <span>•</span>
                            <span>Submitted on {formatDate(req.createdAt)}</span>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                            {req.occasion} Custom Bouquet
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Customer: {req.name}
                            {req.budget > 0 && ` • Est. Budget: ₹${req.budget.toLocaleString('en-IN')}`}
                          </p>
                          {req.preferredColors?.length > 0 && (
                            <p className="text-xs text-gray-500 mt-1">
                              Colors: {req.preferredColors.join(', ')}
                            </p>
                          )}
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[req.status] || 'bg-cream-100 text-charcoal-800 border-cream-300'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <StatusProgress steps={CUSTOM_STEPS} currentStatus={req.status} />
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {/* Helpful footer link */}
          <div className="text-center mt-10">
            <Link
              to="/custom-order"
              className="text-xs font-medium text-charcoal-800/70 hover:text-blush-500 transition-colors underline underline-offset-4"
            >
              Want to request a new custom bouquet?
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
