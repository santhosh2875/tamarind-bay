// Everything the site says lives here. Change the words, save, and reload the page.
// The resort, its prices and the contact details are invented for the demo.
//
// Pictures go in assets/bay. "picture" and "plan" are file names without .jpg.
// A room's picture is named <villa id>-<room id>.jpg, for example beach-living.jpg.
//
// Positions are in percent of the picture they sit on:
//   pins and spots: where a villa or a place is on the picture of the bay (x from the left, y from the top)
//   dot:            where a room's dot is on the villa's cutaway picture
// To find a position, open the site with ?place at the end of the address and
// click on the picture: the numbers appear in the corner.
window.TAMARIND = {
  name: "Tamarind Bay",
  kind: "Villa resort, South Goa",
  email: "stay@tamarindbay.example",
  phone: "+91 832 555 0171",

  title: "Find your villa.",
  intro: "Five villas around one quiet bay, an hour south of the airport. Pick one on the picture and walk through it.",
  facts: [
    ["Villas", "5"],
    ["Beach", "400 m, private"],
    ["Open", "October to May"],
  ],
  picture: "bay",

  villas: [
    {
      id: "beach",
      name: "Beach Villa",
      line: "On the sand, with a pool between the bedroom and the sea.",
      pins: [{ x: 44.6, y: 44 }, { x: 56.6, y: 45 }, { x: 68.6, y: 46.5 }],
      plan: "plan-beach",
      rate: 68000, // rupees a night
      text: "Three villas sit in a row along the beach, each behind its own garden wall. The living room opens on two sides, the bedroom sits right behind it, and the sea is forty steps from the deck.",
      facts: [
        ["Sleeps", "2"],
        ["Bedrooms", "1"],
        ["Indoors", "120 m²"],
        ["Pool", "9 m, private"],
      ],
      rooms: [
        { id: "living", name: "Living room", dot: { x: 45, y: 43 }, text: "A high thatched roof, doors that fold away on both sides and a breeze that makes the fan optional." },
        { id: "bedroom", name: "Bedroom", dot: { x: 57, y: 32 }, text: "A four-poster bed under white netting, facing the pool and, past it, the water." },
        { id: "deck", name: "Pool deck", dot: { x: 48, y: 62 }, text: "A nine-metre pool, two day beds and a table for breakfast, with a gate straight onto the sand." },
      ],
    },
    {
      id: "hill",
      name: "Hill Pool Villa",
      line: "Up in the palms, with an infinity pool over the whole bay.",
      pins: [{ x: 74.2, y: 28.5 }, { x: 81.8, y: 19.5 }],
      plan: "plan-hill",
      rate: 92000,
      text: "Two villas stand on the hill behind the beach, far enough apart that you see palms and water and no neighbours. Each is one long room under a high thatched roof, with a pool that seems to pour into the bay.",
      facts: [
        ["Sleeps", "2"],
        ["Bedrooms", "1"],
        ["Indoors", "140 m²"],
        ["Pool", "12 m, infinity"],
      ],
      rooms: [
        { id: "bedroom", name: "Bedroom", dot: { x: 44, y: 46 }, text: "A bed set in the middle of the room so the first thing you see is the bay, framed by teak doors." },
        { id: "bath", name: "Garden bath", dot: { x: 67, y: 30 }, text: "A stone tub and a rain shower in a walled garden, open to the sky and hidden by banana palms." },
        { id: "pool", name: "Infinity pool", dot: { x: 63, y: 68 }, text: "Twelve metres of still water with the bay beyond its edge. Sunset is at the far end." },
      ],
    },
  ],

  // Places on the picture that are not villas. They only show a note.
  spots: [
    { name: "The Tamarind Table", line: "Breakfast under the old tamarind tree, dinner with your feet in the sand.", x: 24, y: 47.5 },
    { name: "Spa", line: "Four treatment rooms in the coconut grove, open from eight until eight.", x: 92, y: 54.5 },
    { name: "Jetty", line: "Boats to the dolphin reef leave at seven. Kayaks are free all day.", x: 50, y: 68.5 },
  ],

  nights: { start: 3, min: 2, max: 14 },
  stayNote: "Breakfast and airport transfers are included.",
};
