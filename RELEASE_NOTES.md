# Release Notes

## V1.6.14 - Optional Google Maps Lookup

### Changed
- Enable Google location suggestions and driving mileage when a restricted BPV browser key is configured
- Apply road mileage and driving time without changing the rate formula or requiring Google for an inquiry

## V1.6.13 - Trip Stops and Live Estimates

### Changed
- Suggest common venues and pickup areas without requiring an address match
- Show alternate final drop-off in the main quote form and capture outbound or return stops with optional timing
- Carry an estimate's itinerary into a blank quote form and suggest an editable driving share from estimated mileage and stop time
- Update a calculated estimate as hours change, with larger mobile hour controls and the current total next to them

## V1.6.12 - Photo Viewer

### Changed
- View van photos without leaving the gallery, with swipe navigation, zoom, and a visible close control
- Close the viewer with the browser Back button and keep the previous scroll position
- Reuse the same viewer for homepage photos and future galleries

## V1.6.8 - Winter Trip Forms

### Changed
- Add Holiday Party and Ski Trip to the estimate and inquiry forms
- Select the matching trip from the winter cards or guides, and carry it from the estimate to the inquiry
- Keep route-based pricing and blackout rules unchanged

## V1.6.7 - Van Section Copy

### Changed
- Describe the Sprinter's clean, elegant corporate look and optional pro audio and party lighting, with sound and lighting set to the group's preferences

## V1.6.6 - Sprinter Sound and Lighting

### Changed
- Feature the van's adjustable sound and lighting, including a quiet ride for business groups and a party setup for celebrations
- Highlight rear cargo-door speakers and underglow for parked events where the venue allows

## V1.6.5 - BPV Website Branding

### Changed
- Trace the MOO card lettering into a transparent, horizontal site mark and carry its angled stripes and blue accents into the website
- Use Archivo for headings and keep Space Grotesk for body text and controls
- Lead with Boston Party Van, a simpler introduction, and the original skyline photograph in a full-width homepage hero
- Keep trip options, pricing, inquiry handling, and holiday dates unchanged

## V1.6.4 - Supplied Banner Logo

### Changed
- Replace the old header logo with artwork extracted directly from the supplied MOO front PDF
- Keep the artwork's original lettering, skyline, Sprinter, colors, and proportions
- Use the same mark in the main and guide headers; hide duplicate adjacent wordmarks
- Size the header logo for desktop and mobile without changing hero imagery, content, pricing, or inquiry behavior

## V1.6.3 - Inquiry Conversion and Search Cleanup

### Changed
- Preserve campaign attribution from service guides through the inquiry form, distinguish organic search, and clear stale ad click IDs on a new campaign
- Include first/latest landing pages in owner lead notifications
- Prioritize quote and estimate actions on mobile; close navigation after selection and keep the action bar out of the form
- Add contact autofill, phone requirements for requested calls/texts, duplicate-submit protection, bounded request timeouts, and an email fallback on failure
- Track submission errors without customer names, emails, or itinerary details
- Replace immediate-service promises with inquiry and availability-confirmation wording while the vehicle inspection is pending
- Expand the sporting-event guide with Gillette route, parking, and return-planning details linked to the stadium
- Preload the existing skyline image and remove ineligible self-serving rating markup while preserving visible reviews
- Preserve core branding, photos, pricing, trip choices, archived deals, and holiday blackout dates

## V1.6.2 - Winter Trip Highlights

### Changed
- Give the two winter cards activity imagery, seasonal accents, itinerary cues, and clear links to the existing inquiry form
- Add four verified 2026 holiday events with official schedule links, dates, and admission/availability notes
- Add the event ideas to the winter guide while preserving the original homepage branding and skyline cover
- Keep pricing, form behavior, special-deal archiving, and the December 25-January 4 blackout unchanged

## V1.6.1 - Restore Boston Party Van Branding

