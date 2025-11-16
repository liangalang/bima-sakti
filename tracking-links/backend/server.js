const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const axios = require('axios');
const {
  createLink,
  getLinkByShortId,
  getAllLinks,
  getLinkById,
  recordVisit,
  getVisitsByLinkId
} = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const getGeolocation = async (ip) => {
  try {
    if (ip === '::1' || ip === '127.0.0.1' || ip === '::ffff:127.0.0.1') {
      return {
        ip: ip,
        country: 'Local',
        city: 'Localhost',
        region: 'Development',
        latitude: 0,
        longitude: 0
      };
    }

    const response = await axios.get(`https://ipapi.co/${ip}/json/`, {
      timeout: 5000
    });
    
    return {
      ip: response.data.ip || ip,
      country: response.data.country_name || 'Unknown',
      city: response.data.city || 'Unknown',
      region: response.data.region || 'Unknown',
      latitude: response.data.latitude || 0,
      longitude: response.data.longitude || 0
    };
  } catch (error) {
    console.error('Geolocation error:', error.message);
    return {
      ip: ip,
      country: 'Unknown',
      city: 'Unknown',
      region: 'Unknown',
      latitude: 0,
      longitude: 0
    };
  }
};

app.post('/api/links', async (req, res) => {
  try {
    const { originalUrl, title } = req.body;
    
    if (!originalUrl) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    const shortId = nanoid(8);
    const link = await createLink(shortId, originalUrl, title || 'Untitled Link');
    
    res.json({
      ...link,
      trackingUrl: `http://localhost:${PORT}/t/${shortId}`
    });
  } catch (error) {
    console.error('Error creating link:', error);
    res.status(500).json({ error: 'Failed to create link' });
  }
});

app.get('/api/links', async (req, res) => {
  try {
    const links = await getAllLinks();
    res.json(links);
  } catch (error) {
    console.error('Error fetching links:', error);
    res.status(500).json({ error: 'Failed to fetch links' });
  }
});

app.get('/api/links/:id', async (req, res) => {
  try {
    const link = await getLinkById(req.params.id);
    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }
    res.json(link);
  } catch (error) {
    console.error('Error fetching link:', error);
    res.status(500).json({ error: 'Failed to fetch link' });
  }
});

app.get('/api/links/:id/visits', async (req, res) => {
  try {
    const visits = await getVisitsByLinkId(req.params.id);
    res.json(visits);
  } catch (error) {
    console.error('Error fetching visits:', error);
    res.status(500).json({ error: 'Failed to fetch visits' });
  }
});

app.get('/t/:shortId', async (req, res) => {
  try {
    const { shortId } = req.params;
    const link = await getLinkByShortId(shortId);
    
    if (!link) {
      return res.status(404).send('Link not found');
    }

    const ip = req.headers['x-forwarded-for']?.split(',')[0] || 
                req.socket.remoteAddress || 
                req.connection.remoteAddress;
    
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    const geoData = await getGeolocation(ip);
    
    await recordVisit(link.id, {
      ...geoData,
      userAgent
    });

    res.redirect(link.originalUrl);
  } catch (error) {
    console.error('Error tracking visit:', error);
    res.status(500).send('Error processing request');
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
