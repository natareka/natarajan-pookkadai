import api from './api';

/**
 * Initiates Razorpay UPI (PhonePe, GPay, Paytm, BHIM, Cards, NetBanking) Checkout.
 * If Razorpay keys are not yet added on the server, gracefully supports Simulation/Test mode
 * so you can verify the complete end-to-end payment flow safely.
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
      name: 'நடராஜன் பூக்கடை | Natarajan Pookkadai',
      description: `Flower Booking ${orderData.bookingId}`,
      image: '/images/icon-192.png',
      order_id: orderData.razorpayOrderId,
      prefill: {
        name: orderData.customerName || '',
        email: orderData.email || '',
        contact: orderData.phone || '',
      },
      config: {
        display: {
          blocks: {
            upi_block: {
              name: 'Pay via UPI (Google Pay / PhonePe / Paytm)',
              instruments: [{ method: 'upi' }],
            },
            other_block: {
              name: 'Cards / NetBanking / Wallets',
              instruments: [{ method: 'card' }, { method: 'netbanking' }, { method: 'wallet' }],
            },
          },
          sequence: ['block.upi_block', 'block.other_block'],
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
    rzp.on('payment.failed', async () => {
      await api.post('/payments/mark-failed', { bookingId: orderData.bookingId }).catch(() => {});
      reject(new Error('Payment failed or declined. You can retry anytime from Track Order.'));
    });
    rzp.open();
  });
}