### Changed
- Restore the original homepage headline, skyline cover, navigation, quick actions, and standard inquiry flow
- Limit the seasonal promotion to a small booking banner and two compact winter cards before the normal Trip Menu
- Remove the separate Christmas-party category and seasonal inquiry presets
- Keep van photos in the vehicle section and gallery, with the interior collapsed by default
- Remove the van-photo covers from seasonal search guides
- Preserve immediate availability, the holiday blackout, archived deals, and regular pricing

## V1.6.0 - New Van and Holiday Bookings

### Changed
- Show immediate availability and remove the 30-day affiliate warning
- Preserve the December 25, 2026-January 4, 2027 blackout, including multi-day overlaps
- Feature the owner's actual 14-passenger Sprinter, with a separate driver seat
- Add holiday-party, Christmas-lights, and holiday-night inquiry presets
- Promote holiday parties, Christmas parties, ski trips, and winter outings through four seasonal cards and three dedicated, internally linked service guides
- Add service, breadcrumb, and matching FAQ structured data, descriptive titles, canonical URLs, social previews, and sitemap entries for the new guides
- Highlight ski and snowboard storage and retain the full-load confirmation step
- Clean the requested pavement marking and background signs from the lead exterior photo
- Replace the placeholder photo page with six exterior/interior photographs, identifying retouched images
- Replace older vehicle imagery on the homepage and related vehicle/service pages
- Keep special deals archived and regular pricing unchanged

## V1.5.14 - Inquiry Availability and Holiday Blackout

### Changed
- Extend the affiliate-assistance notice to trips less than 30 calendar days away
- Block inquiry submission for December 25, 2026 through January 4, 2027, inclusive
- Block multi-day service that overlaps the holiday closure and restore submission when dates are corrected
- Include the archived special deals and their paused estimator promotions

## V1.5.13 (Draft) - Short-Notice Inquiry Warning

### Changed
- Show a limited-availability notice below the inquiry date for trips less than seven calendar days away, inviting visitors to submit an inquiry for possible affiliate assistance without prompting a call
- Keep short-notice inquiries available without blocking submission
- Use Boston's calendar date for the warning and earliest selectable date, including near midnight and daylight-saving changes
- Hide the notice when the date is cleared, moved at least seven days ahead, or reset after submission

## V1.5.12 (Draft) - Archive Special Deals

### Changed
- Paused the four homepage deal cards while retaining their content for restoration
- Disabled related promotional estimator pricing, bonus messages and quote presets
- Removed deal references from the visible FAQ and matching structured data
- Kept standard trip choices and ongoing shuttle volume pricing unchanged

### Test Checklist
- Deals remain absent on desktop, mobile and with JavaScript disabled
- Airport, sporting-event and wedding estimates use standard planning ranges
- Old promotional links cannot populate a special offer in the quote form
- Standard trip links and shuttle volume pricing still work
- Restoring the flag restores the cards, special pricing and quote presets together

## V1.5.11 (Draft) - Complete Funnel Tracking

### Changed
- Extended Google Analytics and Google Ads tracking across every trip guide and search landing page
- Preserved owner-testing exclusions when browsing beyond the homepage
- Added separate tracking for phone-link clicks and quote-link clicks
- Refreshed the shared script version so visitors receive the updated tracking immediately

### Test Checklist
- Homepage, trip guides, and search landing pages load without console errors
- Owner-testing mode suppresses analytics throughout the site
- Quote links report as quote contact clicks and phone links report as phone contact clicks
- Existing estimator and successful quote-submission conversion events remain unchanged

## V1.5.10 (Draft) - Shuttle Volume Pricing

### Changed
- Renamed the estimator and quote option to `Shuttle Van Service / Hire` for a direct match
- Added automatic shuttle base-rate discounts: 10% at 16 hours, 15% at 20 hours, and 20% at 40 or more hours
- Added transparent 8-, 16-, 20-, and 40-hour examples to the shuttle service page
- Made shuttle service-page estimate links preselect the correct estimator trip type

### Test Checklist
- 8 reserved hours estimates at `$1,400`
- 16 reserved hours estimates at `$2,520` after 10% off
- 20 reserved hours estimates at `$2,975` after 15% off
- 40 reserved hours estimates at `$5,600` after 20% off
- Shuttle service-page estimate links preselect `Shuttle Van Service / Hire`

