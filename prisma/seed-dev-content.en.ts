/**
 * Versión en inglés de `seed-dev-content.ts`. La base guarda solo el español:
 * `src/lib/i18n/content.ts` empareja los dos archivos por parada y por posición,
 * y cambia el texto al mostrarlo. Un test falla si a uno le sobra o le falta algo.
 *
 * Inglés de EE. UU., unidades métricas. Está reescrito, no traducido literal.
 */

/** notes: [título, texto] · docs: [etiqueta, nota], en el orden del original. */
export type StopDummyEn = { notes: [string, string][]; docs: [string, string][] };

export const GLOBAL_DUMMY_EN: StopDummyEn = {
  notes: [
    [
      "UK ETA",
      "We both need a UK ETA (~£16 each). Only Irish citizens are exempt. Apply before the UK leg.",
    ],
    [
      "Days in Schengen",
      "89 of the 90 days allowed, from Amsterdam through the end of the trip.",
    ],
    [
      "Non-euro currencies",
      "CHF (Switzerland) · CZK (Czechia) · PLN (Poland) · HUF (Hungary). In Hungary, use OTP Bank ATMs, never Euronet. Exchange very little and tap to pay whenever possible.",
    ],
    [
      "Eurail / trains",
      "Activate the pass at the right time. Seat reservations are mandatory on Eurostar, some TGVs, and Italo. In Italy, pick the train over intercity buses.",
    ],
    [
      "eSIM and data",
      "Get a long data plan (3–4 months). Save the QR code offline, and keep Roam/Airalo as a backup if the local network fails.",
    ],
  ],
  docs: [
    ["Outbound flight BUE → LHR", "Booked with miles · confirmed"],
    ["PAX Assistance insurance", "Long-stay coverage · purchased"],
    ["Eurail Global Pass", "Activate at the right time"],
    ["Return flight MAD → BUE", "Home from Madrid · confirmed"],
  ],
};

