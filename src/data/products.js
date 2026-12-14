// Product catalogue — shared by the shop (src) and the payment server (server).
// Prices are in rupees. price: null means "Price on request" (enquire, not buyable online).
export const categories = [
  {
    "slug": "laptop-bags",
    "name": "Laptop Bags"
  },
  {
    "slug": "journals-sleeves",
    "name": "Journals & Sleeves"
  },
  {
    "slug": "handbags",
    "name": "Handbags"
  },
  {
    "slug": "pouches",
    "name": "Pouches"
  },
  {
    "slug": "duffels",
    "name": "Duffels"
  },
  {
    "slug": "backpacks-slings",
    "name": "Backpacks & Slings"
  },
  {
    "slug": "belt-bags",
    "name": "Belt Bags"
  },
  {
    "slug": "shoulder-bags",
    "name": "Shoulder Bags"
  },
  {
    "slug": "totes",
    "name": "Totes"
  },
  {
    "slug": "paddle-covers",
    "name": "Paddle Covers"
  },
  {
    "slug": "cushions",
    "name": "Cushions"
  },
  {
    "slug": "lamp-covers",
    "name": "Lamp Covers"
  },
  {
    "slug": "resortwear",
    "name": "Resortwear"
  }
];

export const products = [
  {
    "id": "DM-001",
    "name": "Vibe Higher — Sunshine",
    "desc": "Laptop bag · pink & yellow splash dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img01.webp"
  },
  {
    "id": "DM-002",
    "name": "Good Vibes",
    "desc": "Laptop bag · berry spiral dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img02.webp"
  },
  {
    "id": "DM-003",
    "name": "Shine On!",
    "desc": "Laptop bag · indigo shibori dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img03.webp"
  },
  {
    "id": "DM-004",
    "name": "Vibe Higher — Lagoon",
    "desc": "Laptop bag · rose & teal fold dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img04.webp"
  },
  {
    "id": "DM-005",
    "name": "Blessed",
    "desc": "Laptop bag · midnight shibori dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img05.webp"
  },
  {
    "id": "DM-006",
    "name": "Be the Light",
    "desc": "Laptop bag · meadow green dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img06.webp"
  },
  {
    "id": "DM-007",
    "name": "Shine On! — Quilted Rose",
    "desc": "Quilted laptop sleeve · pink & lemon dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img07.webp"
  },
  {
    "id": "DM-008",
    "name": "Shine On! — Quilted Sunset",
    "desc": "Quilted laptop sleeve · sunset dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img08.webp"
  },
  {
    "id": "DM-009",
    "name": "Rainbow Drip Sleeve",
    "desc": "Quilted laptop sleeve · rainbow drip dye",
    "price": 1100,
    "category": "laptop-bags",
    "image": "/images/img09.webp"
  },
  {
    "id": "DM-010",
    "name": "Gratitude — Blush",
    "desc": "Quilted sleeve · blush marble dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img10.webp"
  },
  {
    "id": "DM-011",
    "name": "Shine On! — Rainbow",
    "desc": "Quilted sleeve · rainbow patch dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img11.webp"
  },
  {
    "id": "DM-012",
    "name": "Vibe Higher — Aqua",
    "desc": "Quilted sleeve · aqua cloud dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img12.webp"
  },
  {
    "id": "DM-013",
    "name": "Blessed — Lilac",
    "desc": "Quilted sleeve · lilac cloud dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img13.webp"
  },
  {
    "id": "DM-014",
    "name": "Vibe Higher — Indigo",
    "desc": "Quilted sleeve · indigo marble dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img14.webp"
  },
  {
    "id": "DM-015",
    "name": "Vibe Higher — Reef",
    "desc": "Quilted sleeve · teal & lemon dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img15.webp"
  },
  {
    "id": "DM-016",
    "name": "Blessed — Teal",
    "desc": "Quilted sleeve · teal crackle dye",
    "price": 1500,
    "category": "journals-sleeves",
    "image": "/images/img16.webp"
  },
  {
    "id": "DM-017",
    "name": "Shine On! Journal",
    "desc": "Journal cover · aqua & pink dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img17.webp"
  },
  {
    "id": "DM-018",
    "name": "Faith Journal",
    "desc": "Journal cover · peach blossom dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img18.webp"
  },
  {
    "id": "DM-019",
    "name": "Hope Journal",
    "desc": "Journal cover · magenta & gold dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img19.webp"
  },
  {
    "id": "DM-020",
    "name": "Courage Journal",
    "desc": "Journal cover · rainbow mist dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img20.webp"
  },
  {
    "id": "DM-021",
    "name": "Shine On! — Lime",
    "desc": "Journal cover · lime meadow dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img21.webp"
  },
  {
    "id": "DM-022",
    "name": "Indigo Journal",
    "desc": "Journal cover · indigo wash dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img22.webp"
  },
  {
    "id": "DM-023",
    "name": "Courage — Prism",
    "desc": "Journal cover · prism swirl dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img23.webp"
  },
  {
    "id": "DM-024",
    "name": "Evening Journal",
    "desc": "Journal cover · midnight rose dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img24.webp"
  },
  {
    "id": "DM-025",
    "name": "Gratitude — Teal",
    "desc": "Journal cover · teal drift dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img25.webp"
  },
  {
    "id": "DM-026",
    "name": "Gratitude — Mint",
    "desc": "Journal cover · mint stripe dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img26.webp"
  },
  {
    "id": "DM-027",
    "name": "Shine On! — Shibori",
    "desc": "Journal cover · indigo shibori dye",
    "price": 1200,
    "category": "journals-sleeves",
    "image": "/images/img27.webp"
  },
  {
    "id": "DM-028",
    "name": "Bow Bag — Midnight",
    "desc": "Handbag · navy shibori with bow",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img28.webp"
  },
  {
    "id": "DM-029",
    "name": "Bow Bag — Candy",
    "desc": "Handbag · pink sunset dye with bow",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img29.webp"
  },
  {
    "id": "DM-030",
    "name": "Bow Bag — Lilac",
    "desc": "Handbag · lilac cloud dye with bow",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img30.webp"
  },
  {
    "id": "DM-031",
    "name": "Bow Bag — Ocean Mini",
    "desc": "Mini handbag · deep sea dye with bow",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img31.webp"
  },
  {
    "id": "DM-032",
    "name": "Chain Purse — Lavender",
    "desc": "Chain purse · lavender blush dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img32.webp"
  },
  {
    "id": "DM-033",
    "name": "Chain Purse — Dreamer",
    "desc": "Chain purse · cotton-candy dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img33.webp"
  },
  {
    "id": "DM-034",
    "name": "Chain Purse — Mermaid",
    "desc": "Chain purse · aqua & pink dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img34.webp"
  },
  {
    "id": "DM-035",
    "name": "Chain Purse — Pop",
    "desc": "Chain purse · rainbow swirl dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img35.webp"
  },
  {
    "id": "DM-036",
    "name": "Chain Purse — Sorbet",
    "desc": "Chain purse · mint & peach dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img36.webp"
  },
  {
    "id": "DM-037",
    "name": "Chain Purse — Sherbet",
    "desc": "Chain purse · sherbet swirl dye",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img37.webp"
  },
  {
    "id": "DM-038",
    "name": "Studded Clutch — Fiesta",
    "desc": "Chain clutch · rainbow splash dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img38.webp"
  },
  {
    "id": "DM-039",
    "name": "Studded Clutch — Berry Blue",
    "desc": "Chain clutch · pink & aqua dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img39.webp"
  },
  {
    "id": "DM-040",
    "name": "Studded Clutch — Sunrise",
    "desc": "Chain clutch · pink & gold dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img40.webp"
  },
  {
    "id": "DM-041",
    "name": "Studded Clutch — Golden Glen",
    "desc": "Chain clutch · green & gold dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img41.webp"
  },
  {
    "id": "DM-042",
    "name": "Studded Clutch — Peach",
    "desc": "Chain clutch · peach marble dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img42.webp"
  },
  {
    "id": "DM-043",
    "name": "Studded Clutch — Glacier",
    "desc": "Chain clutch · icy aqua dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img43.webp"
  },
  {
    "id": "DM-044",
    "name": "Studded Clutch — Prism",
    "desc": "Chain clutch · prism stripe dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img44.webp"
  },
  {
    "id": "DM-045",
    "name": "Studded Clutch — Lagoon",
    "desc": "Chain clutch · lagoon splash dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img45.webp"
  },
  {
    "id": "DM-046",
    "name": "Studded Clutch — Sunset Stripe",
    "desc": "Chain clutch · rainbow stripe dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img46.webp"
  },
  {
    "id": "DM-047",
    "name": "Studded Clutch — Coral",
    "desc": "Chain clutch · coral glow dye with studs",
    "price": 1200,
    "category": "handbags",
    "image": "/images/img47.webp"
  },
  {
    "id": "DM-048",
    "name": "Pencil Pouch — Sunset",
    "desc": "Zip pouch · peach & plum dye",
    "price": 400,
    "category": "pouches",
    "image": "/images/img48.webp"
  },
  {
    "id": "DM-049",
    "name": "Pencil Pouch — Berry",
    "desc": "Zip pouch · berry splash dye",
    "price": 400,
    "category": "pouches",
    "image": "/images/img49.webp"
  },
  {
    "id": "DM-050",
    "name": "Travel Case — Fern",
    "desc": "Quilted zip case · green & gold dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img50.webp"
  },
  {
    "id": "DM-051",
    "name": "Travel Case — Orchid",
    "desc": "Quilted zip case · orchid blush dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img51.webp"
  },
  {
    "id": "DM-052",
    "name": "Travel Case — Magenta Gold",
    "desc": "Quilted zip case · magenta & gold dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img52.webp"
  },
  {
    "id": "DM-053",
    "name": "Travel Case — Rosewater",
    "desc": "Quilted zip case · rosewater dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img53.webp"
  },
  {
    "id": "DM-054",
    "name": "Travel Case — Plum Ray",
    "desc": "Quilted zip case · plum & gold dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img54.webp"
  },
  {
    "id": "DM-055",
    "name": "Travel Case — Rainforest",
    "desc": "Quilted zip case · green & teal dye",
    "price": 1500,
    "category": "pouches",
    "image": "/images/img55.webp"
  },
  {
    "id": "DM-056",
    "name": "Shine On! Duffel",
    "desc": "Quilted duffel · lime & tangerine dye",
    "price": 1500,
    "category": "duffels",
    "image": "/images/img56.webp"
  },
  {
    "id": "DM-057",
    "name": "Blessed Duffel",
    "desc": "Quilted duffel · petal & sky dye",
    "price": 1500,
    "category": "duffels",
    "image": "/images/img57.webp"
  },
  {
    "id": "DM-058",
    "name": "Backpack — Ember",
    "desc": "Mini backpack · orange & pink spiral dye",
    "price": 1800,
    "category": "backpacks-slings",
    "image": "/images/img58.webp"
  },
  {
    "id": "DM-059",
    "name": "Backpack — Mint Trail",
    "desc": "Mini backpack · mint wash dye",
    "price": 1800,
    "category": "backpacks-slings",
    "image": "/images/img59.webp"
  },
  {
    "id": "DM-060",
    "name": "Backpack — Raspberry",
    "desc": "Mini backpack · raspberry crush dye",
    "price": 1800,
    "category": "backpacks-slings",
    "image": "/images/img60.webp"
  },
  {
    "id": "DM-061",
    "name": "Sling — Limeade",
    "desc": "Mini sling · lime crush dye",
    "price": 1500,
    "category": "backpacks-slings",
    "image": "/images/img61.webp"
  },
  {
    "id": "DM-062",
    "name": "Sling — Meadow",
    "desc": "Bottle sling · spring green dye",
    "price": 1500,
    "category": "backpacks-slings",
    "image": "/images/img62.webp"
  },
  {
    "id": "DM-063",
    "name": "Mini Backpack — Peach",
    "desc": "Mini backpack · peach glow dye",
    "price": 1500,
    "category": "backpacks-slings",
    "image": "/images/img63.webp"
  },
  {
    "id": "DM-064",
    "name": "Sling — Sunbeam",
    "desc": "Mini sling · golden hour dye",
    "price": 1500,
    "category": "backpacks-slings",
    "image": "/images/img64.webp"
  },
  {
    "id": "DM-065",
    "name": "Belt Bag — Sky",
    "desc": "Quilted belt bag · sky wash dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img65.webp"
  },
  {
    "id": "DM-066",
    "name": "Belt Bag — Galaxy",
    "desc": "Quilted belt bag · violet storm dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img66.webp"
  },
  {
    "id": "DM-067",
    "name": "Belt Bag — Denim",
    "desc": "Quilted belt bag · indigo patch dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img67.webp"
  },
  {
    "id": "DM-068",
    "name": "Belt Bag — Neon Arcade",
    "desc": "Quilted belt bag · neon rainbow dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img68.webp"
  },
  {
    "id": "DM-069",
    "name": "Belt Bag — Cloud Nine",
    "desc": "Quilted belt bag · aqua sky dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img69.webp"
  },
  {
    "id": "DM-070",
    "name": "Belt Bag — Rosé",
    "desc": "Quilted belt bag · rosé blush dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img70.webp"
  },
  {
    "id": "DM-071",
    "name": "Belt Bag — Wisteria",
    "desc": "Quilted belt bag · wisteria dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img71.webp"
  },
  {
    "id": "DM-072",
    "name": "Belt Bag — Grape Soda",
    "desc": "Quilted belt bag · grape & lime dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img72.webp"
  },
  {
    "id": "DM-073",
    "name": "Belt Bag — Sunset Fade",
    "desc": "Quilted belt bag · sunset fade dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img73.webp"
  },
  {
    "id": "DM-074",
    "name": "Belt Bag — Berry Twist",
    "desc": "Quilted belt bag · berry twist dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img74.webp"
  },
  {
    "id": "DM-075",
    "name": "Belt Bag — Bubblegum",
    "desc": "Quilted belt bag · pink & aqua dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img75.webp"
  },
  {
    "id": "DM-076",
    "name": "Belt Bag — Poolside",
    "desc": "Quilted belt bag · citrus rainbow dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img76.webp"
  },
  {
    "id": "DM-077",
    "name": "Belt Bag — Evergreen",
    "desc": "Quilted sling · green quilt dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img77.webp"
  },
  {
    "id": "DM-078",
    "name": "Belt Bag — Plum Punch",
    "desc": "Quilted belt bag · plum punch dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img78.webp"
  },
  {
    "id": "DM-079",
    "name": "Belt Bag — Watermelon",
    "desc": "Quilted belt bag · watermelon dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img79.webp"
  },
  {
    "id": "DM-080",
    "name": "Belt Bag — Honey Plum",
    "desc": "Quilted belt bag · honey & plum dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img80.webp"
  },
  {
    "id": "DM-081",
    "name": "Belt Bag — Magenta Reef",
    "desc": "Quilted belt bag · magenta & teal dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img81.webp"
  },
  {
    "id": "DM-082",
    "name": "Smile Belt Bag",
    "desc": "Quilted belt bag · mint 'Smile' embroidery",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img82.webp"
  },
  {
    "id": "DM-083",
    "name": "Belt Bag — Crescent Rainbow",
    "desc": "Crescent belt bag · rainbow swirl dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img83.webp"
  },
  {
    "id": "DM-084",
    "name": "Belt Bag — Pistachio",
    "desc": "Crescent belt bag · pistachio dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img84.webp"
  },
  {
    "id": "DM-085",
    "name": "Belt Bag — Citrus Crescent",
    "desc": "Crescent belt bag · citrus swirl dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img85.webp"
  },
  {
    "id": "DM-086",
    "name": "Belt Bag — Lilac Field",
    "desc": "Belt bag · lilac & tangerine dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img86.webp"
  },
  {
    "id": "DM-087",
    "name": "Belt Bag — Roadtrip",
    "desc": "Belt bag · rainbow marble dye",
    "price": 1050,
    "category": "belt-bags",
    "image": "/images/img87.webp"
  },
  {
    "id": "DM-088",
    "name": "Shoulder Bag — Indigo Patch",
    "desc": "Shoulder bag · indigo patch dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img88.webp"
  },
  {
    "id": "DM-089",
    "name": "Shoulder Bag — Spring",
    "desc": "Shoulder bag · lime & aqua dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img89.webp"
  },
  {
    "id": "DM-090",
    "name": "Shoulder Bag — Petal",
    "desc": "Shoulder bag · pink & violet dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img90.webp"
  },
  {
    "id": "DM-091",
    "name": "Shoulder Bag — Picnic",
    "desc": "Shoulder bag · denim cloud dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img91.webp"
  },
  {
    "id": "DM-092",
    "name": "Shoulder Bag — Dusk",
    "desc": "Slouch bag · indigo dusk dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img92.webp"
  },
  {
    "id": "DM-093",
    "name": "Shoulder Bag — Voyage",
    "desc": "Shoulder bag · ocean blue dye",
    "price": 1800,
    "category": "shoulder-bags",
    "image": "/images/img93.webp"
  },
  {
    "id": "DM-094",
    "name": "Heart Tote — Denim",
    "desc": "Canvas tote · indigo heart-panel dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img94.webp"
  },
  {
    "id": "DM-095",
    "name": "Heart Tote — Rosebud",
    "desc": "Mini tote · pink heart-panel dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img95.webp"
  },
  {
    "id": "DM-096",
    "name": "Heart Tote — Ink",
    "desc": "Canvas tote · deep indigo heart dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img96.webp"
  },
  {
    "id": "DM-097",
    "name": "Heart Tote — Sky",
    "desc": "Canvas tote · aqua heart-panel dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img97.webp"
  },
  {
    "id": "DM-098",
    "name": "Basket Tote — Tangerine",
    "desc": "Canvas tote · tangerine swirl dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img98.webp"
  },
  {
    "id": "DM-099",
    "name": "Jelly Tote — Sunshine",
    "desc": "Clear tote · golden glow dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img99.webp"
  },
  {
    "id": "DM-100",
    "name": "Jelly Tote — Fairground",
    "desc": "Clear tote · candy rainbow dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img100.webp"
  },
  {
    "id": "DM-101",
    "name": "Jelly Tote — Golden Hour",
    "desc": "Clear tote · amber swirl dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img101.webp"
  },
  {
    "id": "DM-102",
    "name": "Jelly Tote — Seaside",
    "desc": "Clear tote · sky wash dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img102.webp"
  },
  {
    "id": "DM-103",
    "name": "Jelly Tote — Candy Stripe",
    "desc": "Clear tote · candy stripe dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img103.webp"
  },
  {
    "id": "DM-104",
    "name": "Jelly Tote — Lagoon",
    "desc": "Clear tote · aqua ripple dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img104.webp"
  },
  {
    "id": "DM-105",
    "name": "Jelly Tote — Blossom",
    "desc": "Clear tote · blossom base dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img105.webp"
  },
  {
    "id": "DM-106",
    "name": "Jelly Tote — Lime Twist",
    "desc": "Clear tote · lime handle dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img106.webp"
  },
  {
    "id": "DM-107",
    "name": "Jelly Tote — Rainbow Handle",
    "desc": "Clear tote · rainbow handle dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img107.webp"
  },
  {
    "id": "DM-108",
    "name": "Jelly Tote — Lemonade",
    "desc": "Clear tote · lemonade base dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img108.webp"
  },
  {
    "id": "DM-109",
    "name": "Jelly Tote — Unicorn",
    "desc": "Clear tote · lilac & aqua dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img109.webp"
  },
  {
    "id": "DM-110",
    "name": "Jelly Tote — Peppermint Rose",
    "desc": "Clear tote · rose base dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img110.webp"
  },
  {
    "id": "DM-111",
    "name": "Vibe Higher Tote",
    "desc": "Canvas tote · teal crackle dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img111.webp"
  },
  {
    "id": "DM-112",
    "name": "Good Vibes Tote",
    "desc": "Canvas tote · seafoam dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img112.webp"
  },
  {
    "id": "DM-113",
    "name": "Vibe Higher — Spiral",
    "desc": "Canvas tote · rainbow spiral dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img113.webp"
  },
  {
    "id": "DM-114",
    "name": "Shine On! Tote",
    "desc": "Canvas tote · mint wash dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img114.webp"
  },
  {
    "id": "DM-115",
    "name": "Gratitude — Sherbet",
    "desc": "Canvas tote · sherbet plaid dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img115.webp"
  },
  {
    "id": "DM-116",
    "name": "Good Vibes Only — Citrus",
    "desc": "Canvas tote · citrus splash dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img116.webp"
  },
  {
    "id": "DM-117",
    "name": "Gratitude — Rainbow",
    "desc": "Canvas tote · rainbow stripe dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img117.webp"
  },
  {
    "id": "DM-118",
    "name": "Indigo Tote",
    "desc": "Canvas tote · indigo crush dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img118.webp"
  },
  {
    "id": "DM-119",
    "name": "Shine On! — Prism",
    "desc": "Canvas tote · prism stripe dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img119.webp"
  },
  {
    "id": "DM-120",
    "name": "Gratitude — Midnight",
    "desc": "Canvas tote · midnight splash dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img120.webp"
  },
  {
    "id": "DM-121",
    "name": "Good Vibes Only — Splatter",
    "desc": "Canvas tote · violet splatter dye",
    "price": 1400,
    "category": "totes",
    "image": "/images/img121.webp"
  },
  {
    "id": "DM-122",
    "name": "Paddle Cover — Sky Court",
    "desc": "Pickleball paddle cover · sky wash dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img122.webp"
  },
  {
    "id": "DM-123",
    "name": "Paddle Cover — Aqua Ace",
    "desc": "Pickleball paddle cover · aqua splash dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img123.webp"
  },
  {
    "id": "DM-124",
    "name": "Paddle Cover — Cloud Shibori",
    "desc": "Pickleball paddle cover · white & blue shibori",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img124.webp"
  },
  {
    "id": "DM-125",
    "name": "Paddle Cover — Berry Smash",
    "desc": "Pickleball paddle cover · pink & blue dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img125.webp"
  },
  {
    "id": "DM-126",
    "name": "Paddle Cover — Lagoon Rally",
    "desc": "Pickleball paddle cover · lagoon dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img126.webp"
  },
  {
    "id": "DM-127",
    "name": "Paddle Cover — Violet Volley",
    "desc": "Pickleball paddle cover · violet marble dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img127.webp"
  },
  {
    "id": "DM-128",
    "name": "Paddle Cover — Mint Match",
    "desc": "Pickleball paddle cover · mint splash dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img128.webp"
  },
  {
    "id": "DM-129",
    "name": "Paddle Cover — Ripple Rose",
    "desc": "Pickleball paddle cover · rose ripple dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img129.webp"
  },
  {
    "id": "DM-130",
    "name": "Paddle Cover — Midnight Serve",
    "desc": "Pickleball paddle cover · navy stripe dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img130.webp"
  },
  {
    "id": "DM-131",
    "name": "Paddle Cover — Rainbow Rally",
    "desc": "Pickleball paddle cover · rainbow spiral dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img131.webp"
  },
  {
    "id": "DM-132",
    "name": "Paddle Cover — Fern Point",
    "desc": "Pickleball paddle cover · fern green dye",
    "price": 1100,
    "category": "paddle-covers",
    "image": "/images/img132.webp"
  },
  {
    "id": "DM-133",
    "name": "Shibori Cushion — Plus",
    "desc": "Cushion cover · indigo plus-pattern shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img133.webp"
  },
  {
    "id": "DM-134",
    "name": "Shibori Cushion — Dash",
    "desc": "Cushion cover · navy dash shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img134.webp"
  },
  {
    "id": "DM-135",
    "name": "Shibori Cushion — Fold",
    "desc": "Cushion cover · indigo fold shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img135.webp"
  },
  {
    "id": "DM-136",
    "name": "Shibori Floor Cushion",
    "desc": "Floor cushion · indigo grid shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img136.webp"
  },
  {
    "id": "DM-137",
    "name": "Shibori Cushion — Lattice",
    "desc": "Cushion cover · indigo lattice shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img137.webp"
  },
  {
    "id": "DM-138",
    "name": "Shibori Cushion — Night Grid",
    "desc": "Cushion cover · navy grid shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img138.webp"
  },
  {
    "id": "DM-139",
    "name": "Shibori Lumbar — Rings",
    "desc": "Lumbar cushion · indigo ring shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img139.webp"
  },
  {
    "id": "DM-140",
    "name": "Shibori Cushion — Checker",
    "desc": "Cushion cover · navy checker shibori",
    "price": null,
    "category": "cushions",
    "image": "/images/img140.webp"
  },
  {
    "id": "DM-141",
    "name": "Lamp Cover — Olive Marble",
    "desc": "Lampshade cover · olive marble dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img141.webp"
  },
  {
    "id": "DM-142",
    "name": "Lamp Cover — Reef Glow",
    "desc": "Lampshade cover · aqua & amber dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img142.webp"
  },
  {
    "id": "DM-143",
    "name": "Lamp Cover — Indigo Bloom",
    "desc": "Lampshade cover · indigo spiral dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img143.webp"
  },
  {
    "id": "DM-144",
    "name": "Lamp Cover — Mint Reading",
    "desc": "Floor-lamp cover · mint marble dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img144.webp"
  },
  {
    "id": "DM-145",
    "name": "Lamp Cover — Indigo Rings",
    "desc": "Lampshade cover · indigo ring dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img145.webp"
  },
  {
    "id": "DM-146",
    "name": "Lamp Cover — Cloud Grid",
    "desc": "Lampshade cover · indigo grid dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img146.webp"
  },
  {
    "id": "DM-147",
    "name": "Lamp Cover — Meadow",
    "desc": "Lampshade cover · green floral dye",
    "price": null,
    "category": "lamp-covers",
    "image": "/images/img147.webp"
  },
  {
    "id": "DM-148",
    "name": "Kaftan — Key Lime",
    "desc": "Cover-up kaftan · lime crush dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img148.webp"
  },
  {
    "id": "DM-149",
    "name": "Kaftan — Indigo Stripe",
    "desc": "Cover-up kaftan · indigo stripe shibori",
    "price": null,
    "category": "resortwear",
    "image": "/images/img149.webp"
  },
  {
    "id": "DM-150",
    "name": "Kaftan — Lime Glow",
    "desc": "Cover-up kaftan · lime glow dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img150.webp"
  },
  {
    "id": "DM-151",
    "name": "Kaftan — Rosewater",
    "desc": "Cover-up kaftan · rosewater dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img151.webp"
  },
  {
    "id": "DM-152",
    "name": "Kaftan — Pink Meadow",
    "desc": "Cover-up kaftan · pink & green dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img152.webp"
  },
  {
    "id": "DM-153",
    "name": "Tunic — Lime Lace",
    "desc": "Cover-up tunic · lime dye with lace trim",
    "price": null,
    "category": "resortwear",
    "image": "/images/img153.webp"
  },
  {
    "id": "DM-154",
    "name": "Kaftan — Rose Boutique",
    "desc": "Cover-up kaftan · rose marble dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img154.webp"
  },
  {
    "id": "DM-155",
    "name": "Kaftan — Sky Drift",
    "desc": "Cover-up kaftan · sky blue dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img155.webp"
  },
  {
    "id": "DM-156",
    "name": "Kaftan — Marigold",
    "desc": "Cover-up kaftan · marigold dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img156.webp"
  },
  {
    "id": "DM-157",
    "name": "Kaftan — Poolside Lime",
    "desc": "Cover-up kaftan · lime marble dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img157.webp"
  },
  {
    "id": "DM-158",
    "name": "Kaftan — Petal Pink",
    "desc": "Cover-up kaftan · petal pink dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img158.webp"
  },
  {
    "id": "DM-159",
    "name": "Kaftan — Lavender Mist",
    "desc": "Cover-up kaftan · lavender mist dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img159.webp"
  },
  {
    "id": "DM-160",
    "name": "Kaftan — Rose Drape",
    "desc": "Cover-up kaftan · rose crackle dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img160.webp"
  },
  {
    "id": "DM-161",
    "name": "Tunic — Citrus",
    "desc": "Cover-up tunic · citrus green dye",
    "price": null,
    "category": "resortwear",
    "image": "/images/img161.webp"
  },
  {
    "id": "DM-162",
    "name": "Kaftan — Fuchsia Lace",
    "desc": "Cover-up kaftan · fuchsia dye with lace trim",
    "price": null,
    "category": "resortwear",
    "image": "/images/img162.webp"
  }
];

export const productById = Object.fromEntries(products.map((p) => [p.id, p]));
