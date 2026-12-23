/**
 * Order Email Templates
 * Reusable email templates for order notifications
 */

const getOrderNumber = (order) => order._id.toString().slice(-8).toUpperCase();

// All customer/admin-supplied values interpolated into email HTML must be
// escaped so a crafted name, address or gift message cannot inject markup or
// links into order notification emails.
const escapeHtml = (value = '') =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));

// Only allow http(s) URLs inside href attributes.
const safeUrl = (value = '') => {
  const url = String(value || '').trim();
  return /^https?:\/\//i.test(url) ? escapeHtml(url) : '';
};

const buildOrderItemsTable = (orderItems) => {
  return orderItems
    .map(
      (item) => `
        <tr style="border-bottom: 1px solid #e9ecef;">
          <td style="padding: 12px 8px; font-size: 14px; color: #495057;">
            ${escapeHtml(item.name)}${item.variantName ? `<br><span style="font-size: 12px; color: #6c757d;">Variant: ${escapeHtml(item.variantName)}</span>` : ''}
            ${item.customizations && item.customizations.length > 0 ? '<br><span style="font-size: 12px; color: #6c757d;">Personalized</span>' : ''}
          </td>
          <td style="padding: 12px 8px; text-align: right; font-size: 14px; color: #495057;">
            ₹${(item.price + item.customizationPrice) * item.quantity}
          </td>
        </tr>
      `
    )
    .join('');
};

const buildOrderSummary = (order) => {
  const rows = [];
  
  // For discounted manual orders, show the catalogue price and the manual discount.
  if (order.orderSource === 'manual' && order.cataloguePrice > order.itemsPrice) {
    rows.push({ label: 'Catalogue Price', value: `₹${order.cataloguePrice}` });
    const manualPriceDiscount = order.cataloguePrice - order.itemsPrice;
    rows.push({ label: 'Manual Price Discount', value: `-₹${manualPriceDiscount}` });
  } else {
    rows.push({ label: 'Subtotal', value: `₹${order.itemsPrice}` });
  }
  
  // Coupon discount (separate from manual adjustment)
  if (order.discountPrice > 0) {
    rows.push({ label: 'Coupon Discount', value: `-₹${order.discountPrice}` });
  }
  
  // Promotion discount
  if (order.promotionDiscount > 0) {
    rows.push({ label: `Promotion${order.promotionName ? ` (${order.promotionName})` : ''}`, value: `-₹${order.promotionDiscount}` });
  }
  
  rows.push({ label: 'Shipping', value: order.shippingPrice > 0 ? `₹${order.shippingPrice}` : 'Free' });

  if (order.whatsappCharge > 0) {
    rows.push({ label: 'WhatsApp Charge', value: `₹${order.whatsappCharge}` });
  }

  rows.push({ label: 'Total', value: `₹${order.totalPrice}`, bold: true });

  return rows
    .map(
      (row) => `
        <tr>
          <td style="padding: 4px 0; ${row.bold ? 'font-weight: bold;' : ''}">${escapeHtml(row.label)}</td>
          <td style="padding: 4px 0; text-align: right; ${row.bold ? 'font-weight: bold;' : ''}">${escapeHtml(row.value)}</td>
        </tr>
      `
    )
    .join('');
};

const getPaymentMethodText = (paymentMethod) => {
  const methods = {
    razorpay: 'Online Payment (Razorpay)',
    whatsapp: 'WhatsApp',
    gpay: 'Google Pay',
    cod: 'Cash on Delivery',
  };
  return methods[paymentMethod] || paymentMethod;
};

const getGreeting = (customerName) => `Hi ${escapeHtml(customerName) || 'there'},`;

const getSignOff = () => `
  <p style="margin-top: 24px;">If you have any questions, reply to this email or contact us at support@thegiftshelf.in.</p>
  <p style="margin-top: 8px;">Best regards,<br>The Gift Shelf Team</p>
`;

const getWebsiteCTA = (label = 'Explore The Gift Shelf') => `
  <div style="text-align: center; margin: 32px 0;">
    <a href="https://www.thegiftshelf.in" style="display: inline-block; background-color: #333; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">${escapeHtml(label)}</a>
  </div>
`;

