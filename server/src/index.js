const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const config = require('./config');
require('./db/database'); // ensures schema is created before anything else runs
const { seedAll } = require('./db/seed');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Populate reference tables (hospitals, police, first aid, translations) on
// first boot. Safe to call on every start - it's a no-op once seeded.
seedAll();

const app = express();

app.use(
  cors({
    origin: config.clientOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan('dev'));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`SilentSOS API listening on http://localhost:${config.port}`);
});