## V1.5.9 (Draft) - Shuttle Van for Hire

### Changed
- Added Shuttle Van for Hire as a major Trip Menu offering for corporate, private, nonprofit, institutional, municipal, and public-sector requests
- Added a dedicated search page for Boston shuttle van service, office-to-office routes, recurring schedules, and contract or bid requests
- Added single-day, multi-day, weekly, monthly, and ongoing service terms to shuttle estimating and quote intake
- Added a transparent shuttle base rate of `$175 per reserved service hour` for the van and dedicated driver
- Added shuttle-specific structured service, pricing, audience, vehicle, and FAQ information
- Reworked the small-group capacity examples into a concise bullet while preserving an exact 10-person answer
- Added the shuttle page to the sitemap and linked it from the Trip Menu, route directory, and footer

### Test Checklist
- Shuttle Van for Hire appears in the Trip Menu and opens the correct service page
- Estimator shows the shuttle term selector and calculates exactly `$175 × reserved hours`
- Weekly and monthly estimate terms accept total reserved service hours beyond one day
- Quote form shows and requires shuttle term and expected schedule fields
- Homepage and shuttle page structured data are valid
- Small-group page no longer uses the 6, 8, 10, 12, 14 phrase as paragraph copy

## V1.5.8 (Draft) - Small-Group Search Visibility

### Changed
- Repositioned the homepage around private Boston group transportation for up to 14 guests
- Added clear homepage links to a dedicated 6–14 passenger transportation page without adding another navigation tab
- Added a direct landing page for people searching for a party bus or private ride for 6, 8, 10, 12, or 14 people
- Added small-group, vehicle, service-area, FAQ, review, and business contact information for search systems
- Restored the public business phone number and added `bostonpartyvan@gmail.com` as the public business email
- Added the new landing page to the sitemap

### Test Checklist
- Homepage headline immediately states Boston, private group transportation, and capacity up to 14
- Homepage hero, fleet section, and footer link to the new small-group page
- The new page directly answers both 10-person and 6–14-person transportation searches
- Phone and business email links work on the homepage and new landing page
- New landing page appears in the sitemap and has matching canonical and structured data URLs

## V1.5.4 (Draft) - Trip Menu Guide Cleanup

### Changed
- Kept the persistent on-page version badge and bumped it to `V1.5.4`
- Standardized public capacity copy to `Up to 14 guests`
- Removed the repetitive homepage destination-guide grid
- Added a `View guide` link inside each matching expanded Trip Menu card
- Updated desktop, quick-action, and mobile navigation to point visitors to the Trip Menu
- Replaced the two-vehicle fleet examples with a committed Mercedes-Benz Sprinter 2500 High Roof offering
- Added a new dedicated Mercedes Sprinter fleet image and removed the duplicate Ford van asset
- Added a collapsible interior-seating image to the Mercedes Sprinter vehicle card
- Updated the corporate guide to use the same Mercedes Sprinter image
- Added a Boston Bar Crawl Trip Menu option with curated local-route messaging
- Replaced the remaining White Mountains and corporate Trip Menu gradient backgrounds with dedicated images
- Renamed the fleet navigation and hero action to reflect the single committed ride
- Introduced Boston Party Van in the homepage hero as Boston's newest group transportation company
- Consolidated the header quote actions into one `Request a Quote` CTA
- Added an Island Ferry Transfer menu option for Martha's Vineyard and Nantucket via Woods Hole or Hyannis
- Expanded the FAQ with founder/driver, vehicle, multi-day itinerary, and island ferry planning details
- Replaced the chip-style service footprint with a route-specific destination directory after the quote form
- Added a family-friendly, non-alcoholic `Family Day Out` Trip Menu route with field-trip and family-outing planning options
- Added White Stadium and Boston Legacy FC coverage to sporting-event copy, structured data, and the sporting-event guide
- Updated the estimator so same-day Island Ferry Transfers receive a planning range; multi-day roundtrip transport and stay-on-island services receive a custom quote
- Added itinerary-gap consideration to the estimator without exposing a public rate formula
- Strengthened mobile hero and Trip Menu image overlays, removed washed-out mobile background effects, and disabled mobile fade-ins so iPhone text stays readable
- Reworked the phone Trip Menu into a compact two-column grid that expands one selected route across both columns
- Added Estimate to the header menu so the mobile navigation includes every primary action
- Reduced phone content gutters and the on-page version label footprint to improve mobile alignment
- Offset every anchored phone section so menu and action links land with their headings fully visible
- Reordered homepage quick actions around the decision flow from trip ideas to rough estimate to personalized quote
- Simplified the hero quote panel to its trip highlights and moved quote-planning context into the FAQ
- Removed duplicate hero highlights and placed the post-submit booking map directly after the quote form
- Added a Why Us? navigation link after Your Ride and reordered the homepage to end with the route directory and FAQ
- Removed redundant hero actions and constrained phone form controls to prevent horizontal page scrolling
- Limited stay-on-island service in the estimator to Island Ferry Transfer selections
- Added Family Day Out, Island Ferry Transfer, Boston Bar Crawl, and Boston Night Loop guides so every Trip Menu route now has a matching guide
- Updated guide navigation to return to the active Trip Menu section

