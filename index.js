require('dotenv').config();

const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));

// HubSpot API configuration
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const CUSTOM_OBJECT_ID = process.env.CUSTOM_OBJECT_ID;

const customObject = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}`;

const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// Route 1: Retrieve and display video game records
app.get('/', async (req, res) => {
    try {
        const response = await axios.get(customObject, {
            headers,
            params: {
                properties: 'name,publisher,price'
            }
        });

        res.render('homepage', {
            title: 'Video Games | Integrating With HubSpot I Practicum',
            data: response.data.results
        });
    } catch (error) {
        console.error(
            'HubSpot API error:',
            error.response?.status,
            error.response?.data?.message || error.message
        );

        res.status(500).send('Unable to retrieve video game records.');
    }
});

// Route 2: Display the video game form
app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
    });
});

// Route 3: Create a video game record
app.post('/update-cobj', async (req, res) => {
    const newRecord = {
        properties: {
            name: req.body.name,
            publisher: req.body.publisher,
            price: req.body.price
        }
    };

    try {
        await axios.post(customObject, newRecord, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(
            'HubSpot API error:',
            error.response?.status,
            error.response?.data?.message || error.message
        );

        res.status(500).send('Unable to create the video game record.');
    }
});

// Start the local server
app.listen(3000, () => console.log('Listening on http://localhost:3000'));