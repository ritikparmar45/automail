const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Startup = require('../models/Startup');
const Founder = require('../models/Founder');

dotenv.config();

const INITIAL_STARTUPS = [
  {
    companyName: 'Zerodha',
    website: 'https://zerodha.com',
    industry: 'Fintech',
    description:
      'Indian financial services and retail stockbroking technology platform built on scalable web and trading infrastructure.',
    location: 'Bengaluru',
    companySize: '501-1000',
    careersPage: 'https://zerodha.com/careers',
    sourceUrl: 'https://zerodha.com/about/',
    recordType: 'verified',
    founder: {
      fullName: 'Nithin Kamath',
      designation: 'Founder & CEO',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Indian entrepreneur and founder of Zerodha, focused on retail investing and financial literacy.',
      skills: ['Fintech', 'Product Strategy', 'Python', 'Go', 'PostgreSQL'],
      sourceUrl: 'https://zerodha.com/about/',
      recordType: 'verified',
    },
  },
  {
    companyName: 'Razorpay',
    website: 'https://razorpay.com',
    industry: 'Fintech',
    description:
      'Full-stack payments and business banking platform serving Indian startups and enterprises.',
    location: 'Bengaluru',
    companySize: '1000+',
    careersPage: 'https://razorpay.com/jobs/',
    sourceUrl: 'https://razorpay.com/about/',
    recordType: 'verified',
    founder: {
      fullName: 'Harshil Mathur',
      designation: 'CEO & Co-founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Co-founder and CEO at Razorpay, building digital payment and fintech infrastructure in India.',
      skills: ['Fintech', 'Payments', 'API Design', 'React', 'Node.js', 'Go'],
      sourceUrl: 'https://razorpay.com/about/',
      recordType: 'verified',
    },
  },
  {
    companyName: 'Postman',
    website: 'https://www.postman.com',
    industry: 'Developer Tools / SaaS',
    description:
      'API platform for building, testing, documenting, and collaborating on APIs at scale.',
    location: 'Bengaluru',
    companySize: '1000+',
    careersPage: 'https://www.postman.com/company/careers/',
    sourceUrl: 'https://www.postman.com/company/about-postman/',
    recordType: 'verified',
    founder: {
      fullName: 'Abhinav Asthana',
      designation: 'CEO & Co-founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Co-founder and CEO of Postman; started Postman to simplify API development and collaboration.',
      skills: ['JavaScript', 'Node.js', 'React', 'REST API', 'Developer Tools', 'SaaS'],
      sourceUrl: 'https://www.postman.com/company/about-postman/',
      recordType: 'verified',
    },
  },
  {
    companyName: 'BrowserStack',
    website: 'https://www.browserstack.com',
    industry: 'Developer Tools / SaaS',
    description:
      'Cloud web and mobile testing platform used by engineering teams worldwide to test across real browsers and devices.',
    location: 'Mumbai',
    companySize: '1000+',
    careersPage: 'https://www.browserstack.com/careers',
    sourceUrl: 'https://www.browserstack.com/company',
    recordType: 'verified',
    founder: {
      fullName: 'Ritesh Arora',
      designation: 'CEO & Co-founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Co-founder and CEO of BrowserStack, scaling developer testing infrastructure from Mumbai.',
      skills: ['SaaS', 'Developer Tools', 'JavaScript', 'Docker', 'AWS', 'Testing'],
      sourceUrl: 'https://www.browserstack.com/company',
      recordType: 'verified',
    },
  },
  {
    companyName: 'Zoho',
    website: 'https://www.zoho.com',
    industry: 'SaaS',
    description:
      'Suite of cloud business, productivity, CRM, and enterprise collaboration software engineered in India.',
    location: 'Chennai',
    companySize: '1000+',
    careersPage: 'https://www.zoho.com/careers/',
    sourceUrl: 'https://www.zoho.com/aboutus.html',
    recordType: 'verified',
    founder: {
      fullName: 'Sridhar Vembu',
      designation: 'Co-founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Co-founder of Zoho Corporation, known for long-term software engineering and SaaS product development.',
      skills: ['SaaS', 'Java', 'JavaScript', 'Cloud Software', 'Database Systems'],
      sourceUrl: 'https://www.zoho.com/aboutus.html',
      recordType: 'verified',
    },
  },
  {
    companyName: 'Freshworks',
    website: 'https://www.freshworks.com',
    industry: 'SaaS',
    description:
      'Cloud-based customer experience, IT service management, and CRM software platform.',
    location: 'Chennai',
    companySize: '1000+',
    careersPage: 'https://www.freshworks.com/company/careers/',
    sourceUrl: 'https://www.freshworks.com/company/leadership/',
    recordType: 'verified',
    founder: {
      fullName: 'Girish Mathrubootham',
      designation: 'Founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Founder of Freshworks, pioneering global SaaS products built out of Chennai.',
      skills: ['SaaS', 'CRM', 'Product Management', 'React', 'Ruby', 'AWS'],
      sourceUrl: 'https://www.freshworks.com/company/leadership/',
      recordType: 'verified',
    },
  },
  {
    companyName: 'StackNest Labs (Demo)',
    website: 'https://example.com/stacknest-demo',
    industry: 'SaaS',
    description:
      'Demo startup record representing an early-stage Indian developer productivity SaaS built with MERN and TypeScript.',
    location: 'Bengaluru',
    companySize: '11-50',
    careersPage: 'https://example.com/stacknest-demo/careers',
    sourceUrl: 'demo://founderreach-sample-dataset',
    recordType: 'demo',
    founder: {
      fullName: 'Aarav Kulkarni (Demo)',
      designation: 'Co-founder & CTO',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unverified',
      professionalBackground:
        'Demo profile: Full-stack engineer building developer workflow automation tools for Indian engineering teams.',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript', 'Tailwind CSS'],
      sourceUrl: 'demo://founderreach-sample-dataset',
      recordType: 'demo',
    },
  },
  {
    companyName: 'FinPulse India (Demo)',
    website: 'https://example.com/finpulse-demo',
    industry: 'Fintech',
    description:
      'Demo startup record representing a B2B treasury and GST reconciliation analytics startup in Mumbai.',
    location: 'Mumbai',
    companySize: '11-50',
    careersPage: '',
    sourceUrl: 'demo://founderreach-sample-dataset',
    recordType: 'demo',
    founder: {
      fullName: 'Meera Nair (Demo)',
      designation: 'Founder & CEO',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unverified',
      professionalBackground:
        'Demo profile: Former product lead focused on SMB financial automation and API-first ledger tools.',
      skills: ['Python', 'FastAPI', 'React', 'PostgreSQL', 'REST API', 'Data Analysis'],
      sourceUrl: 'demo://founderreach-sample-dataset',
      recordType: 'demo',
    },
  },
  {
    companyName: 'KisanRoute AI (Demo)',
    website: 'https://example.com/kisanroute-demo',
    industry: 'AI / AgriTech',
    description:
      'Demo startup record representing an agri-supply-chain forecasting startup using open-source ML models.',
    location: 'Hyderabad',
    companySize: '1-10',
    careersPage: '',
    sourceUrl: 'demo://founderreach-sample-dataset',
    recordType: 'demo',
    founder: {
      fullName: 'Rohan Deshmukh (Demo)',
      designation: 'Co-founder',
      linkedinUrl: '',
      email: '',
      emailVerificationStatus: 'unknown',
      professionalBackground:
        'Demo profile: Applied ML engineer working on logistics routing and demand forecasting for regional supply chains.',
      skills: ['Python', 'Machine Learning', 'NLP', 'Docker', 'React', 'MongoDB'],
      sourceUrl: 'demo://founderreach-sample-dataset',
      recordType: 'demo',
    },
  },
];