### Test Checklist
- Version badge shows `V1.5.4` in the top-left corner
- All 12 homepage guide links are visible only when their matching Trip Menu card is expanded
- Every `View guide` link opens the correct guide page
- No homepage navigation link targets the removed destination-guide section
- Homepage fleet area shows one Mercedes-Benz Sprinter 2500 High Roof vehicle card
- Fleet interior seating photo remains hidden until its right-side caret is opened
- Bar Crawl, Mountain Weekend Run, and Team Offsite Transit each show their dedicated menu image
- Every Trip Menu route appears in the destination directory with relevant example stops
- Family Day Out appears in the Trip Menu, estimator, quote form, FAQ, and destination directory
- White Stadium and Boston Legacy FC appear in sporting-event destination and guide coverage
- Estimator gives same-day Island Ferry Transfers a planning range and sends multi-day or stay-on-island services to the quote form
- Island Ferry Transfer clearly states drop-off and same-day pickup only in the estimator
- All 12 Trip Menu guide pages are in the sitemap and return visitors to the Trip Menu

## V1.5.3 (Draft) - Privacy Update

### Changed
- Removed the owner phone number and email address from all public pages and structured data
- Replaced call/text CTAs with quote form, estimator, and route guide links
- Removed the personal-email fallback and activation-address text from `script.js`
- Updated guide headers, hero actions, and footers to use the secure quote form
- Bumped the homepage version badge to `V1.5.3`

### Test Checklist
- No personal phone number or email address appears in repository source or public HTML
- Homepage and guide CTAs lead to the quote form, estimator, routes, or trip menu
- Quote form still submits through the configured private FormSubmit endpoint
- Mobile action bar contains Quote, Estimate, and Guides actions

## V1.5.2 (Draft) - Pending Push

### Version Status
- Live site remains `V1.5.1`
- This bundle is the next candidate release: `V1.5.2`
- On-page version badge bumped to `V1.5.2`

### Changed
- Bumped the top-left on-page version badge to `V1.5.2`
- Replaced the old skyline image with the new generated skyline asset:
  - New asset: `assets/images/boston-skyline-river-dusk.webp`
  - Updated homepage hero, social preview image references, local route package image, and White Mountains guide image references
- Added Worker-level apex-to-www redirect handling:
  - `bostonpartyvan.com` -> `www.bostonpartyvan.com` (301)
  - Static assets continue to be served through the `ASSETS` binding
- Added `.assetsignore` so Worker deployment metadata is not served as public static content
- Added GA4 event plumbing in `script.js` (disabled until a GA4 ID is added):
  - Config location: `SITE_CONFIG.ga4MeasurementId`
  - Tracks `contact_click` for call/text/get-pricing links
  - Tracks `estimate_calculated` on estimator submit
  - Tracks `generate_lead` after successful quote-form submission
