// AgriHive — Neo4j Seed Data for Spatial Farm Graph
CREATE CONSTRAINT farm_id IF NOT EXISTS FOR (f:Farm) REQUIRE f.id IS UNIQUE;

// Seed Farms with GPS
UNWIND [
  {id: "f_001", owner: "Rajesh Patil", crop: "Cotton", area: 2.5, organic: true, lat: 19.080, lon: 72.880, lang: "mr-IN"},
  {id: "f_002", owner: "Suresh Jadhav", crop: "Soybean", area: 4.0, organic: false, lat: 19.070, lon: 72.890, lang: "mr-IN"},
  {id: "f_003", owner: "Priya Deshpande", crop: "Sugarcane", area: 3.2, organic: true, lat: 19.090, lon: 72.870, lang: "mr-IN"},
  {id: "f_004", owner: "Amit Kulkarni", crop: "Grape", area: 1.8, organic: true, lat: 19.085, lon: 72.875, lang: "mr-IN"},
  {id: "f_005", owner: "Rekha More", crop: "Turmeric", area: 2.0, organic: false, lat: 19.075, lon: 72.885, lang: "mr-IN"},
  {id: "f_006", owner: "Ganesh Shinde", crop: "Onion", area: 5.5, organic: false, lat: 19.095, lon: 72.865, lang: "mr-IN"},
  {id: "f_007", owner: "Lakshmi Patil", crop: "Chili", area: 1.5, organic: true, lat: 19.082, lon: 72.878, lang: "mr-IN"},
  {id: "f_008", owner: "Narayan Desai", crop: "Rice", area: 6.0, organic: false, lat: 19.065, lon: 72.895, lang: "mr-IN"}
] AS farm
CREATE (f:Farm {id: farm.id, owner: farm.owner, crop: farm.crop, area_hectares: farm.area, organic: farm.organic, latitude: farm.lat, longitude: farm.lon, language: farm.lang});

// Create spatial index for proximity queries
CREATE POINT INDEX farm_location IF NOT EXISTS FOR (f:Farm) ON (f.location);

// Create NEIGHBOR relationships based on proximity (< 2km)
MATCH (a:Farm), (b:Farm)
WHERE a.id < b.id AND point.distance(point({latitude: a.latitude, longitude: a.longitude}), point({latitude: b.latitude, longitude: b.longitude})) < 2000
CREATE (a)-[:NEIGHBOR {distance_m: point.distance(point({latitude: a.latitude, longitude: a.longitude}), point({latitude: b.latitude, longitude: b.longitude}))}]->(b);
