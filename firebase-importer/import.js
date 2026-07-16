const fs = require('fs');
const csv = require('csv-parser');
const admin = require('firebase-admin');

// 1. Initialize Firebase Admin
// Make sure serviceAccountKey.json is in the same folder
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

// 2. Configuration
const TARGET_CITY = 'birmingham';
const RESTAURANT_CSV = 'csv_files/restaurants.csv';
const MENU_CSV = 'csv_files/restaurant-menus.csv';

// Storage
const birminghamRestaurantIds = new Set();
const restaurantsMap = new Map();
const menusMap = new Map();

async function processData() {
  console.log(`🔍 1. Scanning for restaurants in ${TARGET_CITY.toUpperCase()}...`);

  await new Promise((resolve) => {
    fs.createReadStream(RESTAURANT_CSV)
      .pipe(csv())
      .on('data', (row) => {
        // Look for "birmingham" inside the full_address column
        const address = (row.full_address || '').toLowerCase();
        
        if (address.includes(TARGET_CITY)) {
          const restId = row.id;

          birminghamRestaurantIds.add(restId);

          restaurantsMap.set(restId, {
            name: row.name || "Unknown Restaurant",
            category: row.category ? row.category.split(',')[0].trim() : "General", // Use first category as main
            rating: parseFloat(row.score) || 4.5,
            reviews: parseInt(row.ratings) || Math.floor(Math.random() * 500) + 50,
            priceRange: row.price_range || "$$",
            fullAddress: row.full_address,
            zipCode: row.zip_code,
            lat: parseFloat(row.lat) || null,
            lng: parseFloat(row.long) || null,
            // App-specific UI fields we are faking/generating
            deliveryTime: "25-35",
            deliveryFee: 1.99,
            distance: "1.2 mi",
            isOpen: true,
            cuisine: row.category ? row.category.split(',').map(c => c.trim()) : ["American"],
            image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
            featured: Math.random() > 0.8 
          });
        }
      })
      .on('end', resolve);
  });

  console.log(`✅ Found ${birminghamRestaurantIds.size} restaurants in Birmingham!`);
  
  if (birminghamRestaurantIds.size === 0) {
    console.log("❌ No restaurants found. Script stopping.");
    return;
  }

  console.log("🔍 2. Scanning menu dataset for Birmingham items (This might take a minute)...");

  await new Promise((resolve) => {
    fs.createReadStream(MENU_CSV)
      .pipe(csv())
      .on('data', (row) => {
        const restId = row.restaurant_id; 
        
        // ONLY save the item if it belongs to a Birmingham restaurant
        if (birminghamRestaurantIds.has(restId)) {
          if (!menusMap.has(restId)) {
            menusMap.set(restId, []);
          }

          // Clean the price string (e.g., "$12.99" or " 12.99 USD " -> 12.99)
          const cleanPrice = row.price ? parseFloat(row.price.replace(/[^0-9.]/g, '')) : 0;

          menusMap.get(restId).push({
            id: `item_${Math.random().toString(36).substr(2, 9)}`,
            name: row.name || "Unknown Item",
            description: row.description || "",
            price: cleanPrice || Math.floor(Math.random() * 15) + 5,
            category: row.category || "Main",
            // Fake/generated UI fields
            image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80",
            calories: Math.floor(Math.random() * 800) + 200, 
          });
        }
      })
      .on('end', resolve);
  });

  let totalItems = 0;
  menusMap.forEach(items => totalItems += items.length);
  console.log(`✅ Found ${totalItems} menu items for Birmingham restaurants.`);

  console.log("🚀 3. Starting Firebase Upload...");
  await uploadToFirestore();
}

async function uploadToFirestore() {
  let batch = db.batch();
  let operationCount = 0;
  let totalUploaded = 0;

  for (const [restId, restData] of restaurantsMap.entries()) {
    // 1. Add Restaurant to Batch
    const restRef = db.collection('restaurants').doc(restId);
    batch.set(restRef, restData);
    operationCount++;

    // 2. Add Menu Items to Batch
    const menuItems = menusMap.get(restId) || [];
    for (const item of menuItems) {
      const itemRef = restRef.collection('menu').doc(item.id);
      batch.set(itemRef, item);
      operationCount++;

      // Firebase limit is 500 writes per batch
      if (operationCount >= 450) {
        await batch.commit();
        totalUploaded += operationCount;
        console.log(`... Uploaded ${totalUploaded} documents so far`);
        batch = db.batch();
        operationCount = 0;
      }
    }
  }

  // Commit any remaining operations
  if (operationCount > 0) {
    await batch.commit();
    totalUploaded += operationCount;
  }

  console.log(`🎉 Success! Uploaded ${totalUploaded} total documents to Firebase.`);
}

// Start execution
processData();