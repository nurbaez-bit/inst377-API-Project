const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
    res.sendFile('public/index.html', { root: __dirname });
});

app.get('/searches', async (req, res) => {
    console.log('Getting searches');

    const { data, error } = await supabase
        .from('searches')
        .select()
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting searches' });
    } else {
        res.json(data);
    }
});

app.post('/searches', async (req, res) => {
    console.log('Saving search');

    const zip = req.body.zip_code;
    const location = req.body.location;
    const aqi = req.body.aqi;
    const category = req.body.category;
    const pollutant = req.body.pollutant;

    if (!/^\d{5}$/.test(zip)) {
        return res.status(400).json({ message: 'Invalid ZIP code' });
    }

    if (!Number.isInteger(aqi) || aqi < 0) {
        return res.status(400).json({ message: 'Invalid AQI' });
    }

    if (typeof location !== 'string' ||
        typeof category !== 'string' ||
        typeof pollutant !== 'string') {
        return res.status(400).json({ message: 'Invalid search data' });
    }

    const { data, error } = await supabase
        .from('searches')
        .insert([
            {
                zip_code: zip,
                location: location,
                aqi: aqi,
                category: category,
                pollutant: pollutant
            }
        ])
        .select();

    if (error) {
        console.log(error);
        res.status(500).json({ message: 'Error saving search' });
    } else {
        res.json(data);
    }
});

app.get('/airquality', async (req, res) => {
    const zip = req.query.zipCode;
    const key = process.env.AIRNOW_API_KEY;

    if (!zip || !/^\d{5}$/.test(zip)) {
        return res.status(400).json({ message: 'Invalid ZIP code' });
    }

    const url = 'https://www.airnowapi.org/aq/observation/current/ziplatlong/?format=application/json&zipCode=' + zip + '&API_KEY=' + key;

    try {
        const response = await fetch(url);
console.log(response.status);
console.log(response.statusText);
        if (response.ok) {
            const data = await response.json();
            res.json(data);
        } else {
            res.status(500).json({ message: 'Error getting air quality' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' });
    }
});

app.listen(port, () => {
    console.log(`App is available on port: ${port}`);
});