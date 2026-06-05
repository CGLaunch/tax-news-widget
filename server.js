const express = require('express');
const cors = require('cors');
require('dotenv').config();
const newsService = require('./services/newsService');
const billService = require('./services/billService');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/api/news/taxes', async (req, res) => {
  try {
    const includeArkansas = req.query.arkansas === 'true';
    const news = await newsService.getSmartRankedNews(includeArkansas);
    res.json(news);
  } catch (error) {
    console.error('News fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

app.get('/api/bills/federal', async (req, res) => {
  try {
    const bill = await billService.getFederalTaxBill();
    res.json(bill);
  } catch (error) {
    console.error('Federal bill fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch federal bill' });
  }
});

app.get('/api/bills/arkansas', async (req, res) => {
  try {
    const bill = await billService.getArkansasTaxBill();
    res.json(bill);
  } catch (error) {
    console.error('Arkansas bill fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch Arkansas bill' });
  }
});

app.get('/widgets/tax-news.js', (req, res) => {
  res.type('application/javascript');
  res.sendFile(__dirname + '/public/widgets/tax-news-widget.js');
});

app.get('/widgets/bill-tracker-federal.js', (req, res) => {
  res.type('application/javascript');
  res.sendFile(__dirname + '/public/widgets/bill-tracker-federal.js');
});

app.get('/widgets/bill-tracker-arkansas.js', (req, res) => {
  res.type('application/javascript');
  res.sendFile(__dirname + '/public/widgets/bill-tracker-arkansas.js');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tax News Widget Server running on port ${PORT}`);
});
