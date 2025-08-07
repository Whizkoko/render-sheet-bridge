const express = require('express');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = 'Sheet1'; // Adjust to your actual sheet name

// Load service account credentials
const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, 'creds.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

async function getSheetClient() {
  const client = await auth.getClient();
  return google.sheets({ version: 'v4', auth: client });
}

// GET A1 & A2
app.get('/cells', async (req, res) => {
  try {
    const sheets = await getSheetClient();
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:A2`,
    });

    res.json({ values: response.data.values });
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

// UPDATE A1 & A2
app.post('/cells', async (req, res) => {
  const { a1, a2 } = req.body;
  try {
    const sheets = await getSheetClient();
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:A2`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [[a1], [a2]],
      },
    });

    res.send('Cells updated');
  } catch (err) {
    res.status(500).send(err.toString());
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
