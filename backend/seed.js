require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

// Initial hubs (one intentionally non-operational for testing)
const hubs = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi North Hub',
    city: 'Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Pune West Hub',
    city: 'Pune',
    pincode: '411001',
    isOperational: false,
  },
];

// Initial staff accounts so admin and agent portals can be accessed directly
const staffAccounts = [
  {
    name: 'SwiftParcel Admin',
    email: 'admin@swiftparcel.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
    phone: '9000000001',
    role: 'admin',
  },
  {
    name: 'SwiftParcel Agent',
    email: 'agent@swiftparcel.com',
    password: process.env.SEED_AGENT_PASSWORD || 'Agent@123',
    phone: '9000000002',
    role: 'agent',
  },
];

const seedDatabase = async () => {
  await connectDB();

  try {
    // Upsert each hub by name without breaking existing parcel references
    for (const hubData of hubs) {
      const existingHub = await Hub.findOne({ name: hubData.name });
      if (!existingHub) {
        const created = await Hub.create(hubData);
        console.log(
          `Created hub: ${created.name} (${created.city}, ${created.pincode}) | operational: ${created.isOperational}`
        );
      } else {
        console.log(
          `Hub exists: ${existingHub.name} (${existingHub.city}, ${existingHub.pincode}) | operational: ${existingHub.isOperational}`
        );
      }
    }

    // Seed admin and agent accounts without wiping existing registered customers
    for (const account of staffAccounts) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      const existingUser = await Customer.findOne({ email: account.email });

      if (!existingUser) {
        await Customer.create({
          ...account,
          password: hashedPassword,
        });
        console.log(`Created ${account.role}: ${account.email}`);
      } else {
        existingUser.role = account.role;
        existingUser.password = hashedPassword;
        await existingUser.save();
        console.log(`Updated ${account.role}: ${account.email}`);
      }
    }
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