let seedChecked = false;
let seedInFlight = null;

async function ensureSeedData() {
  if (seedChecked) {
    return { seeded: false };
  }
  if (seedInFlight) {
    return seedInFlight;
  }

  seedInFlight = (async () => {
    const existingCount = await Startup.countDocuments();
    if (existingCount > 0) {
      seedChecked = true;
      return { seeded: false, startupsCount: existingCount };
    }

    let startupsCount = 0;
    let foundersCount = 0;

    for (const item of INITIAL_STARTUPS) {
      const { founder, ...startupData } = item;
      const startup = await Startup.create(startupData);
      startupsCount += 1;

      if (founder) {
        await Founder.create({
          ...founder,
          company: startup.companyName,
          startupId: startup._id,
        });
        foundersCount += 1;
      }
    }

    seedChecked = true;
    console.log(`Seeded ${startupsCount} startups and ${foundersCount} founders.`);
    return { seeded: true, startupsCount, foundersCount };
  })();

  try {
    return await seedInFlight;
  } finally {
    seedInFlight = null;
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const result = await ensureSeedData();
      console.log('Seed result:', result);
      process.exit(0);
    } catch (error) {
      console.error('Seed failed:', error.message);
      process.exit(1);
    }
  })();
}

module.exports = { ensureSeedData, INITIAL_STARTUPS };
