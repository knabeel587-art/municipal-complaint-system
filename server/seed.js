import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Complaint from './models/Complaint.js';

dotenv.config();

/**
 * Seed database with demo accounts and varied complaints for hackathon testing
 */
const seedDatabase = async () => {
  // 1. Production Database Safety Guard
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PRODUCTION_SEED !== 'true') {
    console.error('⛔ REFUSING TO SEED: NODE_ENV is "production" and ALLOW_PRODUCTION_SEED is not "true".');
    console.error('To override and seed in production, set ALLOW_PRODUCTION_SEED=true.');
    process.exit(1);
  }

  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/citizen_complaints';

  // Mask credentials for safe logging
  const maskedUri = MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
  console.log(`🔌 Connecting to MongoDB for seeding: ${maskedUri}`);

  try {
    await mongoose.connect(MONGODB_URI);
    console.log(` Connected to database: "${mongoose.connection.name}"`);

    // 2. Clear Existing Data
    console.log('🧹 Clearing existing Users and Complaints collections...');
    await User.deleteMany({});
    await Complaint.deleteMany({});

    // 3. Create Demo Users with Hashed Passwords
    console.log('👤 Hashing passwords and creating demo user accounts...');
    const hashedPassword = await bcrypt.hash('password123', 10);

    const citizen1 = await User.create({
      name: 'Ahmed Khan',
      email: 'citizen1@example.com',
      password: hashedPassword,
      role: 'citizen',
    });

    const citizen2 = await User.create({
      name: 'Fatima Baloch',
      email: 'citizen2@example.com',
      password: hashedPassword,
      role: 'citizen',
    });

    const citizen3 = await User.create({
      name: 'Tariq Mengal',
      email: 'citizen3@example.com',
      password: hashedPassword,
      role: 'citizen',
    });

    const officer = await User.create({
      name: 'Inspector Rashid Bugti',
      email: 'officer@example.com',
      password: hashedPassword,
      role: 'officer',
    });

    console.log('✅ Created 3 Citizens and 1 Municipal Officer account.');

    // 4. Create ~15 Varied Complaints across Balochistan
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const complaintsData = [
      // 1. Critical Priority: High upvotes + 12 days old
      {
        title: 'Major Sewerage Overflow on Main Sariab Road',
        description: 'Deep sewage flood blocking pedestrian crossings and creating severe health hazards near Degree College.',
        category: 'Water',
        city: 'Quetta',
        area: 'Sariab Road',
        status: 'Pending',
        upvotes: 14,
        upvotedBy: [citizen1._id, citizen2._id],
        createdBy: citizen1._id,
        createdAt: new Date(now - 12 * dayMs),
        updatedAt: new Date(now - 12 * dayMs),
      },
      // 2. High Priority: 8 upvotes + 6 days old (> 3 days overdue)
      {
        title: 'Exposed High-Voltage Transformer Cable',
        description: 'Sparks flying from low hanging electrical wire near playground during rainy weather.',
        category: 'Electricity',
        city: 'Quetta',
        area: 'Jinnah Town',
        status: 'In Progress',
        upvotes: 8,
        upvotedBy: [citizen2._id, citizen3._id],
        createdBy: citizen2._id,
        officerRemark: 'QESCO emergency response team dispatched for wire replacement.',
        createdAt: new Date(now - 6 * dayMs),
        updatedAt: new Date(now - 1 * dayMs),
      },
      // 3. Medium Priority: 3 upvotes + 4 days old (Overdue Pending)
      {
        title: 'Uncollected Commercial Waste Accumulation',
        description: 'Large garbage dump spilling onto the road causing foul odor and blocking shop entrances.',
        category: 'Garbage',
        city: 'Quetta',
        area: 'Liaquat Bazaar',
        status: 'Pending',
        upvotes: 3,
        upvotedBy: [citizen1._id],
        createdBy: citizen3._id,
        createdAt: new Date(now - 4 * dayMs),
        updatedAt: new Date(now - 4 * dayMs),
      },
      // 4. Low Priority: 1 upvote + 1 day old
      {
        title: 'Broken Street Light Pole',
        description: 'Street light fixture damaged by recent windstorm. Road is dark after 8 PM.',
        category: 'Electricity',
        city: 'Quetta',
        area: 'Samungli Road',
        status: 'Pending',
        upvotes: 1,
        upvotedBy: [citizen2._id],
        createdBy: citizen2._id,
        createdAt: new Date(now - 1 * dayMs),
        updatedAt: new Date(now - 1 * dayMs),
      },
      // 5. New Today: Low Priority
      {
        title: 'Pot holes on Zarghoon Road intersection',
        description: 'Several asphalt cracks causing traffic slowdown near railway crossing.',
        category: 'Road',
        city: 'Quetta',
        area: 'Zarghoon Road',
        status: 'Pending',
        upvotes: 0,
        upvotedBy: [],
        createdBy: citizen1._id,
        createdAt: new Date(now - 2 * 60 * 60 * 1000), // 2 hours ago
        updatedAt: new Date(now - 2 * 60 * 60 * 1000),
      },
      // 6. Resolved with High Rating (Feedback submitted)
      {
        title: 'Broken Water Main Pipe Flooding Street',
        description: 'Clean drinking water pipe burst flooding residential street for two days.',
        category: 'Water',
        city: 'Quetta',
        area: 'Satellite Town',
        status: 'Resolved',
        upvotes: 9,
        upvotedBy: [citizen1._id, citizen3._id],
        createdBy: citizen1._id,
        officerRemark: 'Pipe section replaced and water pressure restored. Road cleaned.',
        feedbackGiven: true,
        feedbackPending: false,
        feedbackRating: 5,
        feedbackComment: 'Prompt and efficient resolution! Fixed within 24 hours of reporting.',
        createdAt: new Date(now - 5 * dayMs),
        updatedAt: new Date(now - 1 * dayMs),
      },
      // 7. Resolved awaiting Feedback
      {
        title: 'Fallen Tree Branch Blocking Traffic',
        description: 'Heavy tree branch fell during strong winds blocking one lane of Airport Road.',
        category: 'Other',
        city: 'Quetta',
        area: 'Airport Road',
        status: 'Resolved',
        upvotes: 4,
        upvotedBy: [citizen2._id],
        createdBy: citizen2._id,
        officerRemark: 'Branch cleared and transported by municipal forestry team.',
        feedbackGiven: false,
        feedbackPending: true,
        createdAt: new Date(now - 3 * dayMs),
        updatedAt: new Date(now - 4 * 60 * 60 * 1000),
      },
      // 8. Gwadar: Water Supply grievance
      {
        title: 'Desalination Water Pipeline Disruption',
        description: 'No municipal water delivery in residential quarters for past 4 days.',
        category: 'Water',
        city: 'Gwadar',
        area: 'Marine Drive',
        status: 'In Progress',
        upvotes: 11,
        upvotedBy: [citizen1._id, citizen2._id, citizen3._id],
        createdBy: citizen3._id,
        officerRemark: 'Gwadar Development Authority valve technicians inspecting distribution network.',
        createdAt: new Date(now - 4 * dayMs),
        updatedAt: new Date(now - 1 * dayMs),
      },
      // 9. Gwadar: Garbage cleanup resolved with 4-star feedback
      {
        title: 'Beach Promenade Litter Cleanup Needed',
        description: 'Accumulation of plastic waste along the coastal promenade near old port.',
        category: 'Garbage',
        city: 'Gwadar',
        area: 'Old Town',
        status: 'Resolved',
        upvotes: 6,
        upvotedBy: [citizen1._id],
        createdBy: citizen1._id,
        officerRemark: 'Sanitation squad completed comprehensive beach sweep and placed new bins.',
        feedbackGiven: true,
        feedbackPending: false,
        feedbackRating: 4,
        feedbackComment: 'Much cleaner now. Please ensure daily collection trucks visit regularly.',
        createdAt: new Date(now - 8 * dayMs),
        updatedAt: new Date(now - 2 * dayMs),
      },
      // 10. Turbat: Road Erosion
      {
        title: 'Road Shoulder Collapsed After Flash Rain',
        description: 'Dangerous embankment erosion on Kech River access route.',
        category: 'Road',
        city: 'Turbat',
        area: 'Main Bazaar',
        status: 'Pending',
        upvotes: 7,
        upvotedBy: [citizen2._id],
        createdBy: citizen2._id,
        createdAt: new Date(now - 7 * dayMs),
        updatedAt: new Date(now - 7 * dayMs),
      },
      // 11. Khuzdar: Low Voltage Power Fluctuations
      {
        title: 'Damaged Distribution Feeder Causing Blackouts',
        description: 'Frequent voltage drops damaging domestic appliances in Block 3.',
        category: 'Electricity',
        city: 'Khuzdar',
        area: 'University Road',
        status: 'In Progress',
        upvotes: 5,
        upvotedBy: [citizen3._id],
        createdBy: citizen3._id,
        officerRemark: 'Feeder load balancing in progress with regional engineers.',
        createdAt: new Date(now - 3 * dayMs),
        updatedAt: new Date(now - 12 * 60 * 60 * 1000),
      },
      // 12. Hub: Industrial Waste Dump
      {
        title: 'Hazardous Chemical Runoff in Open Drain',
        description: 'Industrial effluent leaking into open storm water drain near residential colony.',
        category: 'Other',
        city: 'Hub',
        area: 'Industrial Estate',
        status: 'Pending',
        upvotes: 16,
        upvotedBy: [citizen1._id, citizen2._id, citizen3._id],
        createdBy: citizen1._id,
        createdAt: new Date(now - 9 * dayMs),
        updatedAt: new Date(now - 9 * dayMs),
      },
      // 13. Sibi: Water Tanker Service Failure
      {
        title: 'Municipal Tube Well Pump Failure',
        description: 'Submersible pump burnt out; community tap running dry.',
        category: 'Water',
        city: 'Sibi',
        area: 'Nishtar Road',
        status: 'Resolved',
        upvotes: 3,
        upvotedBy: [],
        createdBy: citizen2._id,
        officerRemark: 'Motor rewound and reinstalled. Clean water flowing.',
        feedbackGiven: true,
        feedbackPending: false,
        feedbackRating: 5,
        feedbackComment: 'Great work replacing the motor so quickly in the summer heat.',
        createdAt: new Date(now - 10 * dayMs),
        updatedAt: new Date(now - 3 * dayMs),
      },
      // 14. Chaman: Border Road Potholes
      {
        title: 'Deep Ruts and Asphalt Breakdown on Border Highway',
        description: 'Heavy truck movement has damaged the outer lanes creating dangerous ruts.',
        category: 'Road',
        city: 'Chaman',
        area: 'Bypass Road',
        status: 'Pending',
        upvotes: 2,
        upvotedBy: [],
        createdBy: citizen3._id,
        createdAt: new Date(now - 1 * dayMs),
        updatedAt: new Date(now - 1 * dayMs),
      },
      // 15. Quetta: Open Manhole Hazard
      {
        title: 'Uncovered Manhole Near School Gate',
        description: 'Missing iron manhole cover on footpath where school children walk daily.',
        category: 'Other',
        city: 'Quetta',
        area: 'Hazara Town',
        status: 'In Progress',
        upvotes: 12,
        upvotedBy: [citizen1._id, citizen2._id],
        createdBy: citizen1._id,
        officerRemark: 'Temporary barricade placed; heavy concrete slab dispatched for installation today.',
        createdAt: new Date(now - 2 * dayMs),
        updatedAt: new Date(now - 6 * 60 * 60 * 1000),
      },
    ];

    await Complaint.insertMany(complaintsData);
    console.log(` Created ${complaintsData.length} sample complaints with varied categories, cities, priorities, and statuses.`);

    console.log('\n========================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('========================================');
    console.log('Demo Login Credentials:');
    console.log('  👨‍💼 Officer: officer@example.com / password123');
    console.log('  👤 Citizen 1: citizen1@example.com / password123');
    console.log('  👤 Citizen 2: citizen2@example.com / password123');
    console.log('  👤 Citizen 3: citizen3@example.com / password123');
    console.log('========================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
};

seedDatabase();
