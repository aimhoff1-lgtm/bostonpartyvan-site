const spot = (name, location, notes, url) => ({ name, location, notes, url });

module.exports = {
  ...require("./ski-resort-dining-expanded.cjs"),
  "berkshire-east": [
    spot("Crazy Horse Bar & Grill", "Main Lodge, slopeside", "A sit-down meal upstairs in the lodge, with the base area right outside. The natural stop if friends are finishing their runs at different times.", "https://berkshireeast.com/plan/where-to-eat"),
    spot("The Blue Rock Restaurant & Bar", "Shelburne Falls, MA", "A changing dinner menu overlooking the Deerfield River and Bridge of Flowers. A good stop heading east on Route 2; call first for a big table.", "https://thebluerockrestaurant.com/"),
    spot("Baked", "Deerfield Avenue, Shelburne Falls, MA", "Fresh-baked bread, sandwiches and coffee by the river, with a full bar if you want a drink. A daytime alternative for an early finish, not a dinner stop.", "https://www.bakedshelburnefalls.com/menubakedshelburnefalls")
  ],
  "blue-hills": [
    spot("Trillium Canton", "Royall Street, Canton, MA", "A full kitchen, brewery taps and cocktails rather than a drinks-only taproom. Good for a casual lunch after a short ski or tubing session.", "https://trilliumbrewing.com/pages/canton/"),
    spot("Northern Spy", "Paul Revere Heritage Site, Canton, MA", "Wood-hearth cooking in a historic mill building. This is the sit-down supper option, and the restaurant offers a family-style group meal by arrangement.", "https://www.northernspycanton.com/shared-supper")
  ],
  "bousquet-mountain": [
    spot("Drifters Bar + Restaurant", "At Bousquet, Pittsfield, MA", "A lodge bar and restaurant for the ski and tubing crowds to meet without moving the van. The mountain's quick-service counter is a separate option for a snack.", "https://bousquetmountain.com/drifters/"),
    spot("District Kitchen & Bar", "West Street, downtown Pittsfield, MA", "A proper downtown dinner with a bar and a seasonal menu. A good change of scene after an afternoon on the hill.", "https://district.kitchen/"),
    spot("Methuselah Bar & Lounge", "North Street, Pittsfield, MA", "Seasonal cocktails, an organic and biodynamic wine list, and small plates. Pick this for drinks and snacks downtown rather than a big table in the lodge.", "https://lovepittsfield.com/venue/methuselah-bar-and-lounge/")
  ],
  "bretton-woods": [
    spot("Switchback Grille", "Rosebrook Lodge, at the gondola summit", "A mountain lunch with Presidential Range views on a clear day. The resort's hours list limited lunch service, so check dining and gondola access together.", "https://www.brettonwoods.com/hours/"),
    spot("Stickney's Restaurant", "Omni Mount Washington Resort, NH", "The grand hotel's pub and steakhouse on its patio level. Call before planning dinner here: the hotel recommends reservations and prioritizes hotel guests and club members.", "https://www.omnihotels.com/hotels/bretton-woods-mount-washington/dining/stickneys"),
    spot("Fabyan's Station", "Across from the ski area, Bretton Woods, NH", "Burgers, beers and pub food inside a restored railway depot. More casual than the hotel and no gondola ride required; check which days the station is serving.", "https://www.brettonwoods.com/plan-visit/food-drink/fabyans-station/")
  ],
  "cannon-mountain": [
    spot("Cannonball Pub", "Peabody Base Lodge, slopeside", "Pub food and a full bar at Cannon's main ski base. Good for a bite in boots without making a second stop.", "https://www.cannonmt.com/places-to-eat"),
    spot("Woodstock Inn Brewery", "North Woodstock, NH", "A White Mountains brewpub with house beers and a full kitchen. A southbound dinner stop that can be the second half of the trip.", "https://www.woodstockinnbrewery.com/brew-pub/"),
    spot("The Dutch Treat", "Main Street, Franconia, NH", "A small-town restaurant and sports bar near the north end of the Notch. A good fit for a burger and a drink if you're staying in Franconia rather than heading straight south.", "https://www.visitwhitemountains.com/listing/the-dutch-treat/724/")
  ],
  cranmore: [
    spot("Zip's Pub", "Schneider Square, at Cranmore", "A full bar and kitchen in the base village. An easy place for skiers and tubers to get back together over pub food.", "https://cranmore.com/dining/zips-pub"),
    spot("Flatbread Company", "North Conway, NH", "Wood-fired pies to split after tubing or skiing. A casual dinner for a crew with kids or anyone who'd rather share pizza than sit through a long meal.", "https://flatbreadcompany.com/locations/north-conway-nh/"),
    spot("Moat Mountain Smokehouse & Brewing Co.", "White Mountain Highway, North Conway, NH", "Smoked meats and house beer in a brewpub that feels like a destination on its own. Go here for barbecue and a longer apr\u00e8s stop off the hill.", "https://www.moatmountain.com/appsmokehouse")
  ],
  "crotched-mountain": [
    spot("Onset Pub", "Crotched Mountain base lodge", "The closest spot for food and a drink between afternoon laps or before night skiing. Check pub hours separately from the lifts.", "https://www.crotchedmtn.com/explore-the-resort/during-your-stay/dining/dining-pages/onset-pub.aspx"),
    spot("Harlow's Pub & Restaurant", "School Street, Peterborough, NH", "Pub fries, sandwiches and cocktails in downtown Peterborough. Good for a leisurely stop on the way back through town, especially when there's music.", "https://www.harlowspub.com/")
  ],
  "dartmouth-skiway": [
    spot("Stella's Italian Kitchen", "Main Street, Lyme, NH", "A neighborhood Italian restaurant for an unhurried dinner near the Skiway. A good pick if you want the evening to stay in Lyme.", "https://www.stellaslyme.com/"),
    spot("PINE Restaurant", "Hanover Inn, Hanover, NH", "A more dressed-up dinner and cocktails by the Dartmouth Green. Best for a trip already making time to see Hanover.", "https://www.pineathanoverinn.com/"),
    spot("Lou's Restaurant & Bakery", "South Main Street, Hanover, NH", "A Hanover institution for lunch, coffee and a doughnut from the bakery case. It works after a morning on the hill, but closes too early for dinner.", "https://lousrestaurant.com/")
  ],
  "granite-gorge": [
    spot("Roxbury Bar & Grill", "At Granite Gorge, NH", "The mountain's casual bar and grill welcomes non-skiers too. A natural finish when half the van spent the afternoon on tubes.", "https://granitegorge.com/the-roxbury-bar-grill/"),
    spot("Elm City Brewing Company", "Colony Mill, Keene, NH", "A brewpub with a full kitchen in the old mill. Good for local beer and pub food if the group would rather go into Keene for dinner.", "https://www.elmcitybrewing.com/menu")
  ],
  gunstock: [
    spot("Powder Keg Pub", "Historic Lodge, slopeside", "Brisket tacos, nachos and a full bar at the far end of the great hall. Gunstock offers private group bookings here; don't assume regular midweek service.", "https://www.gunstock.com/winter/dining/"),
    spot("Barrel Bar & Grille", "Stockade Lodge, near Panorama and Ramrod", "A sit-down bar and grill with a horseshoe-shaped bar. Gunstock points night skiers here, so it's the slopeside option to check when you want a later bite.", "https://www.gunstock.com/winter/night-sessions/"),
    spot("Patrick's Pub & Eatery", "Smith Farm Road, Gilford, NH", "An Irish-style pub and full restaurant near the lake. Good for keeping the evening going after you leave the ski base.", "https://www.patrickspub.com/")
  ],
  "king-pine": [
    spot("Pine Cone Caf\u00e9", "King Pine Base Lodge", "Pizza, soups and sandwiches in the lodge. Good for hungry kids or a quick warm-up between a lesson and tubing.", "https://www.kingpine.com/restaurant/"),
    spot("Traditions Restaurant and Tavern", "Purity Spring Resort, East Madison, NH", "An inn dining room and tavern a half-mile from the ski lodge, better for a proper supper than a quick snack. Check which nights it serves dinner.", "https://www.purityspring.com/dine/"),
    spot("Hobbs Tavern & Brewing Company", "West Ossipee, NH", "House beer and comfort food in a country tavern. A good dinner stop if you're taking Route 16 south; the upstairs Hayloft has the pizza, not the tavern downstairs.", "https://hobbsbeer.com/location/hobbs-tavern/")
  ],
  "loon-mountain": [
    spot("Paul Bunyan Room", "Upstairs in the Octagon Lodge, slopeside", "Loon's original apr\u00e8s bar. Meet here after a day spread across the peaks; it's at the gondola base, not South Peak.", "https://www.loonmtn.com/dining/octagon-lodge"),
    spot("Camp III", "Base of North Peak, on-mountain", "Lunch in a log cabin with a view up North Peak. Make this a break between runs, not the group's end-of-day pickup or a dinner reservation.", "https://www.loonmtn.com/dining/camp-III"),
    spot("Black Mtn. Burger Co.", "Main Street, Lincoln, NH", "A burgers-and-beer stop in Lincoln when the group wants dinner off the mountain. Good for a casual finish with friends or family.", "https://blackmtnburger.com/menu")
  ],
  "lost-valley": [
    spot("Lost Valley Brewpub", "At Lost Valley, Auburn, ME", "Craft beer and a full kitchen right at the hill. A warm spot for friends who are done skiing before the rest of the group.", "https://www.lostvalleyski.com/brewpub-auburn-maine/"),
    spot("Gritty McDuff's Auburn Brew Pub", "Main Street, downtown Auburn, ME", "Maine pub food and house ales by the Androscoggin. Choose it when dinner in town sounds better than another round in ski boots.", "https://grittys.com/auburn-brew-pub-menu/"),
    spot("DaVinci's Italian Eatery", "Bates Mill Complex, Lewiston, ME", "Pizza and Italian dinner across the river in a historic textile mill. A full sit-down alternative when the group doesn't want another pub meal.", "https://davinciseatery.com/")
  ],
  mcintyre: [
    spot("Backyard Brewery and Kitchen", "South Mammoth Road, Manchester, NH", "A full kitchen and brewery for burgers, beer-cheese mac and a kids' menu. A relaxed choice for a mixed ski and tubing group.", "https://backyardbrewerynh.com/"),
    spot("The Foundry", "Millyard, Manchester, NH", "Seasonal dinner and drinks in a brick mill overlooking the Merrimack. The sit-down option for a team outing that doesn't end at the hill.", "https://www.foundrynh.com/")
  ],
  "mount-southington": [
    spot("Red Barn", "At the ski base, Plantsville, CT", "A casual food counter in the original farm barn. A good warm-up between night laps rather than a full-service dinner.", "https://mountsouthington.com/dining/dining-and-apres-ski"),
    spot("Kinsmen Brewing + Sauced", "Milldale, Southington, CT", "Thin-crust pizza from the in-house kitchen and brewery taps in a former bolt factory. An easy dinner to split after a night session.", "https://www.kinsmenbrewing.com/home26/the-taproom/"),
    spot("J. Timothy's Taverne", "New Britain Avenue, Plainville, CT", "A stop for the tavern's famous Dirt Wings on the way north. The restaurant only takes limited reservations for 6 to 12, so a full van shouldn't count on one reserved table.", "https://jtimothys.com/")
  ],
  "mount-sunapee": [
    spot("Goosefeathers Pub", "Second floor of Spruce Lodge, slopeside", "The classic stop for a round after Sunbowl. The resort lists Friday through Sunday winter service and weekend music, so don't build a midweek plan around it.", "https://www.mountsunapee.com/explore-the-resort/during-your-stay/dining/goosefeathers.aspx"),
    spot("Salt hill Shanty", "Route 103, Newbury, NH", "Fish and chips and a pint just below the mountain. Check the calendar if your group wants a night with live music.", "https://www.salthillpub.com/locations/salt-hill-shanty/salt-hill-shanty-calendar/"),
    spot("Bubba's Bar & Grille", "Newbury Harbor, NH", "A lakeside-town dinner with seafood chowder, pizzas and a full bar. A good family option if you want a slower finish than the slopeside bar.", "https://www.bubbasbarandgrille.com/")
  ],
  "nashoba-valley": [
    spot("The Outlook Restaurant", "Ski base, Westford, MA", "A restaurant and bar with a view of the ski slopes, good for friends who would rather watch the night skiing from a table. This is not at the separate Littleton tubing entrance.", "https://skinashoba.com/the-outlook-restaurant/"),
    spot("Forge & Vine", "The Groton Inn, Groton, MA", "Wood-fired cooking and seasonal plates for a more deliberate dinner after skiing. Worth reserving when the outing is also a celebration.", "https://forgeandvine.com/"),
    spot("Evviva Trattoria", "Westford, MA", "Pizzas, pasta and a full restaurant menu between the ski trip and the drive home. A quieter family alternative to the slopeside bar; the restaurant asks large parties to call.", "https://www.evvivatrattoria.com/westford")
  ],
  "otis-ridge": [
    spot("The Grouse House", "At the base of Otis Ridge", "A country inn with slopeside drinks and dinner. Weekend lunch service makes it a useful stop for a shorter day, too.", "https://otisridge.com/grouse-house/"),
    spot("Knox Trail Inn", "East Otis, MA", "An East Otis tavern for a casual supper if you want to leave the ski base. The restaurant lists its kitchen hours separately.", "https://www.theknoxtrailinn.com/visit")
  ],
  "pats-peak": [
    spot("Sled Pub", "Main Lodge, slopeside", "The mountain's sit-down pub for chili, drinks and an apr\u00e8s music calendar. For a night-ski trip, check kitchen closing rather than just last chair.", "https://www.patspeak.com/things-to-do/dining/sled-pub/"),
    spot("Daniel's of Henniker", "Main Street, Henniker, NH", "A restaurant and pub overlooking the Contoocook River. A quieter dinner in town if some of the group would rather get out of the lodge.", "https://danielsofhenniker.com/"),
    spot("Henniker Brewing Company", "Centervale Road, Henniker, NH", "A local tasting room for a beer and occasional music. Make it a drinks stop unless the taproom calendar has a food vendor booked.", "https://hennikerbrewing.com/")
  ],
  "pleasant-mountain": [
    spot("Blizzard's Pub", "Main base, slopeside", "Burgers, beer and mountain views, with apr\u00e8s entertainment on select dates. A good finish to a night-ski trip when the schedules line up.", "https://www.pleasantmountain.com/dining/blizzards-pub"),
    spot("The Campfire Grille", "Portland Road, Bridgton, ME", "Family-friendly table service and a bar. The stop for a full meal in Bridgton before the longer ride back to Boston.", "https://thecampfiregrille.com/"),
    spot("The Last Chair", "Main Street, Bridgton, ME", "The former Standard Gastropub now goes by The Last Chair. A downtown stop for smash burgers, barbecue and craft beer, with its own apr\u00e8s crowd.", "https://thelastchair.com/")
  ],
  "powder-ridge": [
    spot("Fire at the Ridge", "Second floor of the base lodge", "Regional plates at the mountain, with the Ridgeside Tavern on the same floor. A sit-down finish for skiers, tubers and friends joining just for dinner.", "https://powderridgepark.com/fire-at-the-ridge/"),
    spot("Celtic Cavern", "Melilli Plaza, Middletown, CT", "A basement gastropub with craft beer and a full food menu. Better for a leisurely dinner in town than a quick stop; it has steps down to the dining room.", "https://www.celticcavern.com/"),
    spot("Apple Barrel at Lyman Orchards", "Reeds Gap Road, Middlefield, CT", "A deli lunch, fresh cider doughnuts and a farm market near the mountain. Especially good after an early tubing session, not after an evening on the slopes.", "https://lymanorchards.com/apple-barrel/")
  ],
  "ragged-mountain": [
    spot("Stone Hearth Bar", "Elmwood Lodge, at Ragged Mountain", "Pizza and drinks upstairs in the Red Barn. The easy place for a group to meet up after splitting between Ragged and Spear.", "https://www.raggedmountainresort.com/dining-stone-hearth-pizza-beer/"),
    spot("The Refinery Restaurant and Market", "Mill Road, Andover, NH", "Smoked meats and comfort food down the road in Andover. A good change of pace if you want dinner after the base area empties out.", "https://www.refinerynh.com/"),
    spot("Flying Goose Brew Pub & Grille", "New London, NH", "House-brewed beer and a full dinner menu, a useful stop for groups heading toward I-89. A meal here works even for friends who aren't coming for the beer.", "https://www.flyinggoose.com/visit/")
  ],
  "saskadena-six": [
    spot("Perley's Pourhouse", "Base lodge, South Pomfret, VT", "Local taps and lodge food right at Saskadena Six. The mountain lists it on ski operating days, so think last-run drink rather than dinner.", "https://www.saskadenasix.com/more/dining"),
    spot("Richardson's Tavern", "Woodstock Inn, Woodstock, VT", "Seasonal Vermont cooking and a bar at the inn on the village green. A dinner reservation that makes a day trip feel more like a weekend away.", "https://www.woodstockinn.com/stay/culinary-experiences/dining/richardsons-tavern"),
    spot("Worthy Kitchen", "Woodstock Road, Woodstock, VT", "A casual dinner with rotating Vermont beers, without a grand-hotel evening. It's closed Mondays and Tuesdays on the posted schedule, and takes dinner reservations.", "https://www.worthyvermont.com/worthy-kitchen/")
  ],
  "ski-bradford": [
    spot("Ski Bradford Lodge Snack Bar", "At the base, Haverhill, MA", "A simple lodge stop for families to warm up between runs. Pick this for a short ski night, not a sit-down dinner.", "https://skibradford.com/faq/"),
    spot("The Hidden Pig", "Washington Street, Haverhill, MA", "A downtown burger-and-beer spot with a dinner menu. Worth adding if the group wants more than a lodge snack before heading back.", "https://thehiddenpig.com/haverhillhome")
  ],
  "ski-butternut": [
    spot("Upper Lodge Cafeteria", "At Ski Butternut, Great Barrington, MA", "The larger of Butternut's lodge cafeterias, good for a warm lunch when some people still want more runs.", "https://skibutternut.com/the-mountain/services/facilities"),
    spot("Barrington Brewery & Restaurant", "Stockbridge Road, Great Barrington, MA", "Brewpub dinner with house beer, cheddar ale soup and chocolate stout cake. A good reason not to point the van straight toward Boston at last chair.", "https://www.barringtonbrewery.net/"),
    spot("The Prairie Whale", "Main Street, Great Barrington, MA", "A seasonal, farm-driven downtown dinner when you want something other than pub food. Call ahead before counting on seating the full van together.", "https://thefarmnm.com/restaurant-locations/prairie-whale")
  ],
  "ski-sundown": [
    spot("The Last Chair", "Base lodge, slopeside", "Ski Sundown's lodge bar for a draft or a cocktail after night laps. The lodge food court is there for those who want a quick meal instead.", "https://skisundown.com/base-facilities/food-bar/"),
    spot("Brewery Legitimus", "Main Street, New Hartford, CT", "A taproom by the Farmington River. It's a good drinks stop; check the food-truck calendar if you're counting on dinner.", "https://www.brewerylegitimus.com/home")
  ],
  "ski-ward": [
    spot("Slopeside Bar & Grill", "At Ski Ward, Shrewsbury, MA", "An easy lunch and drinks stop at the end of a ski-and-tubing half-day. Confirm winter kitchen hours with the hill.", "https://skiward.com/summer/slopeside-bar-grill/"),
    spot("Dean Park Grill & Pizza", "Main Street, Shrewsbury, MA", "A neighborhood pizza place and bar, close enough to add without turning a short family trip into an all-day outing.", "https://deanparkgrillpizza.com/")
  ],
  "tenney-mountain": [
    spot("Backcountry Bar & Grill", "Base lodge, slopeside", "A full restaurant right at the foot of the hill. An easy way to stretch the day if people want to sit down before the drive south.", "https://skitenney.com/dining/"),
    spot("Last Chair Brewery & Restaurant", "Plymouth, NH", "A brewery with pizzas and a Tenney Mountain smash burger on the menu. A good casual dinner after leaving the base.", "https://thelastchairnh.com/food-menu"),
    spot("Foster's Boiler Room", "Common Man Inn, Plymouth, NH", "Cocktails, small plates and comfort food in a former mill boiler room. A more sit-down finish if the group's headed into Plymouth for the evening.", "https://thecmaninnplymouth.com/fosters-boiler-room/")
  ],
  "wachusett-mountain": [
    spot("Coppertop Lounge", "Base lodge, slopeside", "Lodge food and drinks without leaving the mountain. Friends who are done with the lifts can grab a table while the rest ski another lap.", "https://www.wachusett.com/the-mountain/resort-services/food-beverage/"),
    spot("Wachusett Westminster Brew Yard", "State Road East, Westminster, MA", "A taproom with food and Wachusett's own beer. A relaxed brewery stop after a summit day or a shorter session on the hill.", "https://wachusettbrewingcompany.com/Westminster/"),
    spot("The 1761 Old Mill Restaurant", "State Road East, Westminster, MA", "A historic mill beside a pond and waterfall, with table service and a pub. The slower birthday or family dinner option; the restaurant lists Mondays as closed.", "https://www.1761oldmill.com/")
  ],
  "waterville-valley": [
    spot("Freestyle Lounge", "Third floor of the Base Lodge", "Slopeside food and drinks, with live music on selected dates. Good for the whole group to meet without going down to the village.", "https://www.waterville.com/mountain-dining"),
    spot("The Loft Entertainment Lounge", "Upstairs at Town Square, Waterville Valley, NH", "Cocktails and shareable bites in the village. A livelier second stop when there's a show; check the calendar and kitchen hours first.", "https://www.waterville.com/the-loft"),
    spot("Olde Waterville Pizza Co.", "Town Square, Waterville Valley, NH", "Pizza and draft beer in a village sports-bar setting. An easy stop for families or a mixed group that wants a meal in Town Square without a long dinner.", "https://www.waterville.com/valley-dining")
  ],
  "whaleback-mountain": [
    spot("Whaleback Pub", "At Whaleback, Enfield, NH", "An informal lodge pub for a warm-up after night skiing. Pub hours are posted separately, especially around races and private events.", "https://www.whaleback.com/hours-location"),
    spot("Salt hill Pub", "West Park Street, Lebanon, NH", "Irish-American pub food and draft beer by the Lebanon green. Good for a full dinner when the hill's pub isn't serving.", "https://www.salthillpub.com/locations/lebanon/")
  ],
  "yawgoo-valley": [
    spot("Homestead Restaurant & Pub", "South County Trail, Exeter, RI", "A local restaurant and pub with table service, handy for a family dinner after skiing or tubing.", "https://www.homesteadexeter.com/"),
    spot("Tilted Barn Brewery", "Hemsley Place, Exeter, RI", "Farm-brewed beer in a post-and-beam barn. This is the drinks stop; food trucks are scheduled separately, so check before making it dinner.", "https://www.tiltedbarnbrewery.com/"),
    spot("Celestial Caf\u00e9", "South County Trail, Exeter, RI", "A sit-down option for a quieter meal, with seasonal ingredients from local farms and fisheries. More of a dinner plan than a quick taproom stop.", "https://celestialcaferi.com/menus/")
  ]
};
