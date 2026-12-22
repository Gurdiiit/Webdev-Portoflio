// The market review on each project page: what the business had online, the problems a
// site has to solve, how others in the field present themselves, and the numbers that
// frame it. It was written after the builds, from one reading of public pages on
// 20 December 2026, and the page says so. Sources are linked.
//   "seen"    observed on a public page that day
//   "source"  a published figure or quote
//   "reading" our own judgement, with nothing published behind it
// Nothing here is a claim about the client's results.
export const READ_ON = '20 December 2026';

export const ANALYSIS = {
  khadi: {
    before: 'A search turned up no brand-owned site for this range, and the word Khadi is shared by many unrelated sellers. The name alone cannot win search or trust, so the storefront has to carry the identity on its own.',
    pains: [
      ['A name everyone uses', 'Marketplaces list many unrelated sellers under the word Khadi. The brand needs a look and a voice nobody can confuse.', 'seen'],
      ['Claims without proof', 'Phrases like "clinically proven" and "100% natural" are common in the category, often with no study shown beside them. Real ingredient lists and pack details stand out.', 'seen'],
      ['Ingredients as labels', 'Ingredients are often a tile or a word in a product title. Reetha, amla, tulsi and honey each have a story worth telling.', 'seen'],
      ['Promotion clutter', 'Countdown timers, deal badges and repeated blocks crowd many herbal home pages. A calm page reads as premium.', 'seen'],
      ['A reason to buy direct', 'IBEF puts beauty and personal care on quick-commerce apps near US$1 billion a year. A brand site has to offer what an app cannot: the story and the ritual.', 'source'],
    ],
    rivals: [
      ['Forest Essentials', 'Premium polish, a clear bestsellers grid with sizes and prices.', 'More depth on the botanicals themselves.'],
      ['Kama Ayurveda', 'The best navigation in the set: shop by category and by concern.', 'Prices and proof closer to the first screen.'],
      ['Biotique', 'Shop by concern, review counts and stock on every card.', 'A shorter, calmer home page.'],
      ['Soulflower', 'A hair and skin quiz and concern-led collections.', 'A quieter tone, led by the ingredient.'],
      ['Khadi Natural', 'Shop by concern, ingredient and budget.', 'A simpler menu and a clearer story.'],
    ],
    market: [
      ['US$1.1 bn', 'India organic personal care in 2025, forecast to reach US$3.0 bn by 2034', 'IMARC Group, cited by IBEF', 'https://www.ibef.org/blogs/the-rise-of-organic-personal-care-products-among-indian-consumers'],
      ['1918', 'The year the khadi movement began: hand-spun cloth as a statement of self-reliance', 'Khadi, Wikipedia', 'https://en.wikipedia.org/wiki/Khadi'],
    ],
    angles: ['A name that carries a century of the khadi story', 'Ingredient-led herbal care, told ingredient by ingredient', 'Giftable care, wrapped like a parcel'],
  },
  tanjore: {
    before: 'A search turned up listings on Zomato, District and EazyDiner, and no public site of the café\'s own. On a listing, guests meet it beside competing cafés, on someone else\'s page.',
    pains: [
      ['Commission on every order', 'YourStory reports total charges of 18 to 26 percent on the big delivery apps, with smaller restaurants near the top.', 'source'],
      ['No direct menu', 'On an aggregator the layout, the photos and the rating sit on its page, with rivals one tap away.', 'reading'],
      ['No catering channel', 'No catering page turned up for the café. Sagar Ratna, a much larger chain, sells party catering on its own site.', 'seen'],
      ['Several outlets, one name', 'Listings show the same name in several Delhi neighbourhoods, and no page that explains them together.', 'seen'],
      ['Rising visibility costs', 'One Chennai restaurant operator told YourStory that in-app ad spend had tripled between 2019 and 2024.', 'source'],
    ],
    rivals: [
      ['Sagar Ratna', 'Every outlet listed with a map, a history page, catering and franchising.', 'Prices and ordering on its own site.'],
      ['Saravanaa Bhavan', 'A global brand with its own app for pickup and delivery.', 'Delhi outlets and a full menu up front.'],
      ['Carnatic Cafe', 'A very high aggregator rating.', 'Its listing links to no site of its own.'],
    ],
    market: [
      ['18 to 26%', 'Total charges on a delivery-app order for a restaurant, commission plus platform fee and GST', 'YourStory, July 2025', 'https://yourstory.com/2025/07/zomato-swiggy-vs-restaurants-online-food-delivery-ondc-rapido'],
    ],
    angles: ['Pure-vegetarian South Indian, dosa first', 'A room to visit in the M Block Market of Greater Kailash 1', 'Menu, Visit and Catering owned by the café, not an app'],
  },
  shiva: {
    before: 'The shop\'s public Shopify store showed a "Coming Soon" banner over a browsable catalogue of about seventeen brands. The home page carried no phone number, hours or booking, and the family\'s 44 years sat on a page of their own.',
    pains: [
      ['Mixed signals', 'A "Coming Soon" banner over a browsable shop leaves a visitor unsure whether it is open.', 'seen'],
      ['No way to book', 'A family optician is worth visiting for the fitting. The home page offered no way to book one.', 'seen'],
      ['Luxury needs reassurance', 'A frame at ₹23,000 to ₹45,000 needs authenticity, warranty and returns in plain view.', 'reading'],
      ['Legacy kept apart', 'The shop\'s own account of 44 years lives on a separate page, away from the frames.', 'seen'],
      ['Local search', 'Name, address and hours help someone looking for an optician nearby. They were not on the home page.', 'seen'],
    ],
    rivals: [
      ['Lenskart', 'A frame-shape finder, home eye tests and a store locator.', 'A slower, more personal way to choose.'],
      ['Titan Eye+', 'Scale, ratings and optometrist messaging up front.', 'More room for each frame brand.'],
      ['Bon-Ton 1951', 'A brand directory of about 80 labels and pan-India shipping.', 'Store hours and booking up front.'],
      ['Dayal Opticals', 'Brand collections, a three-generation story and WhatsApp support.', 'Booking a visit online.'],
    ],
    market: [
      ['₹78,800 cr', 'India\'s eyewear market in FY25, projected to reach ₹1,48,300 crore by FY30', 'Lenskart prospectus, via Business Standard', 'https://www.business-standard.com/amp/markets/news/lenskart-warns-lasik-smile-may-rattle-india-s-17-billion-eyewear-market-125110300366_1.html'],
    ],
    angles: ['44 years of serving families, by its own account', 'A catalogue that lists Cartier, Oliver Peoples, Persol and Masunaga', 'A neighbourhood shop you can walk into'],
  },
  crsr: {
    before: 'A search turned up directory listings on TradeIndia and IndiaMART and a Facebook page, and no catalogue of the company\'s own that could be opened.',
    pains: [
      ['Buying by specification', 'Insert grades, ISO codes, chipbreakers and coatings have to match exactly. Industrybuying\'s home page led to cutting tools by category, not by specification.', 'seen'],
      ['Shared listings', 'On a directory, the listing sits beside every competitor\'s.', 'reading'],
      ['Many tools, one conversation', 'A workshop often needs several tools at once. One enquiry should carry them all, by exact model.', 'reading'],
      ['B2B expectations', 'Industrybuying puts GST invoices, quotations and credit on its home page, which sets the bar for a trade buyer.', 'seen'],
    ],
    rivals: [
      ['Industrybuying', 'Smart quotations, GST invoices, credit and stock labels.', 'Cutting tools by specification, not only by category.'],
      ['Moglix', 'Scale: about 500,000 small and mid-size customers, per the World Bank.', 'A specialist\'s depth in one trade.'],
    ],
    market: [
      ['500,000', 'Small and mid-size businesses served by one Indian B2B platform, Moglix, in a trade that ran mostly offline before the mid-2010s', 'World Bank blog', 'https://blogs.worldbank.org/en/psd/productive-technology--how-a-startup-revolutionized-indian-b2b-c'],
    ],
    angles: ['Decades in the trade on G.T. Road, Ludhiana\'s industrial belt', 'Carbide inserts and cutting tools, found by exact model', 'One enquiry that carries many tools'],
  },
  woodizm: {
    before: 'The studio\'s public Shopify site showed the range, from live-edge tables to geode art and coasters. Prices, sizes, shipping and a custom-order path were not on the pages read, and the About link led to a search page.',
    pains: [
      ['Enquire for everything', 'Without a price or a size, every piece needs a message first. Two other studios show at least a "from" price.', 'seen'],
      ['No custom path', 'One-off furniture needs a visible process, from quote to delivery. Sansara Living sets out eight steps.', 'seen'],
      ['No provenance', 'Nothing on the pages read said where a slab came from or who made the piece.', 'seen'],
      ['Heavy-goods doubts', 'Nothing on the pages read covered shipping or lead time for something as heavy as a dining table.', 'seen'],
      ['Navigation dead ends', 'Several menu links landed on a search page.', 'seen'],
    ],
    rivals: [
      ['Sansara Living', 'A clear eight-step custom process and WhatsApp enquiries.', 'Customer reviews beside the pieces.'],
      ['Uniq Creations', 'A strong customisation story and a stated 2 to 4 week lead time.', 'Dimensions on every piece.'],
      ['Woodensure', 'Dimension filters, prices and a free-shipping banner.', 'One clear price per piece.'],
    ],
    market: [
      ['US$32.7 bn', 'The Indian furniture market forecast for 2026, up from US$23.1 bn in 2022, with about 80% of sales still unorganised', 'TPCI, via IBEF', 'https://ibef.org/blogs/the-indian-online-furniture-industry'],
    ],
    angles: ['Slab wood and resin, where the grain is the design', 'A design studio in Malviya Nagar, New Delhi', 'A range from dining tables to chess boards and coasters'],
  },
};

// How a project runs. The method, step by step, with what each step hands over.
export const PROCESS = [
  ['Audit', 'The current site, the listings, the analytics if any, and three to five rivals, read page by page.', 'A findings note'],
  ['Map', 'What the buyer needs to see first, in what order, on a phone. Content and catalogue structure.', 'Sitemap and wireframes'],
  ['Design', 'A material and motion language from the brand itself, then each component drawn to match.', 'Components and key screens'],
  ['Build', 'A custom Shopify or WordPress theme, editable from the admin, with motion tied to scroll.', 'The working theme'],
  ['Test', 'Real phones, slow connections, keyboard use, and page speed before and after.', 'A QA and speed report'],
  ['Hand over', 'A walk through the theme editor and a written guide, so the team can run the store.', 'Guide and training'],
];
