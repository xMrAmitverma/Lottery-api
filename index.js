const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());

let storedResults = []; // This will store our 100 results
const EXTERNAL_API_URL = "https://draw.ar-lottery01.com/WinGo/WinGo_30S/GetHistoryIssuePage.json?ts=";

// Function to fetch data and update the list
async function updateData() {
    try {
        const timestamp = Date.now();
        const response = await axios.get(`${EXTERNAL_API_URL}${timestamp}`);
        
        if (response.data && response.data.data && response.data.data.list) {
            const newList = response.data.data.list;

            // Merge new results with old, remove duplicates by 'issue'
            let combined = [...newList, ...storedResults];
            
            // Remove duplicates based on issue number
            const uniqueResults = Array.from(new Map(combined.map(item => [item.issue, item])).values());

            // Keep only the latest 100
            storedResults = uniqueResults.sort((a, b) => b.issue - a.issue).slice(0, 100);
            
            console.log(`Updated! Currently holding ${storedResults.length} records.`);
        }
    } catch (error) {
        console.error("Error fetching data:", error.message);
    }
}

// Automatically update every 30 seconds
setInterval(updateData, 30000);
updateData(); // Initial fetch

// Route to get the 100 results
app.get('/results', (req, res) => {
    res.json({
        success: true,
        count: storedResults.length,
        data: storedResults
    });
});

// Health check route
app.get('/', (req, res) => res.send("API is Running... access /results for data"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
