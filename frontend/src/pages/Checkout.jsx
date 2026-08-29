import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const steps = ['Delivery', 'Payment', 'Confirmation'];

const paymentMethods = [
  { id: 'mpesa', name: 'Mpesa', Icon: MpesaIcon, color: 'bg-green-600' },
  { id: 'airtel', name: 'Airtelmoney', Icon: AirtelIcon, color: 'bg-red-600' },
  { id: 'tigo', name: 'Tigo', Icon: TigoIcon, color: 'bg-blue-600' },
  { id: 'yas', name: 'Yas', Icon: YasIcon, color: 'bg-purple-600' },
  { id: 'card', name: 'Card', Icon: CreditCard, color: 'bg-[#f97316]' },
];

function MpesaIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

function AirtelIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8M12 8v8" />
    </svg>
  );
}

function TigoIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    </svg>
  );
}

function YasIcon({ size = 22, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export default function Checkout() {
  const [currentStep, setCurrentStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState({ firstName: '', lastName: '', email: '', address: '', city: '', zip: '' });
  const [paymentInfo, setPaymentInfo] = useState({ method: 'mpesa', cardNumber: '', expiry: '', cvv: '', phoneNumber: '' });
  const { cartItems, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const shipping = cartTotal > 150 ? 0 : 12.00;
  const total = cartTotal + shipping;

  if (cartCount === 0 && !orderPlaced) {
    return (
      <div className="pt-32 pb-20 text-center">
        <h1 className="font-serif text-4xl mb-4">Your Bag is Empty</h1>
        <p className="text-muted mb-8">Add some items before checking out.</p>
        <button onClick={() => navigate('/shop')} className="bg-primary text-white px-8 py-4 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors">
          Shop Now
        </button>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="pt-32 pb-20 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check size={32} className="text-green-600" />
        </div>
        <h1 className="font-serif text-4xl mb-4">Order Confirmed!</h1>
        <p className="text-muted mb-2">Thank you for your purchase.</p>
        <p className="text-muted mb-8">Order #{orderNumber}</p>
        <button onClick={() => navigate('/account')} className="bg-primary text-white px-8 py-4 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors">
          View Order
        </button>
      </div>
    );
  }

  const handleDeliveryNext = () => {
    if (!deliveryInfo.firstName || !deliveryInfo.lastName || !deliveryInfo.email || !deliveryInfo.address || !deliveryInfo.city || !deliveryInfo.zip) {
      alert('Please fill in all delivery fields');
      return;
    }
    setCurrentStep(2);
  };

  const handlePlaceOrder = async () => {
    if (paymentInfo.method === 'card' && (!paymentInfo.cardNumber || !paymentInfo.expiry || !paymentInfo.cvv)) {
      alert('Please fill in card payment details');
      return;
    }
    if ((paymentInfo.method === 'mpesa' || paymentInfo.method === 'airtel' || paymentInfo.method === 'tigo' || paymentInfo.method === 'yas') && !paymentInfo.phoneNumber) {
      alert('Please enter your phone number');
      return;
    }
    try {
      const shippingAddress = `${deliveryInfo.address}, ${deliveryInfo.city}, ${deliveryInfo.zip}`;
      const orderData = {
        payment_method: paymentInfo.method,
        shipping_address: shippingAddress,
        guest_name: `${deliveryInfo.firstName} ${deliveryInfo.lastName}`,
        guest_email: deliveryInfo.email,
        guest_phone: paymentInfo.phoneNumber,
      };
      if (!user) {
        orderData.cart_items = cartItems.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
        }));
      }
      const data = await api.orders.create(orderData);
      setOrderNumber(data.order_number);
      setCurrentStep(3);
      setOrderPlaced(true);
    } catch (err) {
      console.error('Order creation failed:', err);
      const message = typeof err.message === 'string' && err.message.length > 200 ? err.message.slice(0, 200) + '...' : err.message;
      alert('Order failed: ' + (message || 'Unknown error'));
    }
  };

  return (
    <div className="pt-24 lg:pt-32 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl lg:text-5xl mb-8 text-center">Checkout</h1>

        <div className="flex items-center justify-center mb-12">
          {steps.map((step, index) => (
            <div key={step} className="flex items-center">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  currentStep > index + 1 ? 'bg-primary text-white' :
                  currentStep === index + 1 ? 'bg-primary text-white' : 'border border-border text-muted'
                }`}>
                  {currentStep > index + 1 ? <Check size={18} /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${currentStep === index + 1 ? 'text-primary' : 'text-muted'}`}>
                  {step}
                </span>
              </div>
              {index < steps.length - 1 && <div className="w-16 h-px bg-border mx-4" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white border border-border p-6 lg:p-8">
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <Truck size={24} className="text-accent" />
                  <h2 className="text-xl font-serif">Delivery Information</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">First Name</label>
                    <input type="text" value={deliveryInfo.firstName} onChange={e => setDeliveryInfo({...deliveryInfo, firstName: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Name</label>
                    <input type="text" value={deliveryInfo.lastName} onChange={e => setDeliveryInfo({...deliveryInfo, lastName: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input type="email" value={deliveryInfo.email} onChange={e => setDeliveryInfo({...deliveryInfo, email: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2">Address</label>
                    <input type="text" value={deliveryInfo.address} onChange={e => setDeliveryInfo({...deliveryInfo, address: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input type="text" value={deliveryInfo.city} onChange={e => setDeliveryInfo({...deliveryInfo, city: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">ZIP Code</label>
                    <input type="text" value={deliveryInfo.zip} onChange={e => setDeliveryInfo({...deliveryInfo, zip: e.target.value})} className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                <button onClick={handleDeliveryNext} className="ml-auto bg-primary text-white px-8 py-3 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors">
                  Continue
                </button>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard size={24} className="text-accent" />
                  <h2 className="text-xl font-serif">Payment</h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentInfo({ ...paymentInfo, method: method.id })}
                      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        paymentInfo.method === method.id
                          ? 'border-[#f97316] bg-[#fff7ed]'
                          : 'border-border hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${method.color}`}>
                        <method.Icon size={18} />
                      </div>
                      <span className={`text-xs font-semibold text-center ${paymentInfo.method === method.id ? 'text-[#111827]' : 'text-muted'}`}>
                        {method.name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-6">
                  {paymentInfo.method === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Card Number</label>
                        <input type="text" value={paymentInfo.cardNumber} onChange={e => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})} placeholder="1234 5678 9012 3456" className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Expiry Date</label>
                          <input type="text" value={paymentInfo.expiry} onChange={e => setPaymentInfo({...paymentInfo, expiry: e.target.value})} placeholder="MM/YY" className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">CVV</label>
                          <input type="text" value={paymentInfo.cvv} onChange={e => setPaymentInfo({...paymentInfo, cvv: e.target.value})} placeholder="123" className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                        </div>
                      </div>
                    </div>
                  )}

                  {(paymentInfo.method === 'mpesa' || paymentInfo.method === 'airtel' || paymentInfo.method === 'tigo' || paymentInfo.method === 'yas') && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Phone Number</label>
                        <input type="tel" value={paymentInfo.phoneNumber} onChange={e => setPaymentInfo({...paymentInfo, phoneNumber: e.target.value})} placeholder="e.g. 255712345678" className="w-full border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary" />
                      </div>
                      <p className="text-xs text-muted">
                        You will receive a prompt on your phone to complete the payment.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-between mt-8">
                  <button onClick={() => setCurrentStep(1)} className="border border-primary text-primary px-6 py-3 text-sm font-medium hover:bg-primary hover:text-white transition-colors">
                    Back
                  </button>
                  <button onClick={handlePlaceOrder} className="bg-primary text-white px-8 py-3 text-sm font-semibold tracking-wider uppercase hover:bg-accent transition-colors">
                    Place Order
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-secondary p-6 space-y-4">
              <h3 className="font-semibold mb-4">Order Summary</h3>
              {cartItems.map((item, index) => (
                <div key={`${item.id}-${item.color}-${item.size}-${index}`} className="flex gap-3">
                  <div className="w-16 h-20 bg-gray-200 flex-shrink-0">
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted">Qty: {item.quantity}</p>
                  </div>
                   <p className="text-sm font-medium">${(item.price * item.quantity)}</p>
                </div>
              ))}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Subtotal</span>
                  <span>${cartTotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `$${shipping}`}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
                  <span>Total</span>
                  <span>${total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
