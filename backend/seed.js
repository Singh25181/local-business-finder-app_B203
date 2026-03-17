const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Business = require('./models/Business');
const User = require('./models/User');

dotenv.config();

// Overpass API (OpenStreetMap) — completely free, no API key needed
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

// Cities to fetch businesses from (UK & US)
const CITIES = [
  { name: 'London', lat: 51.5074, lng: -0.1278, radius: 3000, country: 'UK' },
  { name: 'Manchester', lat: 53.4808, lng: -2.2426, radius: 2500, country: 'UK' },
  { name: 'Birmingham', lat: 52.4862, lng: -1.8904, radius: 2500, country: 'UK' },
  { name: 'New York', lat: 40.7128, lng: -74.0060, radius: 3000, country: 'US' },
  { name: 'San Francisco', lat: 37.7749, lng: -122.4194, radius: 2500, country: 'US' },
  { name: 'Chicago', lat: 41.8781, lng: -87.6298, radius: 2500, country: 'US' },
];

// Map OSM amenity types to our categories
const AMENITY_TO_CATEGORY = {
  restaurant: 'Restaurant',
  fast_food: 'Restaurant',
  cafe: 'Cafe',
  bar: 'Entertainment',
  pub: 'Entertainment',
  hospital: 'Hospital',
  clinic: 'Hospital',
  pharmacy: 'Pharmacy',
  bank: 'Bank',
  atm: 'Bank',
  school: 'Education',
  university: 'Education',
  library: 'Education',
  cinema: 'Entertainment',
  theatre: 'Entertainment',
  gym: 'Gym',
  fitness_centre: 'Gym',
  hotel: 'Hotel',
  supermarket: 'Grocery',
  marketplace: 'Grocery',
  hairdresser: 'Salon',
  beauty: 'Salon',
};

const SHOP_TO_CATEGORY = {
  supermarket: 'Grocery',
  convenience: 'Grocery',
  mall: 'Shopping',
  department_store: 'Shopping',
  clothes: 'Shopping',
  electronics: 'Shopping',
  books: 'Shopping',
  hairdresser: 'Salon',
  beauty: 'Salon',
  repair: 'Repair',
  car_repair: 'Repair',
  bicycle: 'Repair',
};

// Category-specific placeholder images from Unsplash
const CATEGORY_IMAGES = {
  Restaurant: [
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400',
  ],
  Cafe: [
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400',
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
  ],
  Shopping: [
    'https://images.unsplash.com/photo-1567449303078-57ad995bd329?w=400',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
  ],
  Gym: [
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400',
    'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400',
  ],
  Hospital: [
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400',
    'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=400',
  ],
  Pharmacy: [
    'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=400',
  ],
  Hotel: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400',
  ],
  Bank: [
    'https://images.unsplash.com/photo-1541354329998-f4d9a9f9297f?w=400',
  ],
  Education: [
    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=400',
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400',
  ],
  Entertainment: [
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400',
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400',
  ],
  Grocery: [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400',
    'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400',
  ],
  Salon: [
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
  ],
  Repair: [
    'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400',
  ],
  Other: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400',
  ],
};

function getImage(category) {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Other'];
  return images[Math.floor(Math.random() * images.length)];
}