- Loaded shared `script.js` on all guide pages so contact-click tracking works site-wide
- Updated `README.md` with:
  - Canonical redirect behavior
  - GA4 setup steps and test checklist
- Updated `PRODUCT_BACKLOG.md` with canonicalization progress tracking

### Test Checklist
- `https://bostonpartyvan.com/...` returns `301` to `https://www.bostonpartyvan.com/...`
- `https://www.bostonpartyvan.com/...` remains reachable
- Old skyline image file is deleted and no site files reference it
- Homepage hero uses `assets/images/boston-skyline-river-dusk.webp`
- Call links fire `contact_click` (when GA4 ID is set)
- Text links fire `contact_click` (when GA4 ID is set)
- `Get Pricing` links fire `contact_click` (when GA4 ID is set)
- Estimator submit fires `estimate_calculated` (when GA4 ID is set)
- Successful quote submission fires `generate_lead` (when GA4 ID is set)
- All guide pages load with no JS errors and include `../../script.js`
- Version badge shows `V1.5.2` in top-left

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.5.1 - 2026-04-28

### Changed
- On-page version badge bumped to `V1.5.1`
- Completed canonical-domain SEO host switch from `workers.dev` to `.com`:
  - Updated homepage canonical, Open Graph URL/image host references, and JSON-LD `@id`/`url` links
  - Updated all `/guides/` page canonical + Open Graph + JSON-LD provider URL references
  - Updated `robots.txt` sitemap URL to `https://www.bostonpartyvan.com/sitemap.xml`
  - Updated all `sitemap.xml` `<loc>` URLs to `https://www.bostonpartyvan.com/...`

### Test Checklist
- Version badge shows `V1.5.1` in top-left
- View-source on homepage shows canonical URL as `https://www.bostonpartyvan.com/`
- `https://www.bostonpartyvan.com/robots.txt` shows `.com` sitemap URL
- `https://www.bostonpartyvan.com/sitemap.xml` lists only `.com` URLs
- Opening any guide page shows canonical and `og:url` on `.com` host

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.5 - 2026-04-28

### Changed
- On-page version badge bumped to `V1.5`
- Added high-visibility `Quick actions` strip near the top of the homepage for direct contact and quote actions
- Added `Why groups book us` trust section with no testimonial claims:
  - Transparent sourcing language
  - One-driver/one-plan route operations
  - Route-first quoting clarity
  - Group logistics support positioning
- Upgraded mobile CTA bar from 2 actions to 3 actions:
  - `Call`
  - `Text`
  - `Get Pricing`
