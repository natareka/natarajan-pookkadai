import api from './api';

/**
 * Initiates Razorpay Checkout prioritizing UPI (Google Pay / PhonePe).
 * NetBanking, Wallets, EMI & PayLater are disabled.
 * Note: "card" is kept enabled ONLY as a safe fallback because Razorpay throws
 * "No appropriate payment method found." if UPI is not yet activated inside
 * Razorpay Dashboard -> Account & Settings -> Payment Methods -> UPI.
 */
export async function launchRazorpayPayment(
  bookingId,
  { upiApp, upiId, upiPhone, onSuccess, onCancel, onSimulation } = {}
) {
  const { data: orderData } = await api.post('/payments/create-razorpay-order', { bookingId });

  if (orderData.mode === 'simulation') {
    if (onSimulation) {
      onSimulation(orderData);
    }
    return { mode: 'simulation', orderData };
  }

  if (!window.Razorpay) {
    throw new Error('Razorpay Checkout SDK failed to load. Please check your internet connection.');
  }

  const contact = (upiPhone || orderData.phone || '').trim();
  const prefill = {
    name: orderData.customerName || '',
    email: orderData.email || '',
    contact,
  };
  if (upiId && upiId.includes('@')) {
    prefill.vpa = upiId.trim();
    prefill.method = 'upi';
  }

  return new Promise((resolve, reject) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amountPaise,
      currency: orderData.currency || 'INR',
      name: 'நடராஜன் பூக்கடை',
      description: `Booking ${orderData.bookingId}${upiApp ? ` (${upiApp})` : ''}`,
      image: '/images/icon-192.png',
      order_id: orderData.razorpayOrderId,
      prefill,
      // Disable NetBanking, Wallets, EMI & PayLater; prioritize UPI (GPay / PhonePe)
      method: {
        upi: true,
        card: true, // Safe fallback until UPI is enabled in Razorpay Dashboard
        netbanking: false,
        wallet: false,
        emi: false,
        paylater: false,
      },
      config: {
        display: {
          blocks: {
            upi_first: {
              name: 'Pay via UPI (Google Pay / PhonePe)',
              instruments: [{ method: 'upi' }],
            },
            card_fallback: {
              name: 'Debit / Credit Card (Fallback if UPI not active)',
              instruments: [{ method: 'card' }],
            },
          },
          sequence: ['block.upi_first', 'block.card_fallback'],
          preferences: { show_default_blocks: false },
        },
      },
      theme: {
        color: '#9a031e',
      },
      handler: async (response) => {
        try {
          const { data: verifyRes } = await api.post('/payments/verify', {
            bookingId: orderData.bookingId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          if (onSuccess) onSuccess(verifyRes.order);
          resolve(verifyRes);
        } catch (err) {
          reject(err);
        }
      },
      modal: {
        ondismiss: () => {
          if (onCancel) onCancel();
          resolve({ cancelled: true });
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', async (err) => {
      await api.post('/payments/mark-failed', { bookingId: orderData.bookingId }).catch(() => {});
      const desc =
        err?.error?.description ||
        'Payment failed or UPI is not activated yet in Razorpay Dashboard.';
      reject(new Error(desc));
    });
    rzp.open();
  });
}
