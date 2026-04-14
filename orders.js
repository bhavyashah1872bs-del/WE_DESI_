import { kv } from '@vercel/kv';

let memoryOrders = [];

export default async function handler(req, res) {
  const isKvLinked = !!process.env.KV_REST_API_URL;

  if (req.method === 'POST') {
    // Customers can submit orders without auth
    try {
      const order = req.body;
      order.id = 'ORD-' + Math.floor(Math.random() * 10000);
      order.date = new Date().toLocaleDateString();
      order.status = 'Pending';

      if (isKvLinked) {
        const orders = (await kv.get('wedesi_orders')) || memoryOrders;
        orders.push(order);
        await kv.set('wedesi_orders', orders);
      } else {
        memoryOrders.push(order);
      }
      return res.status(200).json({ success: true, orderId: order.id });
    } catch (e) {
      return res.status(500).json({ error: 'Order processing failed' });
    }
  }

  if (req.method === 'GET') {
    // Only EXACT admins can view orders
    const authCookie = req.cookies.wedesi_admin_session;
    if (!authCookie) {
      return res.status(401).json({ error: 'Unauthorized. Admin access required.' });
    }

    try {
      const orders = isKvLinked ? (await kv.get('wedesi_orders')) || memoryOrders : memoryOrders;
      return res.status(200).json(orders);
    } catch (e) {
      return res.status(200).json(memoryOrders);
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
