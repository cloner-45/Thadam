const axios = require('axios');

async function test() {
    try {
        console.log('Testing GET /api/admin/managers...');
        const res1 = await axios.get('http://localhost:5000/api/admin/managers');
        console.log('Response 1:', res1.status);
    } catch (err) {
        console.log('Response 1 Error:', err.response ? err.response.status : err.message);
    }

    try {
        console.log('Testing POST /api/admin/driver...');
        const res2 = await axios.post('http://localhost:5000/api/admin/driver', {});
        console.log('Response 2:', res2.status);
    } catch (err) {
        console.log('Response 2 Error:', err.response ? err.response.status : err.message);
    }
}

test();