const getFooter = () => `
  <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e9ecef; text-align: center; font-size: 12px; color: #666;">
    <p style="margin: 0 0 8px 0; font-weight: 500;">The Gift Shelf</p>
    <p style="margin: 0 0 8px 0;">Thoughtful gifts. Made more personal.</p>
    <p style="margin: 0;"><a href="https://www.thegiftshelf.in" style="color: #666; text-decoration: underline;">Visit The Gift Shelf</a></p>
  </div>
`;

const getEmailBase = (subject, content) => `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
    <div style="background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
      <div style="text-align: center; margin-bottom: 30px;">
        <a href="https://www.thegiftshelf.in">
          <img src="https://thegiftshelf.in/logo.png" alt="The Gift Shelf" style="width: 150px; height: auto; max-width: 100%; border: none;">
        </a>
      </div>
      ${content}
      ${getFooter()}
    </div>
  </body>
  </html>
`;

/**
 * Order Confirmation Email
 */
export const buildOrderConfirmationEmail = (order, customerName) => {
  const orderNumber = getOrderNumber(order);
  const subject = `Order Confirmed — #${orderNumber}`;
  
  const isSocialOrder = order.orderSource !== 'website';
  const paymentNote = isSocialOrder 
    ? '<p style="color: #28a745;"><strong>Your payment via Google Pay has been received.</strong></p>'
    : '<p>Your payment is being processed.</p>';

  const shippingAddress = order.shippingAddress || {};
  const shippingAddressHtml = `
    <div style="background-color: #f8f9fa; padding: 16px; border-radius: 4px; margin: 20px 0;">
      <h3 style="margin: 0 0 12px 0; font-size: 16px; color: #333;">DELIVERY DETAILS</h3>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> ${escapeHtml(shippingAddress.fullName) || 'N/A'}</p>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> ${escapeHtml(shippingAddress.phone) || 'N/A'}</p>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${escapeHtml(shippingAddress.email) || 'N/A'}</p>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Address:</strong></p>
      <p style="margin: 4px 0; font-size: 14px; padding-left: 12px;">${escapeHtml(shippingAddress.line1)}${shippingAddress.line2 ? ', ' + escapeHtml(shippingAddress.line2) : ''}</p>
      <p style="margin: 4px 0; font-size: 14px; padding-left: 12px;">${escapeHtml(shippingAddress.city)}, ${escapeHtml(shippingAddress.state)} ${escapeHtml(shippingAddress.postalCode)}</p>
      <p style="margin: 4px 0; font-size: 14px; padding-left: 12px;">${escapeHtml(shippingAddress.country || 'India')}</p>
    </div>
  `;

  const content = `
    <h1 style="color: #333; font-size: 24px; margin-bottom: 8px;">ORDER CONFIRMED</h1>
    
    ${getGreeting(customerName)}
    <p style="color: #666;">Thank you for your order. Your order has been confirmed successfully.</p>
    
    <div style="margin: 24px 0; padding: 16px; background-color: #f0f8ff; border-left: 4px solid #007bff; border-radius: 4px;">
      <p style="margin: 0; font-size: 14px;"><strong>Order ID:</strong> #${orderNumber}</p>
    </div>
    
    <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">ORDER SUMMARY</h2>
    
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
      <thead>
        <tr style="border-bottom: 2px solid #dee2e6;">
          <th style="text-align: left; padding: 12px 8px; font-size: 14px; color: #495057;">Product</th>
          <th style="text-align: right; padding: 12px 8px; font-size: 14px; color: #495057;">Price</th>
        </tr>
      </thead>
      <tbody>
        ${buildOrderItemsTable(order.orderItems)}
      </tbody>
    </table>
    
    <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">PAYMENT</h2>
    <p style="margin: 8px 0; font-size: 14px;"><strong>Payment Method:</strong> ${getPaymentMethodText(order.paymentMethod)}</p>
    <p style="margin: 8px 0; font-size: 14px;"><strong>Payment Status:</strong> <span style="color: #28a745; font-weight: 500;">${order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}</span></p>
    ${paymentNote}
    
    <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">ORDER TOTAL</h2>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
      ${buildOrderSummary(order)}
    </table>
    
    ${shippingAddressHtml}
    
    <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">ORDER STATUS</h2>
    <p style="margin: 8px 0; font-size: 14px;"><strong>Status:</strong> <span style="color: #28a745; font-weight: 500;">${order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}</span></p>
    
    <p style="margin-top: 24px; color: #666;">We'll notify you when your order is shipped.</p>
    ${getSignOff()}
    ${getWebsiteCTA('Explore More Gifts')}
  `;

  return { subject, html: getEmailBase(subject, content) };
};

