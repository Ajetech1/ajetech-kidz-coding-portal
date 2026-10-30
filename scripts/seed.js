// Creates the first Director account (idempotent).
// Usage: npm run seed   (reads .env.local)
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

(async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI missing');
  await mongoose.connect(uri);

  const email = (process.env.SEED_DIRECTOR_EMAIL || 'director@example.com').toLowerCase();
  const name = process.env.SEED_DIRECTOR_NAME || 'Director';
  const password = process.env.SEED_DIRECTOR_PASSWORD || 'ChangeMe123!';

  const users = mongoose.connection.collection('users');
  const existing = await users.findOne({ email });
  if (existing) {
    console.log(`Director already exists: ${email}`);
  } else {
    await users.insertOne({
      name,
      email,
      password: await bcrypt.hash(password, 12),
      role: 'director',
      status: 'active',
      classDays: [],
      classTime: '',
      classLink: '',
      tutor: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log(`Director created: ${email}`);
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
