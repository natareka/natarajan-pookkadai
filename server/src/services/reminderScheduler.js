const cron = require('node-cron');
const Order = require('../models/Order');
const { sendOwnerDayReminder } = require('./notificationService');

/**
 * Returns calendar day difference between eventDate and today in IST (Asia/Kolkata).
 * 3 = event is in 3 days, 2 = in 2 days, 1 = tomorrow, 0 = today.
 */
function getDaysUntilEventIST(eventDate) {
  const istNow = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  );
  const istEvent = new Date(
    new Date(eventDate).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  );

  const todayMidnight = Date.UTC(
    istNow.getFullYear(),
    istNow.getMonth(),
    istNow.getDate()
  );
  const eventMidnight = Date.UTC(
    istEvent.getFullYear(),
    istEvent.getMonth(),
    istEvent.getDate()
  );

  return Math.round((eventMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
}

async function runReminderCheck(triggeredBy = 'cron') {
  const results = {
    checked: 0,
    triggeredBy,
    sentDay3: 0,
    sentDay2: 0,
    sentDay1: 0,
    details: [],
    timestamp: new Date().toISOString(),
  };

  try {
    const activeOrders = await Order.find({
      status: { $in: ['Pending', 'Confirmed', 'In Progress'] },
    });

    results.checked = activeOrders.length;

    for (const order of activeOrders) {
      const daysLeft = getDaysUntilEventIST(order.eventDate);
      if (daysLeft === 3 && !order.remindersSent?.day3) {
        await sendOwnerDayReminder(order, 3);
        order.remindersSent.day3 = true;
        order.remindersSent.day3At = new Date();
        await order.save();
        results.sentDay3 += 1;
        results.details.push({ bookingId: order.bookingId, daysLeft: 3, sent: true });
      } else if (daysLeft === 2 && !order.remindersSent?.day2) {
        await sendOwnerDayReminder(order, 2);
        order.remindersSent.day2 = true;
        order.remindersSent.day2At = new Date();
        await order.save();
        results.sentDay2 += 1;
        results.details.push({ bookingId: order.bookingId, daysLeft: 2, sent: true });
      } else if (daysLeft === 1 && !order.remindersSent?.day1) {
        await sendOwnerDayReminder(order, 1);
        order.remindersSent.day1 = true;
        order.remindersSent.day1At = new Date();
        await order.save();
        results.sentDay1 += 1;
        results.details.push({ bookingId: order.bookingId, daysLeft: 1, sent: true });
      }
    }

    const total = results.sentDay3 + results.sentDay2 + results.sentDay1;
    console.log(
      `⏰ [REMINDER JOB - ${triggeredBy}] Checked ${results.checked} active orders | Sent: 3d=${results.sentDay3}, 2d=${results.sentDay2}, 1d=${results.sentDay1} (total=${total})`
    );
  } catch (err) {
    console.error('❌ Reminder check failed:', err.message);
  }

  return results;
}

function startReminderScheduler() {
  const cronExpr = process.env.REMINDER_CRON || '0 8 * * *';
  const timezone = process.env.REMINDER_TIMEZONE || 'Asia/Kolkata';

  if (!cron.validate(cronExpr)) {
    console.warn(`⚠️ Invalid REMINDER_CRON "${cronExpr}", falling back to "0 8 * * *"`);
  }

  const finalExpr = cron.validate(cronExpr) ? cronExpr : '0 8 * * *';
  cron.schedule(
    finalExpr,
    () => {
      runReminderCheck('cron');
    },
    { timezone }
  );

  console.log(`⏰ Auto 3-2-1 Day Reminder Scheduler ACTIVE (${finalExpr} ${timezone})`);

  // Run one initial check 5 seconds after startup (non-blocking)
  setTimeout(() => {
    runReminderCheck('startup');
  }, 5000);
}

module.exports = {
  getDaysUntilEventIST,
  runReminderCheck,
  startReminderScheduler,
};