/**
 * Payment Received Email
 */
export const buildPaymentReceivedEmail = (order, customerName) => {
  const orderNumber = getOrderNumber(order);
  const subject = `Payment Received — Order #${orderNumber}`;
  
  const content = `
    ${getGreeting(customerName)}
    <p>Great news! We've received your payment for order #${orderNumber}.</p>
    
    <p><strong>Order ID:</strong> #${orderNumber}</p>
    <p><strong>Amount:</strong> ₹${order.totalPrice}</p>
    <p><strong>Payment Method:</strong> ${getPaymentMethodText(order.paymentMethod)}</p>
    
    <p>Your order is now being processed and we'll notify you when it ships.</p>
    ${getSignOff()}
  `;

  return { subject, html: getEmailBase(subject, content) };
};

/**
 * Payment Failed Email
 */
export const buildPaymentFailedEmail = (order, customerName) => {
  const orderNumber = getOrderNumber(order);
  const subject = `Payment Failed — Order #${orderNumber}`;
  
  const content = `
    ${getGreeting(customerName)}
    <p>We were unable to process your payment for order #${orderNumber}.</p>
    
    <p><strong>Order ID:</strong> #${orderNumber}</p>
    <p><strong>Amount:</strong> ₹${order.totalPrice}</p>
    
    <p>Please try again or contact us if you continue to experience issues.</p>
    ${getSignOff()}
  `;

  return { subject, html: getEmailBase(subject, content) };
};

/**
 * Payment Refunded Email
 */
export const buildPaymentRefundedEmail = (order, customerName) => {
  const orderNumber = getOrderNumber(order);
  const subject = `Payment Refunded — Order #${orderNumber}`;
  
  const content = `
    ${getGreeting(customerName)}
    <p>Your payment for order #${orderNumber} has been refunded.</p>
    
    <p><strong>Order ID:</strong> #${orderNumber}</p>
    <p><strong>Refund Amount:</strong> ₹${order.totalPrice}</p>
    
    <p>The refund should appear in your account within 5-7 business days, depending on your payment provider.</p>
    ${getSignOff()}
  `;

  return { subject, html: getEmailBase(subject, content) };
};

/**
 * Order Status Update Email
 */