function generatePhone(country) {
  if (country === 'UK') {
    return `+44 ${Math.floor(1000000000 + Math.random() * 9000000000).toString().replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}`;
  }
  return `+1 (${Math.floor(200 + Math.random() * 800)}) ${Math.floor(200 + Math.random() * 800)}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function generateRating() {
  return parseFloat((2.5 + Math.random() * 2.5).toFixed(1));
}

// Fetch businesses from Overpass API for a given city
async function fetchFromOverpass(city, limit = 35) {
  const query = `
    [out:json][timeout:30];
    (
      node["amenity"~"restaurant|cafe|fast_food|hospital|clinic|pharmacy|bank|school|university|cinema|theatre|pub|bar"](around:${city.radius},${city.lat},${city.lng});
      node["shop"~"supermarket|convenience|mall|department_store|clothes|electronics|hairdresser|beauty"](around:${city.radius},${city.lat},${city.lng});
      node["leisure"~"fitness_centre"](around:${city.radius},${city.lat},${city.lng});
      node["tourism"~"hotel|motel|guest_house"](around:${city.radius},${city.lat},${city.lng});
    );
    out body ${limit};
  `;

  try {
    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
    });

    if (!response.ok) {
      throw new Error(`Overpass API error: ${response.status}`);
    }

    const data = await response.json();
    return data.elements || [];
  } catch (error) {
    console.error(`Failed to fetch from Overpass for ${city.name}:`, error.message);
    return [];
  }
}

// Convert an OSM node to our Business model format
function osmToBusiness(node, city, ownerId) {
  const tags = node.tags || {};
  const name = tags.name || tags['name:en'];
  if (!name) return null;

  // Determine category
  let category = 'Other';
  if (tags.amenity && AMENITY_TO_CATEGORY[tags.amenity]) {
    category = AMENITY_TO_CATEGORY[tags.amenity];
  } else if (tags.shop && SHOP_TO_CATEGORY[tags.shop]) {
    category = SHOP_TO_CATEGORY[tags.shop];
  } else if (tags.leisure === 'fitness_centre') {
    category = 'Gym';
  } else if (tags.tourism === 'hotel' || tags.tourism === 'motel' || tags.tourism === 'guest_house') {
    category = 'Hotel';
  }

  // Build address
  const addrParts = [
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:city'] || city.name,
    tags['addr:postcode'],
    city.country,
  ].filter(Boolean);
  const address = addrParts.length >= 2 ? addrParts.join(', ') : `${city.name}, ${city.country}`;

  // Build description
  const cuisine = tags.cuisine ? ` Serves ${tags.cuisine.replace(/;/g, ', ')}.` : '';
  const typeLabel = tags.amenity || tags.shop || tags.tourism || tags.leisure || 'business';
  const description = tags.description ||
    `${name} is a popular ${typeLabel.replace(/_/g, ' ')} located in ${city.name}.${cuisine} Known for quality service and great atmosphere.`;

  return {
    name: name.substring(0, 100),
    description: description.substring(0, 1000),
    category,
    address,
    phone: tags.phone || tags['contact:phone'] || generatePhone(city.country),
    email: tags.email || tags['contact:email'] || undefined,
    website: tags.website || tags['contact:website'] || undefined,
    image: getImage(category),
    rating: generateRating(),
    location: {
      type: 'Point',
      coordinates: [node.lon, node.lat],
    },
    owner: ownerId,
    openingHours: tags.opening_hours || '9:00 AM - 9:00 PM',
  };
}

// Main seed function
const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await Business.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@localbiz.com',
      password: 'admin123',
      role: 'admin',
    });

    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user',
    });

    console.log('Users created');

    // Fetch businesses from all cities
    const allBusinesses = [];
    for (const city of CITIES) {
      console.log(`Fetching businesses from ${city.name}, ${city.country}...`);
      const nodes = await fetchFromOverpass(city, 40);
      console.log(`  Got ${nodes.length} raw results from Overpass`);

      for (const node of nodes) {
        const biz = osmToBusiness(node, city, adminUser._id);
        if (biz) {
          allBusinesses.push(biz);
        }
      }
      console.log(`  Parsed ${allBusinesses.length} total businesses so far`);

      // Small delay to be polite to the Overpass API
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }

    if (allBusinesses.length === 0) {
      console.log('No businesses fetched from Overpass API. Inserting fallback data...');
      // Fallback hardcoded data in case API is down
      allBusinesses.push(...getFallbackBusinesses(adminUser._id));
    }

    // Insert into MongoDB
    const inserted = await Business.insertMany(allBusinesses);
    console.log(`\n${inserted.length} businesses seeded successfully!`);

    // Summary
    const categories = {};
    inserted.forEach((b) => {
      categories[b.category] = (categories[b.category] || 0) + 1;
    });

    console.log('\n--- Seed Summary ---');
    console.log('Admin login: admin@localbiz.com / admin123');
    console.log('User login:  john@example.com / password123');
    console.log(`Total businesses: ${inserted.length}`);
    console.log('By category:');
    Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .forEach(([cat, count]) => console.log(`  ${cat}: ${count}`));
    console.log('--------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

// Fallback data if Overpass API is unreachable
function getFallbackBusinesses(ownerId) {
  const cities = [
    { name: 'London', lat: 51.5074, lng: -0.1278, country: 'UK' },
    { name: 'New York', lat: 40.7128, lng: -74.006, country: 'US' },
    { name: 'San Francisco', lat: 37.7749, lng: -122.4194, country: 'US' },
  ];

  const templates = [
    { base: 'The Golden Fork', cat: 'Restaurant', desc: 'Fine dining restaurant with international cuisine and award-winning chefs.' },
    { base: 'Brew & Beans', cat: 'Cafe', desc: 'Cozy cafe with specialty coffees, fresh pastries, and a quiet reading corner.' },
    { base: 'City Mall', cat: 'Shopping', desc: 'Multi-story shopping mall with international and local brands, food court.' },
    { base: 'FitLife Gym', cat: 'Gym', desc: 'State-of-the-art fitness center with modern equipment and personal trainers.' },
    { base: 'Metro Hospital', cat: 'Hospital', desc: 'Multi-specialty hospital with 24/7 emergency services and experienced doctors.' },
    { base: 'HealthPlus Pharmacy', cat: 'Pharmacy', desc: 'Well-stocked pharmacy with prescription medicines and health supplements.' },
    { base: 'The Heritage Hotel', cat: 'Hotel', desc: 'Luxury hotel with elegant rooms, rooftop restaurant, and spa facilities.' },
    { base: 'National Bank', cat: 'Bank', desc: 'Full-service bank with savings accounts, loans, ATM, and digital banking.' },
    { base: 'Academy of Learning', cat: 'Education', desc: 'Premier coaching institute for competitive exams and professional development.' },
    { base: 'Starlight Cinema', cat: 'Entertainment', desc: 'Modern multiplex cinema with Dolby Atmos sound and recliner seats.' },
    { base: 'Fresh Mart', cat: 'Grocery', desc: 'Neighbourhood grocery with fresh vegetables, fruits, dairy, and imported food.' },
    { base: 'Glamour Style Salon', cat: 'Salon', desc: 'Unisex salon offering haircuts, styling, facials, and makeup packages.' },
    { base: 'TechFix Repairs', cat: 'Repair', desc: 'Expert repair services for smartphones, laptops, and electronic devices.' },
    { base: 'Riverside Lounge', cat: 'Restaurant', desc: 'Trendy rooftop restaurant with river views, craft cocktails, and live music.' },
    { base: 'Artisan Coffee', cat: 'Cafe', desc: 'Specialty coffee shop with single-origin beans and pour-over brewing.' },
    { base: 'Urban Outfitters', cat: 'Shopping', desc: 'Trendy retail store with casual clothing, home decor, and accessories.' },
    { base: 'CrossFit Studio', cat: 'Gym', desc: 'High-intensity fitness studio with group classes and personal coaching.' },
    { base: 'Community Clinic', cat: 'Hospital', desc: 'Family clinic with general practice, dental, and pediatric services.' },
    { base: 'Grand Hotel', cat: 'Hotel', desc: 'Business hotel with conference rooms, restaurant, and airport shuttle.' },
    { base: 'BookWorm Library', cat: 'Education', desc: 'Community library with extensive collection, study rooms, and events.' },
  ];

  const businesses = [];
  for (const city of cities) {
    for (let i = 0; i < templates.length; i++) {
      const t = templates[i];
      const offset = (Math.random() - 0.5) * 0.03;
      businesses.push({
        name: `${t.base} ${city.name}`,
        description: `${t.desc} Located in the heart of ${city.name}.`,
        category: t.cat,
        address: `${Math.floor(1 + Math.random() * 200)} Main Street, ${city.name}, ${city.country}`,
        phone: generatePhone(city.country),
        image: getImage(t.cat),
        rating: generateRating(),
        location: {
          type: 'Point',
          coordinates: [city.lng + offset, city.lat + (Math.random() - 0.5) * 0.03],
        },
        owner: ownerId,
        openingHours: '9:00 AM - 9:00 PM',
      });
    }
  }
  return businesses;
}

seedData();
