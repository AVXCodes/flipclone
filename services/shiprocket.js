const COURIER_PARTNERS = ['Delhivery Surface', 'BlueDart Air', 'Xpressbees Express', 'Ekart Logistics'];

function hasShiprocketCredentials() {
  return Boolean(
    process.env.SHIPROCKET_EMAIL &&
      process.env.SHIPROCKET_EMAIL.trim() &&
      process.env.SHIPROCKET_PASSWORD &&
      process.env.SHIPROCKET_PASSWORD.trim()
  );
}

async function getShiprocketToken() {
  const res = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL.trim(),
      password: process.env.SHIPROCKET_PASSWORD.trim(),
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) {
    throw new Error(data.message || 'Shiprocket authentication failed');
  }
  return data.token;
}

/**
 * Creates a Shiprocket order payload (pincode, weight, dimensions, Prepaid/COD)
 * and fetches an AWB Tracking Number + Courier Partner name.
 */
async function createShipmentAndAWB(order, shippingAddress, { manualTrackingId } = {}) {
  const paymentMode = order.paymentMethod === 'COD' ? 'COD' : 'Prepaid';
  const payload = {
    order_id: order.orderNumber,
    order_date: new Date(order.createdAt).toISOString().slice(0, 16).replace('T', ' '),
    pickup_location: 'Primary',
    billing_customer_name: shippingAddress?.name || 'Customer',
    billing_last_name: '',
    billing_address: shippingAddress?.street || 'Gomti Nagar',
    billing_city: shippingAddress?.city || 'Lucknow',
    billing_pincode: shippingAddress?.pincode || '226010',
    billing_state: shippingAddress?.state || 'Uttar Pradesh',
    billing_country: 'India',
    billing_phone: shippingAddress?.mobile || '9876543210',
    shipping_is_billing: true,
    order_items: (order.items || []).map((i) => ({
      name: i.title,
      sku: i.productId,
      units: i.quantity || i.qty || 1,
      selling_price: i.price,
    })),
    payment_method: paymentMode,
    sub_total: order.totalAmount,
    length: 22,
    breadth: 16,
    height: 8,
    weight: 0.65,
  };

  if (hasShiprocketCredentials()) {
    try {
      const token = await getShiprocketToken();
      const createRes = await fetch(
        'https://apiv2.shiprocket.in/v1/external/orders/create/adhoc',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const createData = await createRes.json();
      if (createRes.ok && createData.shipment_id) {
        const awbRes = await fetch(
          'https://apiv2.shiprocket.in/v1/external/courier/assign/awb',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ shipment_id: createData.shipment_id }),
          }
        );
        const awbData = await awbRes.json();
        const assigned = awbData?.response?.data;
        if (assigned?.awb_code) {
          return {
            simulated: false,
            awbCode: assigned.awb_code,
            courierName: assigned.courier_name || 'Delhivery',
            shipmentId: createData.shipment_id,
          };
        }
      }
    } catch (err) {
      console.warn('Shiprocket live API fallback to simulation:', err.message);
    }
  }

  // Graceful simulated Shiprocket response when .env credentials are not configured
  const courierName =
    COURIER_PARTNERS[Math.floor(Math.random() * COURIER_PARTNERS.length)];
  const awbCode =
    manualTrackingId && manualTrackingId.trim()
      ? manualTrackingId.trim()
      : `SR${Math.floor(100000000 + Math.random() * 900000000)}`;

  return {
    simulated: true,
    awbCode,
    courierName,
    shipmentId: `SHP_${Date.now()}`,
    payloadSummary: {
      pincode: payload.billing_pincode,
      weightKg: payload.weight,
      dimensionsCm: `${payload.length}x${payload.breadth}x${payload.height}`,
      paymentMode,
    },
  };
}

module.exports = { createShipmentAndAWB };
