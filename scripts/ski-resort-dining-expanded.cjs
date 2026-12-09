const spot = (name, location, notes, url) => ({ name, location, notes, url });

module.exports = {
  attitash: [
    spot("The Den", "Bear Peak Base Lodge, Bartlett, NH", "A full-service pub for the part of the group finishing at Bear Peak. Pick this over the main lodge if you're spending the day on that side.", "https://www.attitash.com/explore-the-resort/during-your-stay/dining/the-den.aspx"),
    spot("Ptarmigans Pub", "Attitash Base Lodge, Bartlett, NH", "Slopeside lunch and drinks at the main base, without having to move the van or ski back over to Bear Peak.", "https://www.attitash.com/explore-the-resort/during-your-stay/dining.aspx"),
    spot("Red Parka Steakhouse & Pub", "Route 302, Glen, NH", "A long-running valley pub for steak, burgers and a longer stop. Check the music schedule if you're planning dinner around it.", "https://www.redparkapub.com/")
  ],
  "black-mountain-nh": [
    spot("Shovel Handle Pub", "Black Mountain base, Jackson, NH", "A barn pub with a post-and-beam dining room. The obvious get-together for the group coming off the hill at different times.", "https://www.blackmt.com/shovelhandlepub"),
    spot("Tuckerman's Restaurant & Tavern", "Intervale, NH", "A relaxed dinner stop on the way down the valley, with a full tavern menu rather than a quick slopeside snack.", "https://www.tuckermansrestaurant.com/our-story"),
    spot("Red Parka Steakhouse & Pub", "Glen, NH", "The place to give the evening its own stop if you want pub food and a chance of live music. Check the calendar.", "https://www.redparkapub.com/")
  ],
  bromley: [
    spot("Wild Boar Tavern", "Bromley Base Lodge, Peru, VT", "A slopeside full-service bar for a drink or a meal. Check kitchen hours before planning a weekday lunch around it.", "https://bromley.com/places-to-eat"),
    spot("Johnny Seesaw's", "Route 11, Peru, VT", "A restored roadside lodge with a proper sit-down dinner. Give them a heads-up for a group coming in from the slopes.", "https://www.seesawslodge.com/dining"),
    spot("Depot Street Burgers", "Manchester Center, VT", "An informal burger stop in town for a crew that wants something quick before heading back or checking in.", "https://www.depotstreetburgers.com/")
  ],
  catamount: [
    spot("Fall Line Tavern", "Catamount, slopeside", "Start here for a slopeside drink or lunch. The mountain lists its food options separately, so check the serving schedule.", "https://catamountski.com/the-resort/eat-at-catamount"),
    spot("ButtonBall Barn", "South Egremont, MA", "A restored barn with live shows and a bar. Check the calendar and ticket information; this is a planned evening out, not an automatic walk-in dinner.", "https://www.buttonballbarn.com/"),
    spot("Prairie Whale", "Great Barrington, MA", "A farm-to-table dinner with a bar in town. A good choice for a longer stop on the way home; ask about a table for the whole group.", "https://thefarmnm.com/restaurant-locations/prairie-whale")
  ],
  "jay-peak": [
    spot("Miso Hungry", "Tram Side, Jay Peak, VT", "Warm up with ramen at the mountain instead of committing to a long sit-down lunch. Check the resort schedule for service.", "https://jaypeakresort.com/things-to-do/restaurants-dining/miso-hungry"),
    spot("The Bullwheel Bar", "Stateside Base Lodge, Jay Peak, VT", "Good for a drink with the friends ending their day at Stateside. A different meetup from the Tram Side restaurants.", "https://jaypeakresort.com/things-to-do/restaurants-dining/bullwheel-bar"),
    spot("The Foundry", "Hotel Jay, Tram Side", "A longer meal without heading off property, particularly useful for a crew split between skiing and the Pump House.", "https://jaypeakresort.com/things-to-do/restaurants-dining/foundry")
  ],
  "jiminy-peak": [
    spot("Christiansen's Tavern", "Village Center, Jiminy Peak", "Casual pub food near the ski base. A natural spot to reconvene when the tavern is serving; check the resort's winter schedule first.", "https://www.jiminypeak.com/the-mountain/shopping-dining/winter-dining/"),
    spot("John Harvard's Restaurant & Brewery", "Country Inn, Jiminy Peak", "A sit-down option in the Country Inn, useful when part of the party is checking in or finishing skiing early.", "https://www.jiminypeak.com/the-mountain/shopping-dining/winter-dining/#:~:text=John%20Harvard%E2%80%99s%20Restaurant"),
    spot("Ye Olde Forge", "Lanesborough, MA", "A classic Berkshire tavern known for wings and a long beer list. The off-mountain option if you want one more stop before heading east.", "https://www.yeoldeforge.com/about-us/")
  ],
  killington: [
    spot("The Lookout Tavern", "Killington Access Road, VT", "An easy first stop off the hill for burgers and drinks. A better fit for a full day trip than waiting for a nightclub to open.", "https://www.lookoutvt.com/"),
    spot("The Wobbly Barn", "Killington Access Road, VT", "A longtime steakhouse and nightlife spot. Confirm its current dining and entertainment calendar if you're making it the centerpiece of a weekend.", "https://www.wobblybarn.com/"),
    spot("Pickle Barrel Nightclub", "Killington Access Road, VT", "A late-night live-music and dance stop. The venue invites groups to contact it first; plan this as part of an overnight.", "https://www.picklebarrelnightclub.com/visit")
  ],
  "magic-mountain": [
    spot("Black Line Tavern", "Magic Mountain base, Londonderry, VT", "Seasonal pub menus, Vermont beer and a live-music schedule. Look for a music date instead of assuming every afternoon is the same.", "https://www.magicmtn.com/black-line-tavern"),
    spot("The Red Slate Restaurant", "Upper Pass Lodge, Londonderry, VT", "A second dinner option close to the hill. This makes it easy to keep the evening near the mountain without another long drive.", "https://theredslaterestaurant.com/"),
    spot("Johnny Seesaw's", "Peru, VT", "An inn restaurant in a different setting from the ski-base tavern. Better for dinner with a reservation than a quick drink in boots.", "https://www.seesawslodge.com/dining")
  ],
  "mohawk-mountain": [
    spot("Main Lodge dining", "Mohawk Mountain, Cornwall, CT", "The practical slopeside food stop if you want to keep the day focused on skiing or tubing.", "https://www.mohawkmtn.com/area-dining/dining-in-the-main-lodge/"),
    spot("Pine Lodge", "Mohawk Mountain, Cornwall, CT", "A rustic lodge setting for a planned gathering. Check directly whether it will be serving the public or set aside for an event.", "https://www.mohawkmtn.com/mountain-services/lodge-rental-pine-lodge/"),
    spot("Fife 'n Drum", "Main Street, Kent, CT", "A country-inn restaurant and bar for a sit-down meal away from the ski base. Check seating and music before making it the last stop.", "https://fifendrum.com/restaurant")
  ],
  "mount-abram": [
    spot("Loose Boots Lounge", "Mt. Abram main lodge, Greenwood, ME", "The main-base bar and kitchen. Good for a bite and a drink before leaving rather than waiting for dinner in town.", "https://www.mtabram.com/dining-events/loose-boots-lounge/"),
    spot("Westside Beer Garden", "Westside base, Greenwood, ME", "A weather- and schedule-dependent option on the beginner side; confirm service before counting on it in winter.", "https://www.mtabram.com/dining-events/westside-beer-garden/"),
    spot("Steam Mill Brewing", "Bethel area, ME", "A local brewery with a kitchen. A good off-mountain meal when you're staying nearby or happy to budget another stop.", "https://www.steammillbrew.com/")
  ],
  "mount-snow": [
    spot("Cuzzins Bar & Grill", "Mount Snow Main Base, West Dover, VT", "A classic ski-lodge bar for the first stop after your last run. Meet here if everyone is finishing at the Main Base.", "https://www.mountsnow.com/explore-the-resort/during-your-stay/dining/cuzzins-bar-and-grill"),
    spot("Station Tap Room", "Mount Snow Main Base, West Dover, VT", "Another base-area option for craft beers and food. Check which outlets are open when you go, especially midweek.", "https://www.mountsnow.com/explore-the-resort/about-the-resort/hours-of-operation.aspx"),
    spot("Snow Republic Brewery", "West Dover, VT", "An off-mountain brewery and kitchen for a less hurried stop, especially if you're staying in the valley.", "https://snowrepublicbrewery.com/")
  ],
  okemo: [
    spot("The Loft Tavern", "Clock Tower base, Ludlow, VT", "A go-to slopeside pub for a quick bite after skiing. Specify Clock Tower if the rest of the group is finishing at Jackson Gore.", "https://www.thelofttavern.com/hours"),
    spot("The Killarney", "Ludlow, VT", "An Irish pub in town if you want dinner, a pint and somewhere to sit after the mountain closes.", "https://killarneyludlow.com/contact-location/"),
    spot("Outer Limits Brewing", "Proctorsville, VT", "A taproom and pizza option east of Ludlow for skiers who would rather make après a separate stop.", "https://wavygrape.wixsite.com/outerlimits/visit")
  ],
  "pico-mountain": [
    spot("Last Run Lounge", "Upstairs at Pico Lodge, Mendon, VT", "A timbered lodge pub with a fireplace. A good last stop when you want everyone back together while you're still at the mountain.", "https://picomountain.com/last-run-lounge"),
    spot("The Lookout Tavern", "Killington Access Road, VT", "An off-mountain burger stop east of Pico for people heading back the Boston way.", "https://www.lookoutvt.com/"),
    spot("Apricity Tavern", "Killington, VT", "A separate dinner stop away from the base lodge if you want time for a sit-down meal and a drink.", "https://apricitytavern.com/")
  ],
  "smugglers-notch": [
    spot("Bootleggers' Lounge", "Smugglers' Notch resort village, VT", "A resort-village drinks stop. Check the current schedule and age restrictions for the event you're interested in.", "https://www.smuggs.com/resort-info/hours/"),
    spot("Martell's at the Red Fox", "Jeffersonville, VT", "An off-mountain restaurant and bar with an entertainment calendar. A good second stop on a weekend rather than hurrying back after last chair.", "https://www.martellsredfox.com/about-us")
  ],
  stowe: [
    spot("Tipsy Trout", "Spruce Peak, Stowe, VT", "A slopeside sit-down seafood option. A reservation makes more sense than bringing a big group in unannounced.", "https://www.sprucepeak.com/dine/tipsy-trout/"),
    spot("Idletyme Brewing Company", "Mountain Road, Stowe, VT", "A brewpub and restaurant for a group that wants a meal and local beer away from the base.", "https://idletymebrewing.com/"),
    spot("The Alchemist Brewery", "Cottage Club Road, Stowe, VT", "A brewery stop for fans of Vermont beer, best planned before dinner rather than used as your full meal.", "https://alchemistbeer.com/")
  ],
  stratton: [
    spot("Grizzly's", "Stratton Base Lodge, VT", "A slopeside bar and grill with an après calendar. A quick way to get the group together off the snow.", "https://www.stratton.com/things-to-do/dining/grizzlys-at-the-base-lodge"),
    spot("Mulligan's", "Stratton Village, VT", "An easy full meal steps from the base, without calling the van back to move everyone.", "https://www.stratton.com/things-to-do/dining/mulligans"),
    spot("Bar 802", "Stratton Village, VT", "A village bar and restaurant for a second stop after the slope-side crowd thins.", "https://bar802.com/")
  ],
  sugarbush: [
    spot("Castlerock Pub", "Lincoln Peak base, Warren, VT", "Right at the mountain for a drink or food before you leave. Arrange your final runs at Lincoln Peak if this is the agreed meetup.", "https://www.sugarbush.com/things-to-do/resort-dining/castlerock-pub"),
    spot("Lawson's Finest Liquids", "Waitsfield, VT", "A brewery taproom for the local-beer crowd. Check the taproom hours if you're arriving after a full day of skiing.", "https://www.lawsonsfinest.com/taproom/"),
    spot("The Mad Taco", "Waitsfield, VT", "A casual meal in town when tacos and a quick second stop sound better than a long dinner.", "https://www.themadtaco.com/locations/waitsfield")
  ],
  sugarloaf: [
    spot("Widowmaker", "Upstairs in the Sugarloaf Base Lodge, ME", "A full mountain bar right at the base. Check the music and service schedule for your date.", "https://www.sugarloaf.com/dining/widowmaker"),
    spot("The Rack", "Sugarloaf Access Road, Carrabassett Valley, ME", "Barbecue and a ski-town nightlife atmosphere off the hill. Fits a night in the valley better than a rushed return.", "https://www.racksugarloaf.com/about"),
    spot("Shipyard Brew Haus", "Sugarloaf Inn, slopeside", "A full meal and drinks near the lifts if you're staying nearby and want to skip a drive to dinner.", "https://shipyardbrewhaussugarloaf.com/homepage/")
  ],
  "sunday-river": [
    spot("Foggy Goggle", "South Ridge Lodge, Newry, ME", "The easiest meeting spot for classic Sunday River après if everyone agrees to finish at South Ridge.", "https://www.sundayriver.com/resort-dining/foggy-goggle"),
    spot("Matterhorn Ski Bar", "Sunday River Road, Newry, ME", "Wood-fired pizza and a live-music calendar make this a real second stop, not just somewhere to wait for a ride.", "https://matterhornskibar.com/"),
    spot("Steam Mill Brewing", "Bethel area, ME", "A brewpub meal away from the resort crowds. Good for a Bethel-area overnight or a longer return-day itinerary.", "https://www.steammillbrew.com/")
  ],
  wildcat: [
    spot("Wildcat Pub", "Wildcat Base Lodge, Pinkham Notch, NH", "The simplest post-ski stop when the group finishes together. Check the kitchen hours before counting on a late meal.", "https://www.skiwildcat.com/explore-the-resort/during-your-stay/dining/wildcat-pub.aspx"),
    spot("Tuckerman's Restaurant & Tavern", "Intervale, NH", "A sit-down dinner stop down the valley, where you're not tied to the lift schedule.", "https://www.tuckermansrestaurant.com/our-story"),
    spot("Tuckerman Brewing Company", "Conway, NH", "A brewery with food and its own event schedule. Good for a longer stop once the group is already heading south.", "https://tuckermanbrewing.com/")
  ]
};
