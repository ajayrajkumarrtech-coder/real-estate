const dotenv = require('dotenv');

dotenv.config();

const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await db.initialize();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start backend:', error);
    process.exit(1);
  }
})();