- Added lead-source tracking fields to the quote form and submit payload:
  - `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
  - First landing page, referrer, submit page, first-seen timestamp, last-touch timestamp
  - Derived lead source summary (for example, `google / cpc | spring-campaign`)
- Added client-side attribution persistence:
  - Stores first-touch/last-touch context in browser storage
  - Reuses source data when users navigate around before submitting
- Added tracking data to both:
  - FormSubmit AJAX payload
  - Email fallback (`mailto`) body
- Improved quote form status UX:
  - Distinct sending/success/error state classes
  - Success message now includes response-time expectation
- Added low-priority domain canonicalization polish item to backlog:
  - `PRODUCT_BACKLOG.md`

### Test Checklist
- Version badge shows `V1.5` in top-left
- New top `Quick actions` strip is visible and all three cards are clickable
- Direct contact actions open their intended destinations
- `Get pricing` scrolls to quote form
- New `Why groups book us` section appears with 4 trust cards
- Mobile sticky CTA bar shows 3 buttons: `Call`, `Text`, `Get Pricing`
- Quote form still validates phone when preferred contact is `Text me first`
- Quote form success message includes expected response time text
- If submission fails, fallback `Send via email instead` link still appears
- Submitted lead includes UTM/source fields in inbox (when URL includes UTM params)
- Submitted lead still includes sensible source summary for direct visits
- Existing package cards, estimator, and FAQ interactions still function

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.4 - 2026-04-28

### Changed
- On-page version badge bumped to `V1.4`
- Quote form phone validation is now conditional:
  - `Phone` remains optional by default
  - If preferred contact method is `Text me first`, `Phone` becomes required
- Added dynamic inline hint text:
  - `Phone (optional)` by default
  - Changes to `Phone (required for text)` when text preference is selected
- Header brand now uses uploaded logo asset:
  - Added `assets/images/PartyvanLogo.jpeg` in nav brand area
  - Added responsive logo sizing and styling for desktop/mobile
- Hero splash now uses your uploaded skyline image:
  - Hero background points to the current skyline image asset
  - Added readability overlay so headline/buttons remain clear over photo
- Replaced static trip-template cards with interactive package gallery:
  - Added click-to-expand cards with text-over-image treatment and animated flare
  - Added package categories: Sporting Events, Golf Trips, Cape Trips, Weddings,
    Bachelor/Bachelorette, Concert Nights, and Local City Loops
  - Wired real image backgrounds for:
    - `assets/images/td-garden-exterior.jpg` (sporting events)
    - Current skyline image asset (Cape + local)
  - Added one-open-at-a-time expand/collapse behavior with updated CTA text
- Fleet section repositioned to a sourced-vehicle model:
  - Updated language to `Potential fleet` and clarified that final assignment
    depends on route/date availability
  - Added uploaded example-vehicle photos:
    - `assets/images/MBenzSprinter14PAX-Exterior0.jpg`
    - `assets/images/ford-van.webp`
  - Removed hard-assigned fleet promise style in favor of flexible sourcing language
- Package image map expanded with your new uploads:
  - `assets/images/golfgroup.jpg` now powers Golf Trips card
  - `assets/images/cape.png` now powers Cape Trips card
  - Added new Weddings package card using `assets/images/weddings.jpg`
- Merged `Trip menu` and `Packages` into one unified section:
  - Removed the separate `Popular packages` block to avoid repetition
  - Kept interactive package cards and moved them directly into the Trip menu area
  - Added concise helper line guiding users to open package cards for route examples
- Package card interaction refined:
  - Clicking anywhere on a package card (not just text/button area) now toggles expand/collapse
  - Expanded package cards now grow by approximately 50% for stronger visual focus
- Package card sizing made responsive-safe across devices:
  - Switched to standardized `min-height` sizing with `clamp()` values
  - Kept a consistent collapsed footprint while allowing safer expansion on smaller screens
  - Increased detail panel max height to reduce text clipping risk on iPhone
- Golf + Cape builder moved out of the top of Trip menu:
  - Removed the featured Golf + Cape block from above package cards
  - Removed the standalone `Featured route flow` section per latest direction
- Added remaining package photography:
  - `assets/images/showtime.jpg` now powers the `Showtime Shuttle` card
  - `assets/images/nightlife.jpg` now powers the `Bachelor / bachelorette` card
- Added new event offerings:
  - New package card: `White Mountains / Northern NH` (`Mountain Weekend Run`)
  - New package card: `Corporate outings` (`Team Offsite Transit`)
  - Estimator `Trip type` now includes `White Mountains / Northern NH`
  - Quote form `Event type` now includes `White Mountains / Northern NH`
  - Updated labels to `Corporate Outing` in estimator and quote flow
  - Service footprint now explicitly includes `White Mountains / Northern NH`
- Hero tone shifted to a driver-first, non-party theme:
  - Headline updated to `Leave the driving to us.`
  - Hero support copy reframed around reliable transportation
  - Primary CTA updated to `Plan Your Trip`
- Pre-domain SEO foundation added:
  - Updated homepage `<title>` and `<meta name="description">` to target Boston
    group transportation and route intent
  - Added canonical URL, robots meta, Open Graph tags, and Twitter card tags
  - Improved internal nav anchor label (`Trip Menu`) and key fleet image alt text
  - Added `robots.txt` and `sitemap.xml` for crawler discovery
- Structured data added in JSON-LD:
  - `LocalBusiness` with service areas and contact info
  - `Service` offer catalog for key route/event offerings
  - `FAQPage` schema matching the on-page FAQ entries
- Added a new homepage `Popular destination guides` section with internal links for
  high-intent route/service queries
- Added eight dedicated SEO landing pages under `/guides/`:
  - `boston-sporting-event-transportation`
  - `boston-concert-night-transportation`
  - `boston-to-cape-cod-group-transportation`
  - `boston-golf-outing-transportation`
  - `white-mountains-northern-nh-transportation`
  - `boston-wedding-shuttle-service`
  - `boston-corporate-outing-transportation`
  - `bachelor-bachelorette-party-transportation-boston`
- Added shared guide styling file: `guides/guides.css`
- Expanded homepage service footprint with key search destinations and venues:
  `TD Garden`, `Fenway Park`, `Gillette Stadium`, `Seaport District`,
  `Back Bay`, `Logan Airport`, and `Cape Cod`
- Expanded `sitemap.xml` to include all new guide pages for crawler discovery

### Test Checklist
- Version badge shows `V1.4` in top-left
- With preferred contact = `Call me first` or `Email me first`, form submits with phone blank
- With preferred contact = `Text me first`, blank phone shows validation error
- Entering a phone number with `Text me first` allows submission
- Header shows your uploaded Party Van logo next to brand text
- Hero/splash section shows skyline photo behind the headline content
- Trip menu now includes nine interactive package cards
- Clicking a package expands its details, and clicking it again collapses it
- Opening one package closes the others automatically
- Sporting Events card uses TD Garden image background
- Fleet section heading reads `Potential fleet` and includes availability disclaimer
- Fleet cards show your two uploaded van photos as example vehicles
- Golf Trips package uses the uploaded golf group photo
- Cape Trips package uses the uploaded Cape harbor photo
- Weddings package appears and expands like the other package cards
- Only one section now covers both trip menu and package cards (no redundant second section)
- Clicking any area of a package image/card toggles the card details
- Expanded package cards visibly grow by about 50%
- Package card text remains visible without clipping on narrow mobile widths
- Trip menu now starts directly with the package cards (no Golf + Cape block above)
- No separate `Featured route flow` section appears on the page
- `Showtime Shuttle` card now shows the uploaded showtime photo
- `Bachelor / bachelorette` card now shows the uploaded nightlife photo
- `White Mountains / Northern NH` package card appears and expands correctly
- `Corporate outings` package card appears and expands correctly
- Estimator includes `White Mountains / Northern NH` and `Corporate Outing`
- Quote form event type includes `White Mountains / Northern NH` and `Corporate Outing`
- Hero heading reads `Leave the driving to us.`
- Hero CTA reads `Plan Your Trip`
- Main nav includes new `Destinations` link
- Homepage shows `Popular destination guides` section with 8 clickable guide cards
- Each guide page loads with unique title/meta and links back to homepage quote form
- `guides/guides.css` loads correctly on all guide pages
- View-source/head contains canonical URL + Open Graph/Twitter meta tags
- View-source includes JSON-LD for `LocalBusiness`, `Service`, and `FAQPage`
- `/robots.txt` is accessible and includes the sitemap URL
- `/sitemap.xml` is accessible and includes homepage + all guide URLs

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.3 - 2026-04-27

### Changed
- On-page version badge bumped to `V1.3`
- Quote intake field updated from required `Phone` to `Phone (optional)`

### Test Checklist
- Version badge shows `V1.3` in top-left
- Quote form can submit successfully without entering a phone number

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.2 - 2026-04-27

### Changed
- Quote-request destination moved to the private booking inbox
- Footer contact destination updated
- On-page version badge bumped to `V1.2`
- Hero headline tightened to: `Skip the commute. Start the party.`
- Completed originality scrub to remove derivative-feel artifacts:
  - Replaced promo-style hero card with neutral quote-explanation card
  - Rewrote service section copy and headings
  - Replaced explicit hourly fleet pricing with `Custom quote`
  - Removed customer-testimonial language and replaced it with neutral trip-planning content
  - Adjusted top-strip and footer claim language to safer neutral wording
- Structural uniqueness pass (layout-level, not only copy):
  - Replaced standard 4-card services grid with a custom `Trip menu` layout
    (one spotlight panel + stacked service tiles)
  - Replaced generic 3-step cards with a `Booking map` operations board
    using four step rows and route-planning language
- Added mobile-only sticky action bar with:
  - Direct contact action
  - `Get Pricing` quick-jump button
- Removed quote-style testimonial/blockquote markup entirely and replaced it with
  neutral `Trip templates` cards (non-customer content)
- Expanded local offer mix across the site:
  - Added `Golf Outings`, `Cape Cod Trips`, and `Local Day Routes` to services
  - Updated trip templates to Golf Day Circuit, Cape Escape Route, and Boston Local Loop
  - Added estimator trip types: `Golf Outing`, `Cape Cod Trip`, `Local Day Route`
  - Added FAQ entry for golf and Cape trips
  - Expanded service footprint list with Salem, Foxborough, Plymouth, and Hyannis
- Added bachelor/bachelorette offerings across booking flow:
  - Added `Bachelor / Bachelorette` to service tiles
  - Added `Bachelor/Bachelorette` option to estimator trip type
  - Added `Bachelor/Bachelorette Night Plan` trip template
  - Added quote form event types: `Bachelor Party` and `Bachelorette Party`
  - Added FAQ entry for bachelor/bachelorette routes
- Intake form now sends directly to inbox via FormSubmit AJAX endpoint
  (`https://formsubmit.co/ajax/902c76a22ec98900ac487ed64bc69c35`) with:
  - Loading/sending UI state
  - Error handling and fallback mailto link
  - Hidden honeypot field for basic spam reduction
  - First-submit activation handling with user-friendly prompt

