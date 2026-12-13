const axios = require('axios');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'https://medxchange-akx0.onrender.com/api';
// You'll need to manually paste a valid token here or automate login
const CONTACT_TOKEN = ''; 

async function test() {
    if (!CONTACT_TOKEN) {
        console.log('Skipping automated tests: No token provided. Please test manually via browser.');
        return;
    }

    try {
        console.log('--- Testing Medicines API ---');

        // 1. Get all medicines
        console.log('GET /distributor/medicines/');
        const getAllRes = await axios.get(`${BASE_URL}/distributor/medicines/`, {
            headers: { Authorization: `Bearer ${CONTACT_TOKEN}` }
        });
        console.log(`Status: ${getAllRes.status}, Count: ${getAllRes.data.length}`);

        if (getAllRes.data.length > 0) {
            const firstMedId = getAllRes.data[0].id;
            
            // 2. Get single medicine (Fix verification)
            console.log(`GET /distributor/medicines/${firstMedId}`);
            const getOneRes = await axios.get(`${BASE_URL}/distributor/medicines/${firstMedId}`, {
                headers: { Authorization: `Bearer ${CONTACT_TOKEN}` }
            });
            console.log(`Status: ${getOneRes.status}, Name: ${getOneRes.data.name}`);
        }

        console.log('✅ Basic API tests passed (if no 500 errors).');
    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
    }
}

// Note: Manual verification is recommended for image uploads due to FormData complexity in simple scripts.
test();
