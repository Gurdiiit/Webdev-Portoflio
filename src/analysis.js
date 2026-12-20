// The research behind each project page: where the business stood online, the
// problems a site has to solve, how the field presents itself, and the numbers
// that frame it. Read from public pages on 20 December 2026; sources are linked.
// "seen" = observed on a live page that day, "source" = a published figure.
// Nothing here is a claim about the client's results.
export const READ_ON = '20 December 2026';

export const ANALYSIS = {
  khadi: {
    before: 'The range had no brand-owned online home we could find, and the word Khadi is shared by many unrelated sellers. A distributor cannot lean on the name for search or for trust, so the storefront has to carry the identity on its own.',
    pains: [
      ['A name everyone uses', 'Search results for Khadi herbal care mix dozens of sellers. The brand needs a look and a voice nobody can confuse.', 'seen'],
      ['Claims without proof', 'Rival herbal sites lean on "clinically proven" and "100% natural" with no study behind them. Real ingredient lists and pack details stand out.', 'seen'],
      ['Ingredients as labels', 'Reetha, amla, tulsi and honey usually appear as tiles with no story. Each one deserves a page of its own.', 'seen'],
      ['Promotion clutter', 'Stale countdown timers, repeated blocks and "No returns" badges crowd the category. Calm, editorial pages read as premium.', 'seen'],
      ['A reason to buy direct', 'Herbal buyers are moving to quick-commerce apps. A brand site must offer what an app cannot: the story, the ritual and bundles worth gifting.', 'source'],
    ],
    rivals: [
      ['Forest Essentials', 'Premium polish, a clear bestsellers grid with sizes and prices.', 'Few botanicals explained, statistics without a source.'],
      ['Kama Ayurveda', 'The best navigation in the set: shop by category and by concern.', 'No prices on the home page, claims without a study.'],
      ['Biotique', 'Shop by concern, review counts and stock on every card.', 'Repeated sections and leftover placeholders.'],
      ['Soulflower', 'A hair and skin quiz and concern-led collections.', 'Pressure tactics and inconsistent prices.'],
      ['Khadi Natural', 'Shop by concern, ingredient and budget.', 'Duplicated menus, vague affiliation claims.'],
    ],
    market: [
      ['US$1.1 bn', 'India organic personal care in 2025, forecast to reach US$3.0 bn by 2034', 'IMARC Group, cited by IBEF', 'https://www.ibef.org/blogs/the-rise-of-organic-personal-care-products-among-indian-consumers'],
      ['1918', 'The year the khadi movement began: hand-spun cloth as a statement of self-reliance', 'Khadi, Wikipedia', 'https://en.wikipedia.org/wiki/Khadi'],
    ],
    angles: ['A name that carries a century of the khadi story', 'Ingredient-led herbal care, told ingredient by ingredient', 'Giftable rituals, wrapped like a parcel', 'Distributed direct, with a range curated for shops and homes'],
  },
  tanjore: {
    before: 'The café lives on Zomato, District and EazyDiner listings, with no site of its own. Its guests meet it beside competing cafés, on someone else\'s page and photos. That is common in the niche: even the most highly rated Delhi dosa cafés link to no site of their own.',
    pains: [
      ['Commission on every order', 'Delivery apps take 18 to 26 percent in total charges, and smaller outlets pay "upwards of 20 percent".', 'source'],
      ['No direct menu', 'The menu, the photos and the rating belong to the aggregator, with rivals one tap away.', 'seen'],
      ['No catering channel', 'Party and office orders have no way in. Large South Indian chains sell catering on their own sites.', 'seen'],
      ['Several outlets, one name', 'GK1, South Extension, Malviya Nagar and Green Park appear under one name with no page that explains them.', 'seen'],
      ['Rising visibility costs', 'Operators report paying three times more for in-app ads between 2019 and 2024.', 'source'],
    ],
    rivals: [
      ['Sagar Ratna', 'Every outlet listed with a map, a history page, catering and franchising.', 'No prices and no online menu on the site.'],
      ['Saravanaa Bhavan', 'A global brand with its own app for pickup and delivery.', 'No full menu, Delhi outlets hard to find.'],
      ['Carnatic Cafe', 'A very high aggregator rating.', 'No site of its own linked from its listing.'],
    ],
    market: [
      ['18 to 26%', 'Total charges on a delivery-app order for a restaurant, commission plus platform fee and GST', 'YourStory, July 2025', 'https://yourstory.com/2025/07/zomato-swiggy-vs-restaurants-online-food-delivery-ondc-rapido'],
    ],
    angles: ['Pure-vegetarian South Indian, dosa first', 'A room worth visiting in the M Block Market of Greater Kailash 1', 'Menu, Visit and Catering owned by the café, not an app'],
  },
  shiva: {
    before: 'The live Shopify store showed a "Coming Soon" banner over a working catalogue of seventeen international brands, with no phone, hours or booking on the page. The 44-year legacy sat on a separate page, away from the frames.',
    pains: [
      ['Mixed signals', 'A "Coming Soon" banner over a live shop loses trust in the first second.', 'seen'],
      ['No way to book', 'The value of a family optician is the fitting and the eye test, and there was no route to book either.', 'seen'],
      ['Luxury needs reassurance', 'Frames at ₹23,000 to ₹45,000 need authenticity, warranty and returns in plain view.', 'seen'],
      ['Legacy kept apart', 'Forty-four years of trust never reached the product pages.', 'seen'],
      ['Local search', 'Name, address and hours decide "optician near me", and they were missing from the page.', 'seen'],
    ],
    rivals: [
      ['Lenskart', 'A frame-shape finder, home eye tests and a store locator.', 'Heavy discounting, booking hard to find.'],
      ['Titan Eye+', 'Scale, ratings and optometrist messaging up front.', 'No brand pages, booking not explained.'],
      ['Bon-Ton 1951', 'A brand directory of about 80 labels and pan-India shipping.', 'No store hours, booking or try-on.'],
      ['Dayal Opticals', 'Brand collections, a three-generation story and WhatsApp support.', 'No online booking.'],
    ],
    market: [
      ['₹78,800 cr', 'India\'s eyewear market in FY25, projected to reach ₹1,48,300 crore by FY30', 'Lenskart prospectus, via Business Standard', 'https://www.business-standard.com/amp/markets/news/lenskart-warns-lasik-smile-may-rattle-india-s-17-billion-eyewear-market-125110300366_1.html'],
    ],
    angles: ['Forty-four years of fitting families, in its own words', 'Cartier, Oliver Peoples, Persol and Masunaga under one roof', 'An expert fitting in person, the counterpoint to discount chains'],
  },
  crsr: {
    before: 'The business sold through directory listings and phone calls: TradeIndia, IndiaMART and a Facebook page, with no catalogue of its own. Buyers had to call to learn whether a part was in stock.',
    pains: [
      ['Buying by specification', 'Insert grades, ISO codes, chipbreakers and coatings must match exactly, and the big marketplaces show no spec filters for them.', 'seen'],
      ['Shared listings', 'On a directory the buyer\'s request sits beside every competitor\'s.', 'seen'],
      ['Phone-only follow-up', 'No record of what a workshop ordered last time, by part number.', 'seen'],
      ['B2B expectations', 'Buyers now expect GST invoices, bulk quotes and credit, as the large platforms offer.', 'seen'],
      ['Conflicting facts', 'Founding year and brand list differ between listings, which costs trust.', 'seen'],
    ],
    rivals: [
      ['Industrybuying', 'Smart quotations, GST invoices, credit and stock labels.', 'No spec filters for cutting tools on the home page.'],
      ['Moglix', 'Scale: about 500,000 SME customers.', 'A marketplace, not a specialist.'],
      ['Sandvik Coromant', 'The manufacturer\'s own deep catalogue.', 'A distributor should link to it, not copy it.'],
    ],
    market: [
      ['500,000', 'SMEs buying industrial supplies through one Indian B2B platform, Moglix, by 2023, an order of trade that ran offline a decade ago', 'World Bank blog', 'https://blogs.worldbank.org/en/psd/productive-technology--how-a-startup-revolutionized-indian-b2b-c'],
    ],
    angles: ['Decades in the trade on G.T. Road, Ludhiana\'s industrial belt', 'A catalogue deep in carbide inserts and cutting tools', 'One enquiry by part number, answered with one quote'],
  },
  woodizm: {
    before: 'The live Shopify site carried the range, from live-edge tables to geode art and coasters, but no prices, sizes, shipping or custom-order path, and its About and Founder\'s Story links led to a search page.',
    pains: [
      ['Enquire for everything', 'With no prices or sizes, every piece needs a message. Rivals show at least a "from" price.', 'seen'],
      ['No custom path', 'One-off furniture needs a visible process: quote, advance, progress photos, approval, delivery.', 'seen'],
      ['No provenance', 'Each slab is unique, yet no piece told where its wood came from or who made it.', 'seen'],
      ['Heavy-goods doubts', 'Nothing on shipping, lead times or care for a dining table.', 'seen'],
      ['Navigation dead ends', 'Several menu links landed on a search page.', 'seen'],
    ],
    rivals: [
      ['Sansara Living', 'A clear eight-step custom process and WhatsApp enquiries.', 'Leftover placeholder text, no reviews.'],
      ['Uniq Creations', 'A strong customisation story and a stated 2 to 4 week lead time.', 'No dimensions on pieces.'],
      ['Woodensure', 'Dimension filters, prices and a free-shipping banner.', 'Conflicting discount claims.'],
    ],
    market: [
      ['US$32.7 bn', 'The Indian furniture market forecast for 2026, up from US$23.1 bn in 2022, with about 80% of sales still unorganised', 'TPCI, via IBEF', 'https://ibef.org/blogs/the-indian-online-furniture-industry'],
    ],
    angles: ['Slab wood and resin, every piece one of a kind', 'A studio you can visit in Malviya Nagar', 'A range from dining tables to chess boards and coasters'],
  },
};

// How a project runs. The method, step by step, with what each step hands over.
export const PROCESS = [
  ['Audit', 'The current site, the listings, the analytics if any, and three to five rivals, read page by page.', 'A findings note'],
  ['Map', 'What the buyer needs to see first, in what order, on a phone. Content and catalogue structure.', 'Sitemap and wireframes'],
  ['Design', 'A material and motion language from the brand itself, then every component in both themes.', 'Components and key screens'],
  ['Build', 'A custom Shopify or WordPress theme, editable from the admin, with motion tied to scroll.', 'The working theme'],
  ['Test', 'Real phones, slow connections, keyboard use, and page speed before and after.', 'A QA and speed report'],
  ['Hand over', 'A walk through the theme editor and a written guide, so the team can run the store.', 'Guide and training'],
];
