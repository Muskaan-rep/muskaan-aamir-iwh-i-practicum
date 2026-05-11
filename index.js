const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_TOKEN = process.env.PRIVATE_APP_ACCESS_TOKEN;

// ============================================================
// IMPORTANT: Your Pets custom object info
// ============================================================
const CUSTOM_OBJECT_TYPE = '2-229513124';
const CUSTOM_PROPERTIES = ['name', 'breed', 'bio'];

// Common axios headers
const headers = {
  Authorization: `Bearer ${PRIVATE_APP_TOKEN}`,
  'Content-Type': 'application/json'
};

// ROUTE 1: Homepage - GET request to display all custom object records
app.get('/', async (req, res) => {
  const propertiesQuery = CUSTOM_PROPERTIES.join(',');
  const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}?properties=${propertiesQuery}`;

  try {
    const response = await axios.get(url, { headers });
    const records = response.data.results;
    res.render('homepage', {
      title: 'Homepage | Integrating With HubSpot I Practicum',
      records: records,
      properties: CUSTOM_PROPERTIES
    });
  } catch (error) {
    console.error('Error fetching records:', error.response?.data || error.message);
    res.status(500).send('Error fetching custom object records');
  }
});

// ROUTE 2: Show the form for creating a new custom object record
app.get('/update-cobj', (req, res) => {
  res.render('updates', {
    title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
    properties: CUSTOM_PROPERTIES
  });
});

// ROUTE 3: Process the submitted form and create a new record
app.post('/update-cobj', async (req, res) => {
  const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;

  // Build properties object from the form fields
  const properties = {};
  CUSTOM_PROPERTIES.forEach(prop => {
    if (req.body[prop]) {
      properties[prop] = req.body[prop];
    }
  });

  try {
    await axios.post(url, { properties }, { headers });
    res.redirect('/');
  } catch (error) {
    console.error('Error creating record:', error.response?.data || error.message);
    res.status(500).send('Error creating custom object record');
  }
});

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});