export const STOP_DUMMY_EN: Record<string, StopDummyEn> = {
  londres: {
    notes: [
      [
        "Oyster / contactless",
        "Tap the same card all day: daily cap of ~£8.90 for zones 1–2. Piccadilly line from Heathrow is ~£5.60. Citymapper beats Google Maps.",
      ],
      [
        "Free museums",
        "British Museum, Tate Modern, National Gallery: get there at 10:00 on a weekday, and don't squeeze two big museums into one day.",
      ],
      [
        "Booking for August",
        "Tower of London, Churchill War Rooms, and the Harry Potter Studio: book online months ahead. Sky Garden is free, but slots open about 1–2 weeks before.",
      ],
      [
        "Lines and pubs",
        "Never cut in line. Book ahead for Sunday roast. Dinner is 18:00–20:00, and the 12.5% service charge is sometimes optional.",
      ],
    ],
    docs: [
      ["London hostel", "Near King's Cross · 8 nights"],
      ["LNER → York", "Advance fare from ~£28"],
      ["Tower of London", "Online ticket ~£37 · timed entry"],
      ["Harry Potter Studio", "Leavesden · booking required"],
    ],
  },
  york: {
    notes: [
      [
        "Everything on foot",
        "You can cross the walled center in 15–20 min, and the Shambles is a 5–10 min walk from the station. No need for buses.",
      ],
      [
        "Shambles early",
        "Go before 9:00 for a clean photo; by 11:00 it's packed. Said to have inspired Diagon Alley.",
      ],
      [
        "AVG free tour",
        "Volunteer guides leave at 10:30 and 13:15 from Exhibition Square. Book online; no tip expected.",
      ],
      [
        "Micklegate pubs",
        "Pints run ~£4–5, versus £7–8 next to the Minster. Thursday is the big student night.",
      ],
    ],
    docs: [
      ["York Minster", "~£26 online · valid for a year"],
      ["JORVIK Viking Centre", "Online ~£17.50 · fills up fast"],
      ["LNER York → Edinburgh", "Advance fare · via Durham?"],
      ["Ghost Walk", "From ~£10 · book ahead"],
    ],
  },
  edimburgo: {
    notes: [
      [
        "Peak Fringe",
        "The city is packed in August, so hit the Royal Mile early. Street shows are free; book comedy 1–2 weeks ahead.",
      ],
      [
        "Castle and passes",
        "Edinburgh Castle: book weeks ahead. The HES Explorer Pass pays off if you add the Highlands.",
      ],
      [
        "Arthur's Seat",
        "Go at sunrise to have it to yourself; 2–3 h from Holyrood. Bring a jacket: it's cold up there, even in August.",
      ],
      [
        "Getting around",
        "Walk almost everywhere. Lothian contactless caps at ~£5.70/day: tap once when boarding the bus, tap on and off the tram.",
      ],
    ],
    docs: [
      ["Edinburgh Castle", "Online ~£21.50 · 9:30 slot"],
      ["Highlands rental car", "Pickup and drop-off at EDI · Hertz"],
      ["Real Mary King's Close", "~£35 · advance booking required"],
      ["Military Tattoo", "21:00 · or watch from Calton Hill"],
    ],
  },
  "fort-william": {
    notes: [
      [
        "A82 and Glencoe",
        "Edinburgh → Fort William is ~3 h via Loch Lomond and Glencoe. The Three Sisters and Glen Etive are worth a photo stop.",
      ],
      [
        "Steall Falls",
        "The easygoing option in Glen Nevis, 1.5–2 h, if you skip Ben Nevis. Buy Smidge first for the midges.",
      ],
      [
        "Glenfinnan train",
        "Be parked 45–60 min before the Jacobite comes through. The morning train leaves Fort William ~10:15; bring cash for the ticket office there.",
      ],
      [
        "Gas and single-track roads",
        "Never let the tank drop below half. Use passing places to let others through, and don't park in them for photos.",
      ],
    ],
    docs: [
      ["Highlands road trip car", "Insurance + mileage · offline maps"],
      ["Jacobite Steam Train", "Book, or try for same-day seats"],
      ["Nevis Range gondola", "~£20 round trip · check webcam"],
      ["Fort William lodging", "2 nights · kitchens close ~21:00"],
    ],
  },
  portree: {
    notes: [
      [
        "Leave by 8:00 on Skye",
        "Storr, Fairy Pools, and the Quiraing: parking is full before 9:00. Do the north and the west on separate days.",
      ],
      [
        "Book dinner",
        "In August, reserve a table for when you get back. Portree doesn't have many places to eat.",
      ],
      [
        "Eilean Donan",
        "On the way, along the A87. Opens at 9:00, £13, same-day tickets at the door only. Get there early.",
      ],
      [
        "Fairy Pools",
        "Parking is £5. The pools farther from the lot are emptier. The water is cold but doable.",
      ],
    ],
    docs: [
      ["Old Man of Storr parking", "£5–7 · bring cash just in case"],
      ["Talisker Distillery", "Tour ~£15–20 · online"],
      ["Portree lodging", "Nights on Skye · book dinner"],
      ["Loch Coruisk boat", "From Elgol ~£20–25 · book ahead"],
    ],
  },
  inverness: {
    notes: [
      [
        "Urquhart + Games",
        "If the Highland Games are on in Drumnadrochit, pair them with an early visit to Urquhart (~9:30).",
      ],
      [
        "Culloden and Clava",
        "Culloden is ~£14 (NTS). Clava Cairns is free and 8 km away: quiet, very Outlander.",
      ],
      [
        "Leakey's",
        "A bookstore inside an 18th-century church on Church Street, with a huge wood stove and books up to the ceiling.",
      ],
      [
        "Hootananny",
        "Live folk music almost every night from ~21:30. Best bet for a ceilidh on the rural leg.",
      ],
    ],
    docs: [
      ["Urquhart Castle", "Explorer Pass, or ~£12–14 online"],
      ["Culloden Battlefield", "NTS ~£14 · half a day"],
      ["Inverness lodging", "Fill up before taking the A9 south"],
      ["Highland Games", "Drumnadrochit · check schedule"],
    ],
  },
  "edimburgo-2": {
    notes: [
      [
        "Driving down the A9",
        "Inverness → Rosyth is ~3–3.5 h. Hotel near EDI for the flight to Amsterdam.",
      ],
      [
        "Returning the car",
        "Drop it off at EDI with time to spare before checking in for the Amsterdam flight.",
      ],
      [
        "Stops along the A9",
        "Optional: Pitlochry, Dunkeld, Stirling Castle (Explorer Pass), or The Kelpies in Falkirk.",
      ],
      [
        "Flight logistics",
        "Line up the Hertz drop-off time with the EDI→AMS flight, which is already booked.",
      ],
    ],
    docs: [
      ["Rosyth layover hotel", "Night before the flight · near EDI"],
      ["Car drop-off at EDI", "Departure day · Rentalcars/Hertz"],
      ["Flight EDI → Amsterdam", "Booked · confirmation"],
      ["Luggage lockers", "If there's time before the flight"],
    ],
  },
  amsterdam: {
    notes: [
      [
        "Anne Frank",
        "Tickets go on sale Tuesdays at 10:00 CET, 6 weeks ahead, and only on annefrank.org. No resale.",
      ],
      [
        "Bike rules",
        "Red lanes are for bikes, not sidewalks; always lock up. OVpay caps at ~€10.50/day. The IJ ferry to Noord is free.",
      ],
      [
        "Top museums",
        "Book the Van Gogh and the Rijksmuseum weeks ahead. Don't walk in the bike lane: they won't brake.",
      ],
      [
        "Red Light District",
        "Don't photograph the workers, and watch for pickpockets around Centraal. Licensed shops only, never off the street.",
      ],
    ],
    docs: [
      ["Anne Frank House", "€16.50 online · timed entry"],
      ["Van Gogh Museum", "€25–27 · online only"],
      ["Amsterdam hostel", "4 nights · city center"],
      ["Eurostar → Paris", "Centraal → Gare du Nord"],
    ],
  },
  paris: {
    notes: [
      [
        "Bonjour first",
        "Walk in with a bonjour and you'll be treated differently. A carafe d'eau is free; skip menus with photos next to the monuments.",
      ],
      [
        "Louvre and Sainte-Chapelle",
        "Louvre: 2–3 h with a plan, not the whole thing. Sainte-Chapelle is best 10:30–14:30, when the sun hits the stained glass.",
      ],
      [
        "Weekly Navigo",
        "Single tickets on the weekend; Mon–Thu, the Navigo Semaine (bring a photo), which covers Versailles and the airport.",
      ],
      [
        "Metro scams",
        "Bracelets at Sacré-Cœur, the fake gold ring, people with clipboards: ignore them all. Wear your backpack in front on line 1 and at Châtelet.",
      ],
    ],
    docs: [
      ["Louvre / Sainte-Chapelle", "Timed entry, booked online"],
      ["Eiffel Tower", "Summit · book weeks ahead"],
      ["Catacombs", "Booking required · early slot"],
      ["Flight Paris → Lisbon", "Navigo covers the airport ride"],
    ],
  },
  lisboa: {
    notes: [
      [
        "Belém on Mondays",
        "Jerónimos and Belém Tower close on Mondays, so do Belém on a weekend or Tuesday. Feira da Ladra runs Tue/Sat.",
      ],
      [
        "Tram 28",
        "Pickpocket hot spot: backpack in front. Board at Campo Ourique instead of Martim Moniz to get a seat.",
      ],
      [
        "Sintra on a weekday",
        "Tue/Wed beats the weekend. Buy Pena tickets online a few days ahead. Take a Bolt over a taxi that won't run the meter.",
      ],
      [
        "Alfama at dawn",
        "Before 8:00 or after 18:00 it's a real neighborhood again. Best view: Miradouro da Senhora do Monte.",
      ],
    ],
    docs: [
      ["Pastéis de Belém", "Fast line · ask for cinnamon"],
      ["Lisboa Card", "48–72 h · sights + transit"],
      ["Lisbon hostel (Bruno)", "Viva Viagem if no Lisboa Card"],
      ["Train Lisbon → Porto", "Alfa Pendular / CP · advance fare"],
    ],
  },
  porto: {
    notes: [
      [
        "Livraria Lello",
        "Go at 9:30 or after 17:00. The €10 ticket counts toward any book over €10. Huge line 11:00–15:00.",
      ],
      [
        "Port cellars in Gaia",
        "Two a day, tops; book Sandeman or Graham's. Have dinner away from Ribeira.",
      ],
      [
        "Francesinha",
        "Try it once (Café Santiago or Brasão). For seafood, Matosinhos beats Ribeira.",
      ],
      [
        "Andante metro card",
        "The card is €0.60; line E goes to the airport. The city is steep, so wear shoes with grip.",
      ],
    ],
    docs: [
      ["Livraria Lello", "Silver ticket ~€10 · online slot"],
      ["Six Bridges cruise", "~€15 · sunset from Ribeira"],
      ["Gaia port cellar", "Sandeman or Graham's"],
      ["Porto lodging", "Bolhão on Saturday morning"],
    ],
  },
  pititas: {
    notes: [
      [
        "Katia's leg",
        "While Bruno is in Lisbon and Porto. Notes and spending in Pititas are yours alone.",
      ],
      [
        "Loose plan",
        "No set guide: jot down the trains, dinners, and tickets you buy together.",
      ],
      [
        "Spitwise expenses",
        "Anything spent in Pititas goes to Katia by default. Bruno logs whatever he paid for.",
      ],
      [
        "End of the leg",
        "Time it with Bruno leaving Porto, and keep your own vouchers.",
      ],
    ],
    docs: [
      ["Lodging with friends", "Group confirmation"],
      ["Train / bus for this leg", "Getting around Pititas"],
      ["Museum / event ticket", "Whatever you book together"],
      ["Leaving this leg", "Train or flight out"],
    ],
  },
  estrasburgo: {
    notes: [
      [
        "Petite France",
        "Go before 9:00 or at sunset. Restaurants on the canal are pricey, so have dinner in Krutenau.",
      ],
      [
        "Astronomical clock",
        "The show is at ~12:30: get there at 11:30 for the €3 ticket. No show on Sundays.",
      ],
      [
        "Winstubs",
        "Book Chez Yvonne or Fink'Stuebel. Flammekueche for lunch, ~€10–14.",
      ],
      [
        "Barrage Vauban",
        "Free rooftop with the best view of the Ponts Couverts and the cathedral. Go at sunset.",
      ],
    ],
    docs: [
      ["Notre-Dame Cathedral", "Viewing platform and interior"],
      ["Batorama boat tour", "Canal cruise ~1 h"],
      ["Winstub dinner", "Reservation name + time"],
      ["Train → Colmar", "TER · ~15 min, runs often"],
    ],
  },
  colmar: {
    notes: [
      [
        "Petite Venise in the morning",
        "Take the photo before the tour groups arrive. The old town is a 30-minute walk end to end.",
      ],
      [
        "Unterlinden on Tuesdays",
        "Home of the Isenheim Altarpiece; the museum closes on Tuesdays. The €3 audio guide is worth it.",
      ],
      [
        "Kut'zig Bus",
        "The Route des Vins without a car: book online (Tue–Sun, no Mondays).",
      ],
      [
        "Grape harvest",
        "September is peak harvest. It's a flat 6 km bike ride to Eguisheim; rentals ~€10–15/day.",
      ],
    ],
    docs: [
      ["Musée Unterlinden", "Isenheim Altarpiece · not Tue"],
      ["Kut'zig Bus", "Eguisheim / Kaysersberg"],
      ["Winstub in Colmar", "First-night dinner in Petite Venise"],
      ["Colmar lodging", "2 nights in Alsace"],
    ],
  },
  friburgo: {
    notes: [
      [
        "Bächle and Münster",
        "Don't step in the little street canals. Climb the Münster tower, then Schlossberg for sunset. Bikes ~€10–15/day.",
      ],
      [
        "Wutachschlucht",
        "The hikers' bus only runs on weekends; on a weekday, plan the way back. Pack a rain jacket for the Black Forest.",
      ],
      [
        "Titisee by bike",
        "Take the bike on the train to Titisee, then ride ~31 km downhill through the Dreisam valley. Frelo rentals ~€12/day.",
      ],
      [
        "Vauban",
        "A car-free, sustainable neighborhood, quite the contrast with the medieval old town. An easy half day.",
      ],
    ],
    docs: [
      ["Augustinermuseum", "For a gray day"],
      ["Wutach hikers' bus", "Weekends only · PDF schedule"],
      ["Frelo bike rental", "Titisee → Freiburg, downhill"],
      ["Freiburg lodging", "Münstermarkt on Saturday"],
    ],
  },
  interlaken: {
    notes: [
      [
        "Ost vs. West",
        "Ost for Lauterbrunnen, Grindelwald, and Brienz; West for Thun and Bern. Choose where to stay based on the day trips.",
      ],
      [
        "Swiss holiday Sunday",
        "Bettag makes everything quieter, so stock up on Saturday. The Coop at the station opens on Sundays but costs more.",
      ],
      [
        "Morning paragliding",
        "Book online; the air is calmer in the morning. Pay in CHF and turn down the automatic conversion to euros.",
      ],
      [
        "Guest Card",
        "Ask the hostel for the Interlaken Guest Card: free local buses plus discounts on attractions.",
      ],
    ],
    docs: [
      ["Paragliding / canyoning", "CHF 115–208 · wind permitting"],
      ["Harder Kulm", "Funicular · sunset"],
      ["Interlaken lodging", "Ost or West, based on hikes"],
      ["SBB / Jungfrau", "First or Schynige · Eurail"],
    ],
  },
  grindelwald: {
    notes: [
      [
        "First vs. Jungfrau",
        "First is the better deal: Bachalpsee + Cliff Walk. Jungfraujoch only under blue skies; check the Sphinx webcam.",
      ],
      [
        "Terminal vs. village",
        "The Eiger Express and the Männlichen gondola leave from Grindelwald Terminal, not from the village station.",
      ],
      [
        "Layers, same day",
        "15 °C in the village, below freezing at Jungfraujoch. Buy mountain tickets online the day before.",
      ],
      [
        "Komoot trails",
        "Eiger Trail and First→Faulhorn→Schynige: download them for offline use.",
      ],
    ],
    docs: [
      ["Grindelwald First", "Round trip · 25% off with Eurail"],
      ["Jungfraujoch", "Good weather only · webcam"],
      ["Pfingstegg", "Cheap cable car · glacier viewpoint"],
      ["Grindelwald hostel", "Groceries at Coop"],
    ],
  },
  lauterbrunnen: {
    notes: [
      [
        "Groceries",
        "Shop in Interlaken before heading up: the Lauterbrunnen Coop is small and more expensive.",
      ],
      [
        "Schilthorn weather",
        "Round trip from Mürren, 25% off with Eurail. On the same day it can be 15 °C in the valley and 3 °C at the top.",
      ],
      [
        "Trümmelbach",
        "The rainy-day plan: waterfalls inside the mountain. Separate bus from the valley.",
      ],
      [
        "Car-free Mürren",
        "No cars in the village. Eurail covers the cable car and train from Lauterbrunnen, so don't buy a separate ticket.",
      ],
    ],
    docs: [
      ["Schilthorn Piz Gloria", "From Mürren · Eiger views"],
      ["Trümmelbach Falls", "Inside the mountain · rainy-day plan"],
      ["Valley lodging", "Lauterbrunnen / Mürren / Wengen"],
      ["Wengen–Männlichen", "Panorama trail · jungfrau.ch"],
    ],
  },
  innsbruck: {
    notes: [
      [
        "Innsbruck Card",
        "The 48 h card pays off with two or more sights: Nordkette + Ambras + Alpenzoo + local transit.",
      ],
      [
        "Nordkette webcam",
        "Check visibility before going up; it's not worth it in fog. Wear layers: valley and summit are worlds apart.",
      ],
      [
        "Back to euros",
        "After Swiss francs, Austria uses the euro, so paying gets simpler.",
      ],
      [
        "Old town on foot",
        "The center and Bergisel are walkable. Lockers at the Hauptbahnhof if just passing through.",
      ],
    ],
    docs: [
      ["Innsbruck Card 48 h", "Nordkette + museums"],
      ["Nordkette cable car", "Card or single ticket · webcam first"],
      ["Schloss Ambras", "Card or single ticket"],
      ["Innsbruck hostel", "Passing through, or 1–2 nights"],
    ],
  },
  viena: {
    notes: [
      [
        "Vienna hostel",
        "Wombats City · check-in at 15:00. Top of the list: Schönbrunn gardens (free) and the Belvedere with a timed ticket. Naschmarkt on Saturday.",
      ],
      [
        "Viennese cafés",
        "UNESCO-listed culture: you can sit for hours. Café Central is touristy but worth it. Order a Melange and an Apfelstrudel.",
      ],
      [
        "Ring tram",
        "Lines 1 and 2 follow the Ringstrasse: a cheap architecture tour on a regular ticket.",
      ],
      [
        "Grüß Gott",
        "That's how Austrians say hello. Tip 5–10%; cards work almost everywhere. Get the City Card if you'll ride transit every day.",
      ],
    ],
    docs: [
      ["Wombats Vienna check-in", "15:00 · locker · Wi-Fi"],
      ["Wombats voucher", "Booking.com · dorm · refunds"],
      ["Belvedere ticket", "Upper Belvedere · The Kiss"],
      ["Vienna City Card", "72 h, if riding transit daily"],
    ],
  },
  praga: {
    notes: [
      [
        "Eating in Prague",
        "Walk 10–15 min away from the tourist strip. Svíčková ~180–250 CZK, tank beer 50–70 CZK. Yes to koláče from a neighborhood bakery.",
      ],
      [
        "Tipping in Czechia",
        "Round up, or ~10%. To get the check: 'Účet, prosím'.",
      ],
      [
        "Charles Bridge at sunrise",
        "5:30–7:00 is one of the best times to be there. Josefov closes on Saturdays for Shabbat.",
      ],
      [
        "Castle courtyards",
        "The castle's courtyards and gardens are free; interiors are extra. Vinohrady and Letná are less crowded.",
      ],
    ],
    docs: [
      ["Prague hostel", "14:00 · near Náměstí Míru"],
      ["Prague Castle", "Interiors + Golden Lane"],
      ["Concert / jazz", "Baroque church or a club"],
      ["Train Prague → Krakow", "RegioJet / PKP · advance fare"],
    ],
  },
  cracovia: {
    notes: [
      [
        "Auschwitz: book early",
        "Reserve at visit.auschwitz.org 1–2 months ahead. Set aside the full day; keep quiet, no selfies. MDA bus, ~1 h 30.",
      ],
      [
        "Wieliczka",
        "Book online 3–5 days ahead. 700 steps and 14 °C, so bring a jacket. Don't miss St. Kinga's Chapel.",
      ],
      [
        "Złoty and tipping",
        "Cash for milk bars. Tip ~10% in cash. Saying dziękuję as you pay means you don't want change.",
      ],
      [
        "Sunday shopping ban",
        "Zakaz handlu: big supermarkets close most Sundays, so shop on Saturday. Żabka, bakeries, and restaurants stay open.",
      ],
      [
        "Schindler on Mondays",
        "The factory is closed on Mondays, and Kazimierz synagogues close on Saturdays. Only small bags are allowed at Auschwitz.",
      ],
    ],
    docs: [
      ["Auschwitz ticket", "Timed entry · tour in English"],
      ["Krakow check-in", "Door code · check-in at 15:00"],
      ["Wieliczka Salt Mine", "Tourist Route · online slot"],
      ["Wawel Castle", "State Rooms · book online"],
    ],
  },
  budapest: {
    notes: [
      [
        "Thermal baths",
        "Széchenyi or Gellért: buy online and avoid street sellers. Get forints from an OTP ATM.",
      ],
      [
        "Forints, not euros",
        "1 EUR ≈ 390–410 HUF. Carry cash for the baths and market stalls. Take a Bolt or Uber over a street taxi.",
      ],
      [
        "Tram 2",
        "Runs along the Danube: the prettiest tram ride in town. Metro line 1, the old Földalatti, runs under Andrássy.",
      ],
      [
        "District VII",
        "Pest is walkable, with ruin bars at night. Pack a swimsuit and flip-flops for the baths.",
      ],
    ],
    docs: [
      ["Széchenyi Baths", "Buy online, not on the street"],
      ["Parliament tour", "Online · slots by language"],
      ["BKK travel pass", "Priced by days · bkk.hu"],
      ["Budapest hostel", "Hungary leg"],
    ],
  },
  liubliana: {
    notes: [
      [
        "Car-free center",
        "The old town is big for a city this size, and almost all of it is walkable. People appreciate a prosim or a hvala.",
      ],
      [
        "Bicikelj",
        "First hour free with the visitor card. Handy for Tivoli or Metelkova.",
      ],
      [
        "Cave day trip",
        "Postojna and Predjama, or Bled, depending on energy. Train + bus, or a tour.",
      ],
      [
        "On the euro since 2007",
        "Everything is in euros. Urbana bus: ~€1.30 a ride, or a 10-ride pass.",
      ],
    ],
    docs: [
      ["Castle funicular", "Ljubljana Castle · views"],
      ["Postojna / Predjama", "Cave day trip"],
      ["Ljubljana Card", "Transit + museums, if it pays off"],
      ["Ljubljana lodging", "Nights in Slovenia"],
    ],
  },
  bled: {
    notes: [
      [
        "Lake + island",
        "Take a pletna to the island or row there. Castle up top. If it's cloudy, Vintgar or Bohinj; if it clears up, go for the viewpoints.",
      ],
      [
        "Vintgar Gorge",
        "Timed tickets at tickets.vintgar.si (usually 9:00–15:00). One-way trail, with a shuttle from the official parking lots.",
      ],
      [
        "Ojstrica / Mala Osojnica",
        "Short hikes to viewpoints. After rain, Ojstrica is usually safer than the higher ones.",
      ],
      [
        "Bohinj day trip",
        "~30 min by car: wilder and less of a postcard than Bled. Savica means stairs; Mostnica takes 2–3 h.",
      ],
    ],
    docs: [
      ["Vintgar Gorge", "tickets.vintgar.si · timed entry"],
      ["Pletna / island boat", "Lake Bled"],
      ["Bled Castle", "Admission + view"],
      ["Bled hostel / apartment", "Tentative lake stop"],
    ],
  },
  bovec: {
    notes: [
      [
        "Soča Valley",
        "Slovenia's hiking capital. ~1 h 30 by car from Bled (the road cuts through Italy). Not worth it by bus.",
      ],
      [
        "Short October days",
        "One main hike plus 2–3 quick stops. Add Kozjak and the Tolmin Gorges if there's energy left.",
      ],
      [
        "The weather decides",
        "If it's bad, don't go deep into the mountains; stay closer to Kobarid and Tolmin.",
      ],
      [
        "Off-season rafting",
        "The Soča is famous for it, but October is cold: go for trails and waterfalls instead.",
      ],
    ],
    docs: [
      ["Tolmin parking / info", "Gorges · seasonal"],
      ["Bovec lodging", "Tentative Soča stop"],
      ["Triglav / Soča map", "Saved offline on the phone"],
      ["Bus / transfer from Bled", "If there's no car"],
    ],
  },
  florencia: {
    notes: [
      [
        "Brunelleschi Pass",
        "€30 covers the whole Duomo complex for 3 days. In high season, book the dome climb weeks ahead.",
      ],
      [
        "Uffizi + Accademia",
        "David is by online booking only; the Uffizi closes on Mondays. Coffee is €1.20 at the bar, €3–5 at a table.",
      ],
      [
        "Coperto",
        "A €1.50–3 cover charge is legal and isn't a tip. The stone streets get slippery in the rain, so wear good shoes.",
      ],
      [
        "Rainy October",
        "Dress in layers: museums are heated. Don't cram the Uffizi, the Accademia, and the dome into one day.",
      ],
    ],
    docs: [
      ["Brunelleschi Pass", "€30 · timed dome climb"],
      ["Accademia Gallery", "David · booked online"],
      ["Uffizi", "Timed entry · not on Mondays"],
      ["Train Florence → Rome", "Italo · advance fare"],
    ],
  },
  roma: {
    notes: [
      [
        "Nasoni",
        "Public drinking fountains: block the spout and drink from the jet on top. Refill your bottle anywhere.",
      ],
      [
        "Vatican",
        "Book the museums online; that ticket gets you into the Sistine Chapel. Backpack in front on metro line A.",
      ],
      [
        "Colosseum",
        "Online, 24 h ticket; arena and underground cost extra. You can be fined for sitting on the Trevi Fountain or the Spanish Steps.",
      ],
      [
        "City tax",
        "Some hostels want the city tax in cash at check-in. Watch for pickpockets at Termini.",
      ],
    ],
    docs: [
      ["Colosseum + Forum", "Full Experience optional"],
      ["Vatican Museums", "Online · timed entry"],
      ["Rome hostel", "City tax may be cash only"],
      ["Train Rome → Naples", "Italo · advance fare"],
    ],
  },
  napoles: {
    notes: [
      [
        "Pompeii early",
        "Circumvesuviana train; get off at Pompei Scavi. Pickpockets on board: backpack in front.",
      ],
      [
        "Campania Express",
        "Check whether it runs in October. If not, look for a Circumvesuviana train with A/C.",
      ],
      [
        "Rent the car on the way out",
        "Pick it up at the airport when heading south. Don't drive in central Naples.",
      ],
      [
        "Neapolitan pizza",
        "Da Michele or 50 Kalò. One pizza each, and expect a line.",
      ],
    ],
    docs: [
      ["Pompeii ticket", "Archaeological park"],
      ["Circumvesuviana", "Day trip · EAV"],
      ["Ferry / heading south", "Optional overnight to Sicily"],
      ["Naples hostel", "Before heading south"],
    ],
  },
  puglia: {
    notes: [
      [
        "Bari as a base",
        "Orecchiette on Via dell'Arco Basso; focaccia barese for €2–3. Easy trips to Polignano (~30 min), Matera (~75 min by bus), and Alberobello.",
      ],
      [
        "Valle d'Itria",
        "Ostuni, Locorotondo, Alberobello: trulli and whitewashed towns. Skip Polignano on weekends, when it's packed.",
      ],
      [
        "Trains over buses",
        "In Italy, go by train when you can; intercity buses tend to be slower and less reliable.",
      ],
      [
        "November, no beach",
        "Focaccia, Matera at night, and old towns. Castello Svevo is ~€10 if there's time.",
      ],
    ],
    docs: [
      ["Bari / Puglia hostel", "5-night base"],
      ["Train/bus to Matera", "The bus is usually faster"],
      ["Castello Svevo", "AditusCulture · online"],
      ["Train Bari → Lecce", "Frequent · cheap"],
    ],
  },
  calabria: {
    notes: [
      [
        "Maybe Tropea/Scilla",
        "Slower pace, fewer tourists. Works if driving down to Sicily on the Messina ferry.",
      ],
      [
        "November logistics",
        "Short days, so one main town per day. Check the Villa San Giovanni ↔ Messina ferry if crossing with a car.",
      ],
      [
        "Coastal food",
        "Swordfish, 'nduja, granita. Less of a postcard than Amalfi, and more of the deep South.",
      ],
      [
        "Plan B",
        "If we run out of time or energy, skip it and fly or take the train straight from Naples to Sicily.",
      ],
    ],
    docs: [
      ["Messina ferry / car", "Crossing Calabria → Sicily"],
      ["Tropea lodging", "Tentative, 2–3 nights"],
      ["Train Lamezia / Reggio", "Coastal hub"],
      ["Tyrrhenian coast map", "Offline"],
    ],
  },
  sicilia: {
    notes: [
      [
        "Palermo–Catania route",
        "Palermo for the markets and Ballarò; Catania as the base for Etna and the way out. Car for Agrigento and Val di Noto, cities on foot.",
      ],
      [
        "Etna in November",
        "Cable car, 4x4 optional. Dress in layers: 0–5 °C at the top. On a gray day, markets or the Benedictine Monastery.",
      ],
      [
        "Ortigia / Noto",
        "Syracuse is walkable and great without the beach; baroque Val di Noto is quieter. Don't hop around too much this late in the trip.",
      ],
      [
        "Street food",
        "Arancina or arancino, panelle, and cannoli filled on the spot for €2–3. Don't skip the Cappella Palatina.",
      ],
    ],
    docs: [
      ["Palermo / Catania hostel", "8 nights in Sicily"],
      ["Etna cable car", "funiviaetna.com · dress in layers"],
      ["Valley of the Temples", "Agrigento · online"],
      ["Flight / ferry out", "To BCN · baggage rules"],
    ],
  },
  barcelona: {
    notes: [
      [
        "Sagrada Família",
        "Timed tickets only, online, weeks ahead. Best light is in the morning, on the east façade.",
      ],
      [
        "T-Casual",
        "10 rides in zone 1. Metro lines L4 and L5 cover the old town and the Sagrada Família. A bon dia or gràcies goes a long way.",
      ],
      [
        "Bunkers del Carmel",
        "Sunset comes early in November, so head up in time and bring a jacket. The beach is for walking, not swimming.",
      ],
      [
        "Park Güell",
        "The Monumental Zone has timed entry; don't show up without a ticket in high season.",
      ],
    ],
    docs: [
      ["Sagrada Família", "Timed entry · tower optional"],
      ["Park Güell", "Monumental Zone · timed entry"],
      ["Barcelona hostel", "Eixample or Born"],
      ["Flight / train out", "End of the leg, or on to Madrid"],
    ],
  },
  madrid: {
    notes: [
      [
        "Dinner time",
        "Nobody eats before 21:00–22:00; at 20:00 the place is empty. Shops close 14:00–17:00 for siesta.",
      ],
      [
        "Tourist pass",
        "CRTM zone A covers the center; check current prices on crtm.es.",
      ],
      [
        "Free museums",
        "The Prado and the Reina Sofía have free hours that vary by day. Check the calendar.",
      ],
      [
        "Cold November",
        "Warm coat and comfortable shoes. Watch for pickpockets at the Sol and Gran Vía metro stations.",
      ],
    ],
    docs: [
      ["CRTM tourist pass", "Zone A · covers the whole stay"],
      ["Prado / Reina Sofía", "Free hours or paid ticket"],
      ["Madrid hostel", "Lavapiés / Malasaña"],
      ["Flight Madrid → BUE", "End of the trip · baggage rules"],
    ],
  },
};
