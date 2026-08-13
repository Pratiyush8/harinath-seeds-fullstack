import db, { initSchema } from "./db.js";

initSchema();

const CATEGORIES = [
  ["Vegetable Seeds", "🥕"],
  ["Flower Seeds", "🌸"],
  ["Fruit Seeds", "🍉"],
  ["Herb & Spice Seeds", "🌿"],
  ["Grain & Pulses", "🌾"],
  ["Organic Specials", "🌱"]
];

const PRODUCTS = [
  ["Desi Tomato","Vegetable Seeds","Pusa Ruby",50,"g",35,120,"Feb–Mar, Jun–Jul",85,"Classic Indian round tomato, high yield, disease resistant, ideal for home gardens and small farms.","Bestseller"],
  ["Hybrid Brinjal","Vegetable Seeds","Pusa Purple Long",50,"g",42,90,"Jun–Jul, Oct–Nov",80,"Long purple brinjal with excellent taste, resistant to shoot borer, heavy bearer.",""],
  ["Bhindi (Okra)","Vegetable Seeds","Arka Anamika",100,"g",38,150,"Feb–Jun",88,"Tender green pods, quick maturing in 45 days, YVMV virus tolerant variety.",""],
  ["Green Chilli","Vegetable Seeds","Pusa Jwala",25,"g",55,60,"Jan–Mar, Jun–Aug",78,"Hot pungent chillies, high yielding, popular across North India for pickles and masalas.","New"],
  ["Cabbage","Vegetable Seeds","Golden Acre",50,"g",60,45,"Sep–Nov",82,"Compact round heads, cold tolerant, matures in 90 days, great for winter cultivation.",""],
  ["Cauliflower","Vegetable Seeds","Pusa Snowball",50,"g",65,38,"Sep–Oct",80,"Snow white curds, mid-season variety, well suited to plains and hills alike.",""],
  ["Marigold","Flower Seeds","African Tall Orange",10,"g",45,100,"Jun–Jul, Oct–Nov",90,"Vibrant orange blooms, festival favourite, long flowering season, easy to grow.","Bestseller"],
  ["Rose","Flower Seeds","Desi Gulab Mix",10,"g",70,25,"Oct–Dec",65,"Fragrant mixed colour rose seeds for garden borders and cut flower use.",""],
  ["Sunflower","Flower Seeds","Surya Hybrid",50,"g",50,70,"Jan–Mar, Jul–Aug",85,"Tall bright yellow blooms, also grown for edible seeds and oil, pollinator friendly.",""],
  ["Zinnia","Flower Seeds","Rainbow Mix",10,"g",30,80,"Feb–Apr, Jul–Sep",92,"Fast growing colourful annual, blooms in 6 weeks, ideal for pots and beds.","New"],
  ["Watermelon","Fruit Seeds","Sugar Baby",50,"g",48,55,"Jan–Mar",75,"Small sweet round melons with deep red flesh, drought tolerant vines.","Bestseller"],
  ["Papaya","Fruit Seeds","Red Lady",10,"g",95,4,"Feb–Mar, Aug–Sep",70,"Dwarf variety, early fruiting, deep red-orange flesh, high papain content.",""],
  ["Muskmelon","Fruit Seeds","Kharbuja Hybrid",50,"g",52,3,"Jan–Feb",72,"Sweet aromatic melons, netted skin, thrives in warm sandy loam soils.",""],
  ["Coriander (Dhania)","Herb & Spice Seeds","Local Green",100,"g",25,200,"Year round",90,"Dual purpose — grow for leaves or seed, quick 25-day leaf harvest cycle.","Bestseller"],
  ["Fenugreek (Methi)","Herb & Spice Seeds","Desi Methi",100,"g",22,180,"Oct–Feb",88,"Nutritious leafy green also used as spice, tolerant of cool weather.",""],
  ["Tulsi (Holy Basil)","Herb & Spice Seeds","Rama Tulsi",10,"g",40,10,"Mar–Jun",76,"Sacred aromatic herb, medicinal value, perennial in warm climates.",""],
  ["Wheat","Grain & Pulses","HD-2967",1,"kg",65,140,"Nov–Dec",92,"High yielding irrigated wheat variety, rust resistant, suited to Indo-Gangetic plains.",""],
  ["Paddy (Rice)","Grain & Pulses","Swarna",1,"kg",70,130,"Jun–Jul",90,"Medium duration rice variety, widely grown across Eastern India, good grain quality.","Bestseller"],
  ["Mustard","Grain & Pulses","Pusa Bold",500,"g",58,6,"Oct–Nov",84,"Bold seeded oilseed variety, drought hardy, short duration crop.",""],
  ["Organic Moong Dal Seed","Organic Specials","Certified Organic",500,"g",90,50,"Mar–Apr, Jul–Aug",86,"Certified organic green gram seed, chemical-free cultivation, improves soil nitrogen.",""],
  ["Organic Heirloom Tomato","Organic Specials","Desi Heirloom",25,"g",85,8,"Feb–Mar",70,"Rare heirloom variety grown without synthetic inputs, rich traditional flavour.",""]
];

const insertCat = db.prepare("INSERT OR IGNORE INTO categories (name, icon) VALUES (?, ?)");
const catCount = db.prepare("SELECT COUNT(*) AS c FROM categories").get().c;
if (catCount === 0) {
  const tx = db.transaction(() => {
    for (const [name, icon] of CATEGORIES) insertCat.run(name, icon);
  });
  tx();
  console.log(`Seeded ${CATEGORIES.length} categories.`);
} else {
  console.log("Categories already exist, skipping category seed.");
}

const prodCount = db.prepare("SELECT COUNT(*) AS c FROM products").get().c;
if (prodCount === 0) {
  const insertProd = db.prepare(`
    INSERT INTO products (id, name, category, variety, pack_qty, pack_unit, price, stock, sowing_season, germination, description, badge, created_at)
    VALUES (@id, @name, @category, @variety, @pack_qty, @pack_unit, @price, @stock, @sowing_season, @germination, @description, @badge, @created_at)
  `);
  const tx = db.transaction(() => {
    PRODUCTS.forEach((row, i) => {
      insertProd.run({
        id: "HS" + (1000 + i),
        name: row[0], category: row[1], variety: row[2],
        pack_qty: row[3], pack_unit: row[4], price: row[5], stock: row[6],
        sowing_season: row[7], germination: row[8], description: row[9], badge: row[10],
        created_at: Date.now() - i * 10000
      });
    });
  });
  tx();
  console.log(`Seeded ${PRODUCTS.length} products.`);
} else {
  console.log("Products already exist, skipping product seed.");
}

console.log("Seed complete. Database ready at", process.env.DB_PATH || "./harinath.db");