export const buildOrderStatusEmail = (order, customerName, previousStatus) => {
  const orderNumber = getOrderNumber(order);
  const statusLabels = {
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    packed: 'Packed',
    shipped: 'Shipped',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    ndr: 'Delivery Attempted (NDR)',
    cancelled: 'Cancelled',
    returned: 'Returned',
  };
  
  const currentStatusLabel = statusLabels[order.orderStatus] || order.orderStatus;
  const subject = `Order ${currentStatusLabel} — #${orderNumber}`;
  
  let statusMessage = '';
  let websiteCTALabel = 'Explore The Gift Shelf';
  
  if (order.orderStatus === 'confirmed') {
    statusMessage = 'Your order has been confirmed and is being prepared.';
    websiteCTALabel = 'Discover More Thoughtful Gifts';
  } else if (order.orderStatus === 'preparing') {
    statusMessage = 'We\'ve started preparing your order.';
    websiteCTALabel = 'Discover More Thoughtful Gifts';
  } else if (order.orderStatus === 'packed') {
    statusMessage = 'Your order has been packed and is ready to leave us.';
    websiteCTALabel = 'Explore The Gift Shelf';
  } else if (order.orderStatus === 'shipped') {
    statusMessage = 'Your order is on its way!';
    websiteCTALabel = 'Explore More Gifts';
    
    // Add tracking details for shipped status
    const trackingDetails = order.courier && (order.courier.name || order.courier.trackingId || order.courier.trackingUrl)
      ? `
        <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">SHIPPING DETAILS</h2>
        ${order.courier.name ? `<p style="margin: 8px 0; font-size: 14px;"><strong>Courier:</strong> ${escapeHtml(order.courier.name)}</p>` : ''}
        ${order.courier.trackingId ? `<p style="margin: 8px 0; font-size: 14px;"><strong>Tracking ID:</strong> ${escapeHtml(order.courier.trackingId)}</p>` : ''}
        ${order.courier.trackingUrl && safeUrl(order.courier.trackingUrl) ? `
          <div style="text-align: center; margin: 16px 0;">
            <a href="${safeUrl(order.courier.trackingUrl)}" style="display: inline-block; background-color: #007bff; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">Track Your Order</a>
          </div>
        ` : ''}
      `
      : '<p style="color: #666; margin: 16px 0;">Your order has been shipped. Tracking details will be updated shortly.</p>';
    
    const content = `
      <h1 style="color: #333; font-size: 24px; margin-bottom: 8px;">Your Order Is On Its Way</h1>
      
      ${getGreeting(customerName)}
      <p style="color: #666;">Your order has been shipped and is now on its way to you.</p>
      
      <div style="margin: 24px 0; padding: 16px; background-color: #f0f8ff; border-left: 4px solid #007bff; border-radius: 4px;">
        <p style="margin: 0; font-size: 14px;"><strong>Order ID:</strong> #${orderNumber}</p>
      </div>
      
      ${trackingDetails}
      
      ${getSignOff()}
      ${getWebsiteCTA(websiteCTALabel)}
    `;

    return { subject, html: getEmailBase(subject, content) };
  } else if (order.orderStatus === 'out_for_delivery') {
    statusMessage = 'Your order is out for delivery.';
    websiteCTALabel = 'Discover More at TGS';
  } else if (order.orderStatus === 'delivered') {
    statusMessage = 'Your order has arrived.';
    websiteCTALabel = 'Explore The Gift Shelf';
  } else if (order.orderStatus === 'cancelled') {
    statusMessage = order.cancelReason === 'Payment window expired'
      ? 'We did not receive your payment within 15 minutes, so the order was cancelled.'
      : order.cancelReason === 'Payment initialization failed'
        ? 'We could not start your payment, so the order was cancelled. Please try again.'
        : 'Your order has been cancelled as requested.';
    websiteCTALabel = 'Explore Other Gifts';
  } else if (order.orderStatus === 'ndr') {
    // Dedicated NDR email — returned early with its own rich layout
    const trackingDetails = order.courier && (order.courier.name || order.courier.trackingId || order.courier.trackingUrl)
      ? `
        <div style="margin: 16px 0; padding: 14px 16px; background-color: #f8f9fa; border-radius: 4px; font-size: 14px;">
          ${order.courier.name ? `<p style="margin: 4px 0;"><strong>Courier:</strong> ${escapeHtml(order.courier.name)}</p>` : ''}
          ${order.courier.trackingId ? `<p style="margin: 4px 0;"><strong>Tracking ID:</strong> ${escapeHtml(order.courier.trackingId)}</p>` : ''}
          ${order.courier.trackingUrl && safeUrl(order.courier.trackingUrl) ? `<p style="margin: 8px 0 4px 0;"><a href="${safeUrl(order.courier.trackingUrl)}" style="color: #007bff;">Track your shipment →</a></p>` : ''}
        </div>
      `
      : '';

    const ndrContent = `
      <h1 style="color: #e65c00; font-size: 24px; margin-bottom: 8px;">Delivery Attempt Failed ⚠️</h1>

      ${getGreeting(customerName)}
      <p style="color: #555;">Our courier partner attempted to deliver your order <strong>#${orderNumber}</strong> but was unable to complete the delivery.</p>

      <div style="margin: 24px 0; padding: 16px; background-color: #fff3e0; border-left: 4px solid #e65c00; border-radius: 4px;">
        <p style="margin: 0 0 6px 0; font-size: 14px;"><strong>What is NDR?</strong></p>
        <p style="margin: 0; font-size: 14px; color: #555;">NDR stands for <em>Non-Delivery Report</em>. It means the courier attempted to deliver your package but could not do so — this can happen if you were unavailable, the address was hard to locate, or the courier couldn't reach you by phone.</p>
      </div>

      <h2 style="color: #333; font-size: 18px; margin: 28px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">WHAT SHOULD YOU DO?</h2>
      <ol style="font-size: 14px; color: #444; padding-left: 20px; line-height: 2;">
        <li><strong>Check your phone</strong> — the courier may try to call you before the next attempt.</li>
        <li><strong>Verify your address</strong> — make sure the address on your order is correct and complete.</li>
        <li><strong>Contact us immediately</strong> — reach out to us on WhatsApp or email so we can coordinate a re-delivery with the courier on your behalf.</li>
      </ol>

      <div style="margin: 28px 0; padding: 20px; background-color: #f0fff4; border-radius: 8px; border: 1px solid #c3e6cb; text-align: center;">
        <p style="margin: 0 0 8px 0; font-size: 15px; font-weight: 600; color: #155724;">Need help? Reach us right away</p>
        <a href="https://wa.me/917872030408" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500; margin-top: 8px;">💬 WhatsApp Us — 7872030408</a>
        <p style="margin: 12px 0 0 0; font-size: 13px; color: #555;">Or email us at <a href="mailto:support@thegiftshelf.in" style="color: #007bff;">support@thegiftshelf.in</a></p>
      </div>

      <h2 style="color: #333; font-size: 18px; margin: 28px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">YOUR ORDER</h2>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Order ID:</strong> #${orderNumber}</p>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Delivery Address:</strong> ${escapeHtml(order.shippingAddress?.line1)}${order.shippingAddress?.line2 ? ', ' + escapeHtml(order.shippingAddress.line2) : ''}, ${escapeHtml(order.shippingAddress?.city)}, ${escapeHtml(order.shippingAddress?.state)} ${escapeHtml(order.shippingAddress?.postalCode)}</p>
      ${trackingDetails}

      <div style="margin: 24px 0; padding: 14px 16px; background-color: #fff8e1; border-radius: 4px; font-size: 13px; color: #6d4c00;">
        ⏰ <strong>Please note:</strong> If we cannot arrange a re-delivery within a few days, the parcel may be returned to us. Act quickly to avoid delays!
      </div>

      ${getSignOff()}
    `;
    return { subject, html: getEmailBase(subject, ndrContent) };
  } else if (order.orderStatus === 'returned') {
    statusMessage = 'Your return has been processed.';
    websiteCTALabel = 'Explore The Gift Shelf';
  }

  // Special handling for delivered email with review request
  if (order.orderStatus === 'delivered') {
    const content = `
      <h1 style="color: #333; font-size: 24px; margin-bottom: 8px;">Your order has arrived 💛</h1>
      
      ${getGreeting(customerName)}
      <p style="color: #666;">Your TGS order #${orderNumber} has been delivered.</p>
      <p style="color: #666;">We hope you loved your TGS experience.</p>
      
      <div style="margin: 24px 0; padding: 16px; background-color: #f0f8ff; border-left: 4px solid #007bff; border-radius: 4px;">
        <p style="margin: 0; font-size: 14px;"><strong>Order ID:</strong> #${orderNumber}</p>
      </div>
      
      <h2 style="color: #333; font-size: 18px; margin: 24px 0 12px 0; border-bottom: 2px solid #e9ecef; padding-bottom: 8px;">DELIVERED TO</h2>
      <p style="margin: 8px 0; font-size: 14px;">${escapeHtml(order.shippingAddress?.fullName) || 'N/A'}</p>
      <p style="margin: 8px 0; font-size: 14px;">${escapeHtml(order.shippingAddress?.line1)}${order.shippingAddress?.line2 ? ', ' + escapeHtml(order.shippingAddress.line2) : ''}</p>
      <p style="margin: 8px 0; font-size: 14px;">${escapeHtml(order.shippingAddress?.city)}, ${escapeHtml(order.shippingAddress?.state)} ${escapeHtml(order.shippingAddress?.postalCode)}</p>
      
      <div style="margin: 32px 0; padding: 24px; background-color: #fff9e6; border-radius: 8px; border: 1px solid #ffd54f;">
        <h2 style="color: #333; font-size: 18px; margin: 0 0 12px 0;">We'd love to hear from you</h2>
        <p style="color: #666; margin: 0 0 16px 0;">Your experience matters to us.</p>
        
        <div style="text-align: center; margin: 20px 0;">
          <a href="https://g.page/r/CSv_GIDZaJlyECk/review" style="display: inline-block; background-color: #4285f4; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">⭐ Review The Gift Shelf on Google</a>
        </div>
        
        <p style="color: #666; margin: 16px 0 8px 0; font-weight: 500;">Get up to ₹100 cashback on your next order</p>
        <p style="color: #666; margin: 0 0 16px 0; font-size: 14px;">Leave a genuine review on Google, take a screenshot, and send it to us on WhatsApp:</p>
        
        <div style="text-align: center; margin: 16px 0;">
          <a href="https://wa.me/917872030408" style="display: inline-block; background-color: #25d366; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: 500;">💬 WhatsApp Us</a>
          <p style="color: #666; margin: 8px 0 0 0; font-size: 14px;">7872030408</p>
        </div>
        
        <p style="color: #999; margin: 16px 0 0 0; font-size: 12px;">Cashback offer subject to verification and TGS offer terms.</p>
      </div>
      
      ${getSignOff()}
      ${getWebsiteCTA('Explore The Gift Shelf')}
    `;
    return { subject, html: getEmailBase(subject, content) };
  }

  const content = `
    ${getGreeting(customerName)}
    <p>${statusMessage}</p>
    
    <p><strong>Order ID:</strong> #${orderNumber}</p>
    <p><strong>Status:</strong> ${currentStatusLabel}</p>
    
    ${order.orderStatus === 'shipped' && order.courier?.trackingId ? `
      <p><strong>Courier:</strong> ${escapeHtml(order.courier.name) || 'N/A'}</p>
      <p><strong>Tracking ID:</strong> ${escapeHtml(order.courier.trackingId)}</p>
      ${order.courier.trackingUrl && safeUrl(order.courier.trackingUrl) ? `<p><strong>Track:</strong> <a href="${safeUrl(order.courier.trackingUrl)}">${safeUrl(order.courier.trackingUrl)}</a></p>` : ''}
    ` : ''}
    
    ${getSignOff()}
    ${getWebsiteCTA(websiteCTALabel)}
  `;

  return { subject, html: getEmailBase(subject, content) };
};

/**
 * Tracking Update Email
 */
export const buildTrackingUpdateEmail = (order, customerName) => {
  const orderNumber = getOrderNumber(order);
  const subject = `Tracking Updated — Order #${orderNumber}`;
  
  const content = `
    ${getGreeting(customerName)}
    <p>Your order tracking information has been updated.</p>
    
    <p><strong>Order ID:</strong> #${orderNumber}</p>
    <p><strong>Courier:</strong> ${escapeHtml(order.courier?.name) || 'N/A'}</p>
    <p><strong>Tracking ID:</strong> ${escapeHtml(order.courier?.trackingId) || 'N/A'}</p>
    ${order.courier?.trackingUrl && safeUrl(order.courier.trackingUrl) ? `<p><strong>Track:</strong> <a href="${safeUrl(order.courier.trackingUrl)}">${safeUrl(order.courier.trackingUrl)}</a></p>` : ''}
    
    ${getSignOff()}
  `;

  return { subject, html: getEmailBase(subject, content) };
};