### Test Checklist
- Version badge shows `V1.2` in top-left
- Footer contact information displays correctly
- Submitting the quote form opens a pre-addressed email draft
- Hero headline reads `Skip the commute. Start the party.`
- Hero card now says `How We Build Your Quote` (no weekend discount promo)
- Fleet cards show `Custom quote` instead of fixed hourly prices
- Section title reads `Trip templates` with non-customer route structures
- Services section now uses spotlight + tile layout (no simple 4-card template)
- Booking process section now reads `Booking map` with four rows (Step 01-04)
- No “what customers say” section exists; replaced with non-testimonial `Trip templates`
- On mobile widths, sticky bottom bar appears with call + pricing actions
- Services stack includes golf, Cape, and local route offerings
- Estimator dropdown includes Golf Outing, Cape Cod Trip, and Local Day Route
- FAQ includes “Do you offer golf outings and Cape trips?”
- Services include `Bachelor / Bachelorette`
- Estimator includes `Bachelor/Bachelorette`
- Quote form event type includes both `Bachelor Party` and `Bachelorette Party`
- Quote form shows “Sending...” and returns success message on submit
- If auto-submit fails, quote form shows backup “Send via email instead” link
- First successful FormSubmit use may trigger an inbox confirmation step to activate submissions
- If activation is required, the form displays a direct “check inbox and activate” message

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`

## V1.1 - 2026-04-27

### Added
- Top-left on-page version badge: `V1.1`
- Quote form fields:
  - Best contact method
  - Best time to reach you
- Email-draft fallback flow on quote submit (opens prefilled email draft)

### Changed
- Brand text updated from "Boston Party Bus" to "Boston Party Van" in key locations
- Main nav CTA changed from "Get Quote" to "Get Pricing"
- Business contact destination updated
- Contact destination updated

### Test Checklist
- Version badge shows `V1.1` in top-left
- Header and footer display the configured contact destination
- Brand displays "Boston Party Van"
- Submitting quote form opens prefilled email draft

### Rollback
- Revert full release commit:
  - `git revert <commit_hash>`
- Revert only one file:
  - `git restore --source=<commit_hash> -- <file_path>`
