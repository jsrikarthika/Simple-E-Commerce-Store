const { sequelize, Product, User } = require('./models');

async function seed() {
  await sequelize.sync({ force: true }); // WARNING: drops tables - OK for initial seeding
  await Product.bulkCreate([
    { title: 'Classic White T-Shirt', description: '100% cotton, comfortable everyday t-shirt.', price: 199.0, imageUrl: '/images/tshirt1.jpg' },
    { title: 'Casual Sneakers', description: 'Stylish, comfy sneakers for daily wear.', price: 1299.0, imageUrl: '/images/sneakers1.jpg' },
    { title: 'Smart Watch', description: 'Track activity and notifications.', price: 3499.0, imageUrl: '/images/watch1.jpg' },
  ]);

  // optional: create a test user
  const bcrypt = require('bcrypt');
  const hash = await bcrypt.hash('password123', 10);
  await User.create({ name: 'Test User', email: 'test@example.com', passwordHash: hash });

  console.log('Seed complete');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
