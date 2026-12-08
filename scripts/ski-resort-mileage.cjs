// Road-mile estimates from Boston Common, not a live calculation or a van quote.
// Source: https://www.newenglandtravelplanner.com/outdoor-activities/new-england-skiing/distances-from-boston.html
// Bousquet: https://snowway.app/ski-resorts-near/boston (Logan-area road estimate).
// Powder Ridge: https://megapass.info/from/boston/ (193 km rounded to 120 miles).
const miles = {
  "berkshire-east": 112,
  "blue-hills": 16,
  "bousquet-mountain": 138,
  "bretton-woods": 158,
  "cannon-mountain": 141,
  cranmore: 138,
  "crotched-mountain": 78,
  "dartmouth-skiway": 136,
  "granite-gorge": 110,
  gunstock: 110,
  "king-pine": 122,
  "loon-mountain": 133,
  "lost-valley": 140,
  mcintyre: 55,
  "mount-southington": 121,
  "mount-sunapee": 102,
  "nashoba-valley": 37,
  "otis-ridge": 117,
  "pats-peak": 81,
  "pleasant-mountain": 139,
  "powder-ridge": 120,
  "ragged-mountain": 99,
  "saskadena-six": 144,
  "ski-bradford": 38,
  "ski-butternut": 137,
  "ski-sundown": 125,
  "ski-ward": 36,
  "tenney-mountain": 117,
  "wachusett-mountain": 54,
  "waterville-valley": 129,
  "whaleback-mountain": 120,
  "yawgoo-valley": 75
};

// Only list routes that come in strictly under two hours in the Boston Common
// reference above. These are typical one-way planning times, not live ETAs.
const shortDriveMinutes = {
  "blue-hills": 30,
  "nashoba-valley": 43,
  "ski-bradford": 45,
  "ski-ward": 49,
  mcintyre: 54,
  "wachusett-mountain": 70,
  "pats-peak": 83,
  "yawgoo-valley": 93,
  "crotched-mountain": 93,
  "mount-sunapee": 103,
  "granite-gorge": 111,
  "ragged-mountain": 112,
  gunstock: 114,
  "tenney-mountain": 114,
  "mount-southington": 118
};

module.exports = { miles, shortDriveMinutes };
