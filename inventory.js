import { kv } from '@vercel/kv';

// Fallback in-memory store in case Vercel KV is not yet linked in the dashboard
let memoryProducts = [
  {
    id: 'p1', name: 'Minimalist Ivory Summer Dress', price: 295.00, category: 'Women',
    images: ['assets/product_item_1776152014948.png', 'assets/hero_banner_1776151974938.png'],
    description: 'Elegance woven into every thread. This lightweight summer dress offers a clean silhouette with a breathable fabric perfect for the modern aesthetic.',
    rating: 4.8, reviews: 24, stock: 12, colors: ['#F8F5F2', '#1C1C1C'], sizes: ['XS', 'S', 'M', 'L']
  },
  {
    id: 'p2', name: 'Tailored Charcoal Suit Jacket', price: 450.00, category: 'Men',
    images: ['assets/product_suit_1776152029935.png'],
    description: 'Precision tailoring meets deep charcoal luxury. A blazer designed to command presence while maintaining minimalist undertones.',
    rating: 4.9, reviews: 18, stock: 5, colors: ['#1C1C1C'], sizes: ['40R', '42R', '44R']
  },
  {
    id: 'p3', name: 'Metallic Gold Accent Handbag', price: 580.00, category: 'Accessories',
    images: ['assets/product_bag_1776152047323.png'],
    description: 'The definitive statement piece. Soft structure, premium leather, and subtle metallic gold finishing.',
    rating: 5.0, reviews: 32, stock: 2, colors: ['#C6A769'], sizes: ['ONE SIZE']
  },
  {
    id: 'p4', name: 'Warm Beige Trench Coat', price: 720.00, category: 'Women',
    images: ['assets/hero_banner_1776151974938.png'],
    description: 'A timeless silhouette reimagined in warm beige. Water resistant, fully lined, and impeccably cut.',
    rating: 4.7, reviews: 14, stock: 0, colors: ['#D6CFC7', '#1C1C1C'], sizes: ['S', 'M', 'L']
  }
];

export default async function handler(req, res) {
  const isKvLinked = !!process.env.KV_REST_API_URL;
  
  if (req.method === 'GET') {
    try {
      let products;
      if (isKvLinked) {
        products = await kv.get('wedesi_products');
        if (!products) {
          products = memoryProducts;
          await kv.set('wedesi_products', products);
        }
      } else {
        products = memoryProducts;
      }
      return res.status(200).json(products);
    } catch (e) {
      console.error(e);
      return res.status(200).json(memoryProducts); // Fail gracefully
    }
  }

  // Admin protection for POST/PUT/DELETE
  const authCookie = req.cookies.wedesi_admin_session;
  if (!authCookie) {
    return res.status(401).json({ error: 'Unauthorized. Admin access required to modify inventory.' });
  }

  if (req.method === 'POST') {
    try {
      const newProduct = req.body;
      let products;
      if (isKvLinked) {
        products = (await kv.get('wedesi_products')) || memoryProducts;
        products.push(newProduct);
        await kv.set('wedesi_products', products);
      } else {
        memoryProducts.push(newProduct);
        products = memoryProducts;
      }
      return res.status(200).json({ success: true, products });
    } catch (e) {
      return res.status(500).json({ error: 'Database write error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
