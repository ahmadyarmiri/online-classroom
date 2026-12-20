// سرور نمونه برای تخته هوشمند کلاس
// نیازمند Node.js 18 یا جدیدتر
// نصب: npm install
// اجرا: کپی .env.example به .env و واردکردن اطلاعات LiveKit، سپس npm start
const express = require('express');
const path = require('path');
const { AccessToken } = require('livekit-server-sdk');
require('dotenv').config();
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.post('/getToken', async (req, res) => {
  try {
    const { room, name } = req.body || {};
    if (!room || !name) return res.status(400).json({ error: 'room و name لازم است' });
    if (!process.env.LIVEKIT_URL || !process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET)
      return res.status(503).json({ error: 'تنظیمات LiveKit انجام نشده است' });
    const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, {
      identity: `${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
      name: String(name).slice(0,60),
      ttl: '8h'
    });
    at.addGrant({ roomJoin: true, room: String(room).slice(0,80), canPublish: true, canSubscribe: true, canPublishData: true });
    const token = await at.toJwt();
    res.json({ url: process.env.LIVEKIT_URL, token });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'ساخت توکن ناموفق بود' });
  }
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Classroom running on http://localhost:${port}`));
