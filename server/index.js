const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const config = require('./config');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = config.PORT || 5000;

mongoose.connect(config.MONGO_URI || 'mongodb://localhost:27017/thadam')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/manager', require('./routes/manager'));
app.use('/api/driver', require('./routes/driver'));
app.use('/api/collector', require('./routes/collector'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
