const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/User');
const Expense = require('./models/Expense');
const connectDB = require('./config/db');
require('dotenv').config();

const seedData = async () => {
  try {
    // Always clear and reseed for consistency (especially for testing)
    console.log('Seeding database with dummy data...');
    
    await User.deleteMany({});
    await Expense.deleteMany({});

    // Create User
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('123456', salt);

    const user = await User.create({
      name: 'John Doe',
      email: 'john@test.com',
      password: hashedPassword,
    });

    console.log('User John Doe seeded.');

    // Create Expenses
    const expenses = [
      {
        user: user._id,
        title: 'Groceries',
        amount: 5000,
        category: 'Food',
        date: new Date('2026-06-01'),
        notes: 'Weekly grocery shopping at Walmart',
      },
      {
        user: user._id,
        title: 'Uber Ride',
        amount: 800,
        category: 'Transport',
        date: new Date('2026-06-02'),
        notes: 'Ride to office',
      },
      {
        user: user._id,
        title: 'Electricity Bill',
        amount: 12000,
        category: 'Bills',
        date: new Date('2026-06-03'),
        notes: 'Monthly utility power bill',
      },
      {
        user: user._id,
        title: 'Restaurant Lunch',
        amount: 1200,
        category: 'Food',
        date: new Date('2026-06-05'),
        notes: 'Team lunch',
      },
      {
        user: user._id,
        title: 'Gas',
        amount: 3500,
        category: 'Transport',
        date: new Date('2026-06-06'),
        notes: 'Car fuel',
      },
      {
        user: user._id,
        title: 'Movie Tickets',
        amount: 1600,
        category: 'Entertainment',
        date: new Date('2026-06-07'),
        notes: 'Cinema - 2 tickets',
      },
      {
        user: user._id,
        title: 'Doctor Visit',
        amount: 3000,
        category: 'Healthcare',
        date: new Date('2026-06-08'),
        notes: 'Medical checkup',
      },
      {
        user: user._id,
        title: 'Internet Bill',
        amount: 2500,
        category: 'Bills',
        date: new Date('2026-06-09'),
        notes: 'Monthly broadband',
      },
      {
        user: user._id,
        title: 'Books',
        amount: 1500,
        category: 'Others',
        date: new Date('2026-06-10'),
        notes: 'Educational materials',
      },
    ];

    await Expense.insertMany(expenses);
    console.log('Expenses seeded successfully.');
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
  }
};

// If run directly from the command line
if (require.main === module) {
  const runSeederDirectly = async () => {
    await connectDB();
    await seedData();
    mongoose.connection.close();
    process.exit(0);
  };
  runSeederDirectly();
}

module.exports = seedData;
