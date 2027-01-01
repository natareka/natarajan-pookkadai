import api from './api';

/**
 * Initiates Razorpay Checkout strictly for UPI (Google Pay / PhonePe / UPI only).
 * NetBanking, Cards, Wallets & PayLater are disabled as requested.
 * Note: UPI must be enabled inside Razorpay Dashboard -> Account & Settings -> Payment Methods -> UPI.
 */
export async function launchRazorpayPayment(bookingId, { onSuccess, onCancel, onSimulation }) {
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

  return new Promise((resolve, reject) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amountPaise,
      currency: orderData.currency || 'INR',
      name: 'நடராஜன் பூக்கடை',
      description: `Flower Booking ${orderData.bookingId}`,
      image: '/images/icon-192.png',
      order_id: orderData.razorpayOrderId,
      prefill: {
        name: orderData.customerName || '',
        email: orderData.email || '',
        contact: orderData.phone || '',
      },
      // ONLY allow UPI (Google Pay / PhonePe / UPI ID / QR) — NO Cards, NO NetBanking, NO Wallets
      method: {
        upi: true,
        card: false,
        netbanking: false,
        wallet: false,
        emi: false,
        paylater: false,
      },
      config: {
        display: {
          blocks: {
            upi_only: {
              name: 'Pay via UPI (Google Pay / PhonePe)',
              instruments: [
                {
                  method: 'upi',
                  apps: ['google_pay', 'phonepe'],
                },
              ],
            },
          },
          sequence: ['block.upi_only'],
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
        'Payment failed or UPI is not enabled yet in your Razorpay Dashboard.';
      reject(new Error(desc));
    });
    rzp.open();
  });
}
