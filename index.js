require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// Environment variables
// Never include the private app access token in the repository.

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const CUSTOM_OBJECT_ID = process.env.CUSTOM_OBJECT_ID;


// ROUTE 1 - Retrieve custom object records from HubSpot
// and display them on the homepage.

app.get('/', async (req, res) => {

    const customObject = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}`;

    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try {
        const response = await axios.get(customObject, {
            headers,
            params: {
                properties: 'name,publisher,price'
            }
        });

        const data = response.data.results;

        res.render('homepage', {
            title: 'Video Games | Integrating With HubSpot I Practicum',
            data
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


// ROUTE 2 - Render the custom object form.

app.get('/update-cobj', (req, res) => {

    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum'
    });

});


// ROUTE 3 - Create a new custom object record in HubSpot
// using the data submitted through the HTML form.

app.post('/update-cobj', async (req, res) => {

    const customObject = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_ID}`;

    const newRecord = {
        properties: {
            name: req.body.name,
            publisher: req.body.publisher,
            price: req.body.price
        }
    };

    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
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


// Localhost

app.listen(3000, () => console.log('Listening on http://localhost:3000'));