const cookie = require('cookie');

const ALLOWED_ADMINS = [
  'bhavya.shah1872.bs@gmail.com',
  'arpitprajapati662@gmail.com'
];

// Default temporary password for both admins
const DEFAULT_PASSWORD = 'Admin123';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    if (ALLOWED_ADMINS.includes(email) && password === DEFAULT_PASSWORD) {
      // Secure authentication success
      // Create a secure httpOnly cookie representing the session
      const sessionToken = Buffer.from(email + ':' + Date.now()).toString('base64');
      
      const sessionCookie = cookie.serialize('wedesi_admin_session', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development',
        maxAge: 60 * 60 * 24 * 7, // 1 week
        path: '/'
      });

      res.setHeader('Set-Cookie', sessionCookie);
      return res.status(200).json({ success: true, message: 'Logged in successfully', admin: email });
    } else {
      return res.status(401).json({ error: 'Invalid credentials. You are not an authorized admin.' });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
