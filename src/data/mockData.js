// Comprehensive standalone data with realistic real estate photography
// Used for immediate offline/Vercel fallback and initial database seeding

export const initialCategories = [
  {
    id: 'cat-1',
    name: 'Independent House',
    slug: 'independent-house',
    icon: 'Home',
    description: 'Standalone private luxury villas and independent houses with spacious compounds, private car porch, and open terraces in peaceful residential layouts.',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 4
  },
  {
    id: 'cat-2',
    name: 'Plot',
    slug: 'plots',
    icon: 'Square',
    description: 'HMDA & DTCP approved open residential & commercial investment plots with clear titles, 40-60ft BT roads, underground utilities, and bank loan facilities.',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 5
  },
  {
    id: 'cat-3',
    name: 'Flat',
    slug: 'flats',
    icon: 'Building',
    description: 'Modern 2 BHK, 3 BHK & 4 BHK residential flats in prime growth corridors with lift, dedicated parking, 24/7 security, and power backup.',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 6
  },
  {
    id: 'cat-4',
    name: 'Apartment',
    slug: 'apartments',
    icon: 'Building2',
    description: 'Premium high-rise gated community apartments with clubhouse, swimming pool, indoor badminton, gym, and landscaped podium gardens.',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 5
  },
  {
    id: 'cat-5',
    name: 'Shops',
    slug: 'shops',
    icon: 'Store',
    description: 'Prime main road commercial retail shops, shopping complex spaces, and high-footfall business outlets for guaranteed rental yields.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 3
  },
  {
    id: 'cat-6',
    name: 'Gated Community Villas',
    slug: 'gated-community-villas',
    icon: 'Castle',
    description: 'Ultra-luxurious gated community triplex villas with world-class clubhouse, 24/7 CCTV surveillance, private landscaped lawn, and 100% Vastu compliance.',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 4
  },
  {
    id: 'cat-7',
    name: 'Function Halls',
    slug: 'function-halls',
    icon: 'Columns',
    description: 'Spacious air-conditioned convention centres, banquet halls, and wedding venues with grand dining halls, commercial kitchens, and valet parking.',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 2
  },
  {
    id: 'cat-8',
    name: 'Agriculture Land',
    slug: 'agriculture-land',
    icon: 'Trees',
    description: 'Fertile red soil agricultural lands, organic farming plots, and strategic highway-facing land parcels with verified Dharani link records.',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 3
  },
  {
    id: 'cat-9',
    name: 'Farm House',
    slug: 'farm-houses',
    icon: 'Warehouse',
    description: 'Scenic weekend retreat farmhouses with private swimming pool, fruit orchards, party lawns, gazebos, and peaceful green surroundings.',
    image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 3
  },
  {
    id: 'cat-10',
    name: 'Godown / Warehouse',
    slug: 'godowns',
    icon: 'Archive',
    description: 'Heavy industrial grade warehouses, logistics godowns, and cargo storage spaces with 32ft clear center height, dock levellers, and trailer turning bays.',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 2
  },
  {
    id: 'cat-11',
    name: 'Offices',
    slug: 'offices',
    icon: 'Briefcase',
    description: 'Furnished and warm-shell commercial corporate office spaces in Hyderabad IT corridors, Hitec City, and Gachibowli financial hubs.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 4
  },
  {
    id: 'cat-12',
    name: 'Sharing Office',
    slug: 'sharing-offices',
    icon: 'Users',
    description: 'Plug-and-play coworking desks, shared team cabins, meeting rooms with high-speed leased line internet and cafeteria amenities.',
    image: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 3
  },
  {
    id: 'cat-13',
    name: 'PG Hostel',
    slug: 'pg-hostels',
    icon: 'Bed',
    description: 'Well-maintained executive paying guest hostels for men and women with nutritious homestyle food, high-speed WiFi, and daily housekeeping.',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 3
  },
  {
    id: 'cat-14',
    name: 'PG Building',
    slug: 'pg-buildings',
    icon: 'Hotel',
    description: 'Complete commercial multi-floor PG buildings ready for immediate lease, institutional accommodation, or purchase with high recurring rental yield.',
    image: 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 2
  },
  {
    id: 'cat-15',
    name: 'Guest House',
    slug: 'guest-houses',
    icon: 'Compass',
    description: 'Furnished luxury guest houses, service apartments, and transit homes for corporate executives, VIP families, and visitors in prime localities.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    enabled: true,
    propertyCount: 2
  }
];

export const initialProperties = [
  // 1. Featured property 1 from Reference Image 1
  {
    id: 'prop-1',
    title: 'Sunrise Elite Residency 2BHK',
    slug: 'sunrise-elite-residency-2bhk',
    categorySlug: 'apartments',
    categoryName: 'Apartment',
    price: '₹ 68 Lakhs',
    priceNumber: 6800000,
    location: 'Vanasthalipuram, Hyderabad',
    city: 'Hyderabad',
    area: '1,150 Sq.Ft',
    areaSqFt: 1150,
    bedrooms: '2 BHK',
    bathrooms: '2 Baths',
    status: 'Available',
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Impeccably designed 2 BHK apartment in a premium residential community near Vanasthalipuram Main Road. Features spacious living areas, east-facing Vastu compliance, covered car parking, 24/7 security, power backup, and close proximity to schools, hospitals, and metro connectivity.',
    amenities: ['100% Vastu Compliant', 'Covered Car Parking', '24/7 Security & CCTV', 'Power Backup', 'Kids Play Area', 'High Speed Elevators'],
    mapCoordinates: '17.3421, 78.5701',
    createdDate: '2026-01-15'
  },
  // 2. Featured property 2 from Reference Image 1
  {
    id: 'prop-2',
    title: 'The Grand Royal Villa',
    slug: 'the-grand-royal-villa',
    categorySlug: 'gated-community-villas',
    categoryName: 'Gated Community Villas',
    price: '₹ 1.25 Cr',
    priceNumber: 12500000,
    location: 'Tellapur, Hyderabad',
    city: 'Hyderabad',
    area: '2,000 Sq.Ft',
    areaSqFt: 2000,
    bedrooms: '3 BHK',
    bathrooms: '4 Baths',
    status: 'Available',
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Luxury 3 BHK independent triplex villa in a landmark gated enclave at Tellapur. Surrounded by lush greenery, modern architecture, private landscaped garden, terrace deck, clubhouse access, swimming pool, and seamless access to Financial District.',
    amenities: ['Private Garden', 'Clubhouse & Gym', 'Swimming Pool', '2 Car Parking', 'Solar Water Heating', 'Grand Entrance Arch'],
    mapCoordinates: '17.4789, 78.2911',
    createdDate: '2026-01-20'
  },
  // 3. Featured property 3 from Reference Image 1
  {
    id: 'prop-3',
    title: 'Emerald Palms Modern Villa',
    slug: 'emerald-palms-modern-villa',
    categorySlug: 'independent-house',
    categoryName: 'Independent House',
    price: '₹ 95 Lakhs',
    priceNumber: 9500000,
    location: 'Kompally, Hyderabad',
    city: 'Hyderabad',
    area: '1,350 Sq.Ft',
    areaSqFt: 1350,
    bedrooms: '2 BHK',
    bathrooms: '3 Baths',
    status: 'Available',
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Chic modern duplex independent home with premium finishes, Italian marble flooring in living spaces, modular kitchen, open terrace, and peaceful residential neighborhood with quick highway access.',
    amenities: ['Exclusive Borewell & Manjeera Water', 'Modular Kitchen', 'Compound Wall & Gate', 'Spacious Balcony', 'Vastu Approved'],
    mapCoordinates: '17.5451, 78.4902',
    createdDate: '2026-02-01'
  },
  // 4. Featured property 4 from Reference Image 1
  {
    id: 'prop-4',
    title: 'Prestige Skyline Luxury 3BHK',
    slug: 'prestige-skyline-luxury-3bhk',
    categorySlug: 'flats',
    categoryName: 'Flat',
    price: '₹ 72 Lakhs',
    priceNumber: 7200000,
    location: 'Gachibowli, Hyderabad',
    city: 'Hyderabad',
    area: '1,750 Sq.Ft',
    areaSqFt: 1750,
    bedrooms: '3 BHK',
    bathrooms: '3 Baths',
    status: 'Available',
    featured: true,
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Expansive 3 BHK high-rise flat with scenic city views, natural ventilation, imported fittings, dedicated banquet, squash court, EV charging bays, and proximity to major IT tech parks and international schools.',
    amenities: ['EV Charging Point', 'Banquet Hall', 'Squash Court', '2 Reserved Parkings', 'Smart Home Wiring', '24/7 Security'],
    mapCoordinates: '17.4401, 78.3489',
    createdDate: '2026-02-05'
  },
  // 5. Plots
  {
    id: 'prop-5',
    title: 'Green Valley HMDA Residential Plot',
    slug: 'green-valley-hmda-residential-plot',
    categorySlug: 'plots',
    categoryName: 'Plot',
    price: '₹ 45 Lakhs',
    priceNumber: 4500000,
    location: 'Shamshabad, Hyderabad',
    city: 'Hyderabad',
    area: '200 Sq.Yards',
    areaSqFt: 1800,
    bedrooms: 'Plot',
    bathrooms: '-',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Clear title HMDA approved residential plot located on the growth corridor of Shamshabad near RGI Airport. 40ft blacktop roads, underground drainage, water supply pipeline, electricity with streetlights, and immediate registration with bank loan facility.',
    amenities: ['HMDA Approved', 'Clear Title', 'Bank Loan Available', 'Underground Drainage', '40 Ft BT Roads', 'Electricity with Street Lights'],
    mapCoordinates: '17.2501, 78.4312',
    createdDate: '2026-02-10'
  },
  {
    id: 'prop-6',
    title: 'DTCP Prime Commercial Plot',
    slug: 'dtcp-prime-commercial-plot',
    categorySlug: 'plots',
    categoryName: 'Plot',
    price: '₹ 85 Lakhs',
    priceNumber: 8500000,
    location: 'Hayathnagar, Hyderabad',
    city: 'Hyderabad',
    area: '300 Sq.Yards',
    areaSqFt: 2700,
    bedrooms: 'Plot',
    bathrooms: '-',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Highway-facing prime commercial corner plot ideal for shopping complexes, commercial buildings, hospital, or showrooms. 60ft wide road frontage, complete legal documentation verified.',
    amenities: ['Highway Facing', 'Corner Plot', '60 Ft Road Frontage', 'Commercial Clear Title'],
    mapCoordinates: '17.3245, 78.6012',
    createdDate: '2026-02-12'
  },
  // 6. Shops
  {
    id: 'prop-7',
    title: 'Main Road Commercial Retail Shop',
    slug: 'main-road-commercial-retail-shop',
    categorySlug: 'shops',
    categoryName: 'Shops',
    price: '₹ 42 Lakhs',
    priceNumber: 4200000,
    location: 'Vanasthalipuram Main Road, Hyderabad',
    city: 'Hyderabad',
    area: '450 Sq.Ft',
    areaSqFt: 450,
    bedrooms: 'Commercial',
    bathrooms: '1 Restroom',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'High footfall ground floor commercial retail space on Vanasthalipuram Main Road. Rolling shutter, wide glass front, customer parking, ideal for pharmacy, clinic, boutique, or grocery store.',
    amenities: ['Main Road Facing', 'Heavy Footfall', 'Glass Facade', 'Customer Parking', '3-Phase Power'],
    mapCoordinates: '17.3411, 78.5689',
    createdDate: '2026-02-14'
  },
  // 7. Function Halls
  {
    id: 'prop-8',
    title: 'The Royal Grand Convention & Banquet Hall',
    slug: 'the-royal-grand-convention-banquet-hall',
    categorySlug: 'function-halls',
    categoryName: 'Function Halls',
    price: '₹ 8.5 Cr',
    priceNumber: 85000000,
    location: 'LB Nagar, Hyderabad',
    city: 'Hyderabad',
    area: '15,000 Sq.Ft',
    areaSqFt: 15000,
    bedrooms: 'Commercial Venue',
    bathrooms: '8 Restrooms',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Established air-conditioned convention center with seating capacity of 1,200+ guests, dining hall for 600, commercial industrial kitchen, bridal green rooms, and parking capacity for 150+ four-wheelers.',
    amenities: ['Central Air Conditioning', 'Commercial Kitchen', 'Green Rooms', '150+ Car Parking', 'High Power Generator'],
    mapCoordinates: '17.3512, 78.5521',
    createdDate: '2026-02-15'
  },
  // 8. Agriculture Land
  {
    id: 'prop-9',
    title: 'Fertile 5-Acre Farm Land Parcel',
    slug: 'fertile-5-acre-farm-land-parcel',
    categorySlug: 'agriculture-land',
    categoryName: 'Agriculture Land',
    price: '₹ 1.8 Cr',
    priceNumber: 18000000,
    location: 'Ibrahimpatnam, Hyderabad',
    city: 'Hyderabad',
    area: '5 Acres',
    areaSqFt: 217800,
    bedrooms: 'Land',
    bathrooms: '-',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Rich fertile red soil agricultural land with high water table, 2 heavy borewells, electricity transformer, fencing on all sides, approach tar road, ideal for organic farming or dairy farm.',
    amenities: ['Red Soil', '2 Heavy Borewells', 'Fenced Boundary', 'Electricity Connection', 'Tar Road Access'],
    mapCoordinates: '17.2012, 78.6501',
    createdDate: '2026-02-18'
  },
  // 9. Farm House
  {
    id: 'prop-10',
    title: 'Serene Oasis Luxury Farmhouse',
    slug: 'serene-oasis-luxury-farmhouse',
    categorySlug: 'farm-houses',
    categoryName: 'Farm House',
    price: '₹ 2.4 Cr',
    priceNumber: 24000000,
    location: 'Moinabad, Hyderabad',
    city: 'Hyderabad',
    area: '1.5 Acres',
    areaSqFt: 65340,
    bedrooms: '3 BHK Villa',
    bathrooms: '4 Baths',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Stunning weekend retreat villa situated in the green belt of Moinabad. Includes swimming pool, gazebo, mango and guava fruit orchard, barbecue counter, open lawn for 200 guests, and solar power setup.',
    amenities: ['Private Swimming Pool', 'Fruit Orchard', 'Party Lawns', 'Solar Backup', 'Caretaker Quarters'],
    mapCoordinates: '17.3214, 78.2711',
    createdDate: '2026-02-20'
  },
  // 10. Godown / Warehouse
  {
    id: 'prop-11',
    title: 'High-Ceiling Logistics Warehouse / Godown',
    slug: 'high-ceiling-logistics-warehouse-godown',
    categorySlug: 'godowns',
    categoryName: 'Godown / Warehouse',
    price: '₹ 3.6 Cr',
    priceNumber: 36000000,
    location: 'Kothur, Hyderabad',
    city: 'Hyderabad',
    area: '22,000 Sq.Ft',
    areaSqFt: 22000,
    bedrooms: 'Industrial',
    bathrooms: 'Office & Restrooms',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Pre-engineered PEB warehouse structure with 32ft center height, laser-screed industrial flooring, dock levellers, trailer turning radius, fire hydrant system, and dedicated administrative cabin.',
    amenities: ['32 Ft Height PEB Shed', 'Dock Levellers', 'Fire Hydrant System', 'Trailer In-Out Access', 'Security Watchtower'],
    mapCoordinates: '17.1421, 78.2891',
    createdDate: '2026-02-22'
  },
  // 11. Offices
  {
    id: 'prop-12',
    title: 'Grade-A Corporate IT Office Space',
    slug: 'grade-a-corporate-it-office-space',
    categorySlug: 'offices',
    categoryName: 'Offices',
    price: '₹ 1.85 Cr',
    priceNumber: 18500000,
    location: 'Madhapur / Hitec City, Hyderabad',
    city: 'Hyderabad',
    area: '3,200 Sq.Ft',
    areaSqFt: 3200,
    bedrooms: '45 Workstations',
    bathrooms: '3 Restrooms',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Furnished modern office space with 45 ergonomic workstations, 2 executive director cabins, 12-seater conference room with video conferencing, server room, and cafeteria in the center of Hitec City.',
    amenities: ['Fully Furnished', '100% DG Power Backup', 'Central AC', 'Conference Room', 'Reserved Basement Parking'],
    mapCoordinates: '17.4489, 78.3752',
    createdDate: '2026-02-25'
  },
  // 12. Sharing Office
  {
    id: 'prop-13',
    title: 'Prime Coworking & Shared Office Space',
    slug: 'prime-coworking-shared-office-space',
    categorySlug: 'sharing-offices',
    categoryName: 'Sharing Office',
    price: '₹ 6,500 / Seat',
    priceNumber: 6500,
    location: 'Kondapur, Hyderabad',
    city: 'Hyderabad',
    area: '4,000 Sq.Ft',
    areaSqFt: 4000,
    bedrooms: '60 Seats',
    bathrooms: 'Shared Restrooms',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Flexible plug-and-play dedicated desks and private cabins with high-speed leased line internet, unlimited beverages, meeting room credits, reception desk, and business address services.',
    amenities: ['High Speed Leased Line', 'Pantry & Beverages', 'Conference Rooms', 'Reception Support', 'Biometric Access'],
    mapCoordinates: '17.4682, 78.3562',
    createdDate: '2026-02-27'
  },
  // 13. PG Hostel
  {
    id: 'prop-14',
    title: 'Executive Luxury PG Hostel Facility',
    slug: 'executive-luxury-pg-hostel-facility',
    categorySlug: 'pg-hostels',
    categoryName: 'PG Hostel',
    price: '₹ 8,500 / Month',
    priceNumber: 8500,
    location: 'Gachibowli, Hyderabad',
    city: 'Hyderabad',
    area: '6,000 Sq.Ft',
    areaSqFt: 6000,
    bedrooms: '30 Rooms',
    bathrooms: 'Attached Baths',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Premier executive accommodation for working professionals with 3-times homestyle hygienic food, high-speed WiFi, daily housekeeping, washing machines, RO drinking water, and biometric security.',
    amenities: ['Homestyle Meals', 'High Speed WiFi', 'Washing Machines', 'Attached Bathrooms', 'Daily Housekeeping'],
    mapCoordinates: '17.4398, 78.3491',
    createdDate: '2026-03-01'
  },
  // 14. PG Building
  {
    id: 'prop-15',
    title: 'G+4 Commercial PG Building for Lease/Sale',
    slug: 'g4-commercial-pg-building-lease-sale',
    categorySlug: 'pg-buildings',
    categoryName: 'PG Building',
    price: '₹ 4.2 Cr',
    priceNumber: 42000000,
    location: 'Madhapur, Hyderabad',
    city: 'Hyderabad',
    area: '10,500 Sq.Ft',
    areaSqFt: 10500,
    bedrooms: '42 Rooms',
    bathrooms: '42 Attached Baths',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Purpose-built commercial PG building generating steady high rental returns. 42 air-conditioned rooms with attached washrooms, commercial dining hall, lift, generator, and continuous 100% occupancy history.',
    amenities: ['Elevator / Lift', 'Commercial Kitchen', '100% Occupancy Track', 'High Rental Yield', 'Solar Water Heaters'],
    mapCoordinates: '17.4491, 78.3842',
    createdDate: '2026-03-02'
  },
  // 15. Guest House
  {
    id: 'prop-16',
    title: 'Banjara Hills Corporate Guest House',
    slug: 'banjara-hills-corporate-guest-house',
    categorySlug: 'guest-houses',
    categoryName: 'Guest House',
    price: '₹ 5.5 Cr',
    priceNumber: 55000000,
    location: 'Banjara Hills Road No. 12, Hyderabad',
    city: 'Hyderabad',
    area: '4,500 Sq.Ft',
    areaSqFt: 4500,
    bedrooms: '6 Suites',
    bathrooms: '6 Luxury Baths',
    status: 'Available',
    featured: false,
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80'
    ],
    description: 'Exclusive boutique guest house in prestigious Banjara Hills with 6 presidential guest suites, personalized chef dining service, VIP lounge, landscaped patio, and high-level corporate security.',
    amenities: ['Presidential Suites', 'Chef Dining', 'Private Lounge', 'Concierge Service', 'Prime Elite Address'],
    mapCoordinates: '17.4125, 78.4382',
    createdDate: '2026-03-03'
  }
];

export const initialProjects = [
  {
    id: 'proj-1',
    name: 'Super Best Royal Enclave',
    slug: 'super-best-royal-enclave',
    tagline: 'HMDA & RERA Approved Luxury Gated Community',
    location: 'Tellapur, Hyderabad',
    type: 'Villas & Premium Apartments',
    status: 'Under Construction',
    featured: true,
    priceRange: '₹ 95 Lakhs - 2.5 Cr',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    description: 'An architectural marvel spread across 18 verdant acres featuring 120 contemporary triplex villas and two luxury high-rise apartment towers with a 25,000 sq.ft clubhouse.',
    highlights: ['18 Acres Master Plan', '25,000 Sq.Ft Grand Clubhouse', 'Olympic Length Pool', 'Close to Financial District']
  },
  {
    id: 'proj-2',
    name: 'Super Best Green Meadows',
    slug: 'super-best-green-meadows',
    tagline: 'DTCP & HMDA Approved Smart Open Plots',
    location: 'Shamshabad Highway Corridor, Hyderabad',
    type: 'Open Residential Plots',
    status: 'Ready for Registration',
    featured: true,
    priceRange: '₹ 25 Lakhs - 65 Lakhs',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
    description: 'Strategically located smart plotted development with 100% Vastu, avenue plantation, underground cabling, parks, and phenomenal appreciation potential near RGI Airport.',
    highlights: ['Clear Titles with Immediate Registration', 'Bank Loans Approved', 'Underground Utilities', 'High Appreciation Corridor']
  },
  {
    id: 'proj-3',
    name: 'Super Best Golden Heights',
    slug: 'super-best-golden-heights',
    tagline: 'Ultra-Luxury High-Rise 3 & 4 BHK Towers',
    location: 'Gachibowli Financial District, Hyderabad',
    type: 'Luxury Apartments',
    status: 'Launching Soon',
    featured: true,
    priceRange: '₹ 1.4 Cr - 3.2 Cr',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    description: 'Spectacular 35-storey twin towers redefining luxury living in Hyderabad, designed by world-renowned architects with sky lounges, infinity pool, and smart home automation.',
    highlights: ['35-Storey Sky Living', 'Infinity Sky Pool', '100% Smart Automation', 'Panoramic City Views']
  },
  {
    id: 'proj-4',
    name: 'Super Best Silicon Tech Park',
    slug: 'super-best-silicon-tech-park',
    tagline: 'Next-Gen Grade-A Commercial & Co-Working Hub',
    location: 'Hitec City, Hyderabad',
    type: 'Commercial & Retail',
    status: 'Ready for Occupancy',
    featured: true,
    priceRange: 'Lease & Outright Purchase',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80',
    description: 'Premier business destination offering retail high-street shops on lower levels and flexible corporate office spaces with LEED Platinum green building certification.',
    highlights: ['LEED Platinum Certified', 'Multi-Level Car Parking', 'High Street Retail Zone', '24/7 Redundant Power']
  }
];

export const initialServices = [
  {
    id: 'srv-1',
    title: 'Residential Property Advisory',
    tagline: 'Plots, Apartments, Villas & Independent Houses',
    image: '/images/services/service-1-residential.png',
    description: 'Comprehensive guidance on identifying and securing ideal residential plots, luxury apartments, standalone independent villas, and gated community housing opportunities tailored to family lifestyles and future value appreciation.',
    deliverables: [
      'HMDA & DTCP layout verification',
      'Micro-market price benchmarking',
      'Architectural & Vastu compliance check',
      'Customized site visits with personal advisor'
    ],
    displayOrder: 1,
    active: true
  },
  {
    id: 'srv-2',
    title: 'Commercial Property Solutions',
    tagline: 'High-Street Retail, Corporate Offices & Godowns',
    image: '/images/services/service-2-commercial.png',
    description: 'Assistance in identifying and acquiring prime commercial plots, Grade-A IT office spaces, high-footfall retail showrooms, warehousing godowns, and business premises across Hyderabad’s most vibrant economic corridors.',
    deliverables: [
      'High rental yield forecasting',
      'Lease tenure & tenant feasibility',
      'Location footfall & highway transit analysis',
      'Commercial zoning & fire clearance checks'
    ],
    displayOrder: 2,
    active: true
  },
  {
    id: 'srv-3',
    title: 'Property Investment Advisory',
    tagline: 'High-ROI Land, Commercial & Residential Wealth Creation',
    image: '/images/services/service-3-investment.png',
    description: 'Helping investors, HNIs and NRIs evaluate high-potential land, residential, and commercial property opportunities aligned with their risk profiles, capital preservation goals, and aggressive multi-year appreciation objectives.',
    deliverables: [
      'Macro & micro-market growth analytics',
      'Exit strategy planning & liquidity review',
      'Portfolio diversification roadmaps',
      'Quarterly capital appreciation reports'
    ],
    displayOrder: 3,
    active: true
  },
  {
    id: 'srv-4',
    title: 'Land & Development Opportunities',
    tagline: 'Joint Ventures, Plotted Layouts & Farm Parcels',
    image: '/images/services/service-4-land.png',
    description: 'Connecting interested buyers, builders, and institutional investors with strategic land parcels, joint-development opportunities, agricultural holdings, and property owners with clear, unencumbered titles.',
    deliverables: [
      'Direct landowner negotiations',
      'Joint development ratio structuring',
      'Title search & boundary survey reports',
      'Master plan & master road connectivity'
    ],
    displayOrder: 4,
    active: true
  },
  {
    id: 'srv-5',
    title: 'Property Buying & Selling Assistance',
    tagline: 'End-to-End Discovery, Site Visits & Closing Support',
    image: '/images/services/service-5-buying-selling.png',
    description: 'Professional assistance in property discovery, shortlisting, private site visits, price negotiations, buyer-seller alignment, and smooth, secure transaction coordination from agreement to registration.',
    deliverables: [
      'Curated shortlists matching exact budget',
      'Scheduled chauffeured site inspections',
      'Fair market valuation & negotiation',
      'Escrow & documentation assistance'
    ],
    displayOrder: 5,
    active: true
  },
  {
    id: 'srv-6',
    title: 'Legal & Documentation Assistance',
    tagline: 'Title Scrutiny, Link Documents & RERA Verification',
    image: '/images/services/service-6-legal.png',
    description: 'Helping customers navigate property-related legal documentation, 30-year link document verification, encumbrance certificates (EC), municipal sanctions, and revenue records with clarity and confidence.',
    deliverables: [
      '30-year Encumbrance Certificate scrutiny',
      'Revenue land record & Dharani verification',
      'HMDA / DTCP / GHMC approval confirmation',
      'Safe deed drafting with experienced legal counsel'
    ],
    displayOrder: 6,
    active: true
  },
  {
    id: 'srv-7',
    title: 'Bank Loan & Financial Assistance',
    tagline: 'Competitive Home Loans & Fast Sanctions',
    image: '/images/services/service-7-loan.png',
    description: 'Connecting eligible customers with suitable property financing options through leading nationalized and private banking institutions (SBI, HDFC, ICICI, etc.) with doorstep document pickup and preferential interest rates.',
    deliverables: [
      'Pre-approved loan eligibility assessment',
      'Tie-ups with leading national banks',
      'Doorstep document collection & fast clearance',
      'Transparent processing with no hidden charges'
    ],
    displayOrder: 7,
    active: true
  },
  {
    id: 'srv-8',
    title: 'NRI Property Management & Advisory',
    tagline: 'Seamless Remote Investments & Asset Protection',
    image: '/images/services/service-8-nri.png',
    description: "Offering end-to-end property acquisition, periodic site monitoring, and portfolio management for Non-Resident Indians investing in Hyderabad's high-growth corridors, backed by transparent digital reporting and verified legal safeguards.",
    deliverables: [
      'Virtual site visits & geo-tagged video updates',
      'End-to-end POA, registration & compliance handling',
      'Periodic plot maintenance, fencing & resale support'
    ],
    displayOrder: 8,
    active: true
  },
  {
    id: 'srv-9',
    title: 'Project / Venture Marketing & Channel Partnering',
    tagline: 'Strategic Venture Branding & High-Velocity Sales',
    image: '/images/services/service-9-marketing.png',
    description: 'Partnering with land developers and builders to execute comprehensive go-to-market strategies, digital lead generation, and structured channel partner network distribution for HMDA, DTCP, and RERA-approved projects.',
    deliverables: [
      'Complete venture branding & digital ad campaigns',
      'Dedicated sales associate & channel partner mobilization',
      'On-site weekend mega-drives & closing assistance'
    ],
    displayOrder: 9,
    active: true
  }
];

export const initialSliders = [
  {
    id: 'slide-1',
    taglinePill: 'HMDA & DTCP Approved Plots',
    heading: 'Invest In Prime Open Plots',
    subtitle: 'Clear Titles | Immediate Registration | High ROI',
    description: 'Strategic open plots in Tellapur, Shamshabad, and Kompally growth corridors with 40-60ft BT roads and 100% clear legal documentation.',
    buttonText: 'Explore Open Plots',
    buttonUrl: '/buy-a-property?type=plots',
    desktopImage: '/assets/hero-slide-1-plots.png',
    mobileImage: '/assets/hero-slide-1-plots-mobile.png',
    displayOrder: 1,
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-27T00:00:00Z'
  },
  {
    id: 'slide-2',
    taglinePill: 'Modern High-Rise Living',
    heading: 'Discover Luxury Flats & Apartments',
    subtitle: '2, 3 & 4 BHK | Gachibowli & Madhapur | Gated Amenities',
    description: 'Contemporary apartments equipped with world-class clubhouses, swimming pools, fitness centers, and seamless IT corridor connectivity.',
    buttonText: 'Explore Flats',
    buttonUrl: '/buy-a-property?type=flats',
    desktopImage: '/assets/hero-slide-2-flats.png',
    mobileImage: '/assets/hero-slide-2-flats-mobile.png',
    displayOrder: 2,
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-27T00:00:00Z'
  },
  {
    id: 'slide-3',
    taglinePill: 'Exclusive Independent Living',
    heading: 'Own Your Dream Independent House',
    subtitle: 'Spacious Compounds | 100% Vastu | Private Terraces',
    description: 'Standalone luxury residences and duplex houses with dedicated car porch, private gardens, and peaceful residential layouts across Hyderabad.',
    buttonText: 'Explore Houses',
    buttonUrl: '/buy-a-property?type=independent-house',
    desktopImage: '/assets/hero-slide-3-houses.png',
    mobileImage: '/assets/hero-slide-3-houses-mobile.png',
    displayOrder: 3,
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-27T00:00:00Z'
  },
  {
    id: 'slide-4',
    taglinePill: 'Elite Gated Resort Living',
    heading: 'Experience Gated Community Villas',
    subtitle: 'Triplex Villas | Private Swimming Pools | 24/7 Security',
    description: 'Ultra-luxurious gated villa communities designed for supreme privacy, opulent architecture, and serene resort-style living.',
    buttonText: 'Explore Luxury Villas',
    buttonUrl: '/buy-a-property?type=gated-community-villas',
    desktopImage: '/assets/hero-slide-4-villas.png',
    mobileImage: '/assets/hero-slide-4-villas-mobile.png',
    displayOrder: 4,
    active: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-11-27T00:00:00Z'
  }
];

export const initialTestimonials = [
  {
    id: 'test-1',
    name: 'Vikramaditya Reddy',
    role: 'NRI Investor (Dallas, USA)',
    location: 'Choutuppal RRR & NH-65 Belt',
    property: 'Open Plot in HMDA Gated Layout',
    rating: 5,
    avatar: 'VR',
    avatarBg: 'bg-emerald-600',
    review: 'Being in Dallas, I was initially anxious about buying land in Hyderabad remotely. Founder & CEO D. Suresh Baabu personally walked me through every micro-market detail on video call. They handled the Indian Embassy SPoA and sub-registrar registration seamlessly. The registered documents were delivered safely to my family. Absolute integrity!',
    displayOrder: 1,
    active: true
  },
  {
    id: 'test-2',
    name: 'P. Rajesh & Sunitha',
    role: 'Tech Lead & Architect (Financial District)',
    location: 'Yacharam (Near Bharat Future City)',
    property: '200 Sq. Yds DTCP Gated Plot',
    rating: 5,
    avatar: 'RS',
    avatarBg: 'bg-blue-600',
    review: 'We purchased a 200 sq. yard plot in Yacharam. The title verification was 100% spotless with complete 30-year link records. Their banking desk even helped us get SBI plot loan clearance in just 6 days without running around. Highly recommended for genuine land advisory!',
    displayOrder: 2,
    active: true
  },
  {
    id: 'test-3',
    name: 'Sanjay Mehta',
    role: 'NRI Investor (Dubai, UAE)',
    location: 'Shamshabad Airport Zone',
    property: 'HMDA Commercial & Residential Plots',
    rating: 5,
    avatar: 'SM',
    avatarBg: 'bg-amber-600',
    review: 'Super Best Properties is hands down the benchmark for NRI property investment in Telangana. They sent live drone footage of the exact plot, GPS boundary markings, and RERA certificates. Outstanding execution and zero middleman markups.',
    displayOrder: 3,
    active: true
  },
  {
    id: 'test-4',
    name: 'Dr. K. Srinivas Rao',
    role: 'Senior Consultant (Hyderabad)',
    location: 'LB Nagar Metro Corridor',
    property: 'Commercial Showroom Space',
    rating: 5,
    avatar: 'SR',
    avatarBg: 'bg-purple-600',
    review: "Founder & CEO D. Suresh Baabu's 25+ years of real estate foresight saved us from overpaying on our commercial purchase. His transparent guidance on revenue records, road widening master plans, and municipal permissions gave us total confidence.",
    displayOrder: 4,
    active: true
  },
  {
    id: 'test-5',
    name: 'Harish Chenna',
    role: 'Software Director (London, UK)',
    location: 'Ghatkesar Highway Belt',
    property: 'Premium Plotted Layout',
    rating: 5,
    avatar: 'HC',
    avatarBg: 'bg-rose-600',
    review: 'From London, investing in Hyderabad was completely effortless. Clear TG RERA layout permissions, live video walkthroughs, and prompt WhatsApp updates at every stage. Best real estate consultancy in Telangana!',
    displayOrder: 5,
    active: true
  }
];

export const initialSettings = {
  siteName: 'SUPER BEST PROPERTIES',
  tagline: 'Building Opportunities. Creating Wealth.',
  subTagline: 'PLOTS | FLATS | HOUSES | VILLAS',
  phone: '+91 7075539189',
  whatsappNumber: '917075539189',
  email: 'info.superbestproperties@gmail.com',
  address: 'H.No 5-5-35/193, Prashanth Nagar, Vanasthalipuram, Hyderabad, Telangana 500070',
  googleMapsUrl: 'https://maps.google.com/?q=Vanasthalipuram,Hyderabad',
  headerAnnouncement: 'RERA & HMDA Approved Layouts in Hyderabad Growth Corridors',
  facebookUrl: 'https://www.facebook.com/superbestproperties',
  instagramUrl: 'https://www.instagram.com/info.superbestproperties/',
  linkedinUrl: 'https://www.linkedin.com/company/69665852/',
  youtubeUrl: 'https://www.youtube.com/@superbestproperties',
  seoTitle: 'SUPER BEST PROPERTIES | Real Estate Advisory & Property Solutions | Plots, Flats, Houses, Villas',
  seoDescription: 'Super Best Properties - Your trusted partner in real estate advisory & property solutions across Hyderabad & Telangana. HMDA, DTCP & GHMC approved plots, flats, luxury villas, and commercial spaces.',
  seoKeywords: 'Super Best Properties, Hyderabad Real Estate, Plots in Hyderabad, Flats in Hyderabad, Villas in Hyderabad, Vanasthalipuram real estate, D. Suresh Baabu',
  canonicalUrl: 'https://superbestproperties.com/',
  ogImage: '/assets/logo.png'
};

export const initialSiteContent = {
  companyName: 'SUPER BEST PROPERTIES',
  tagline: 'Building Opportunities. Creating Wealth.',
  subTagline: 'PLOTS | FLATS | HOUSES | VILLAS',
  phone: '+91 7075539189',
  email: 'info.superbestproperties@gmail.com',
  address: 'H.No 5-5-35/193, Prashanth Nagar, Vanasthalipuram, Hyderabad, Telangana 500070',
  heroHeading: 'Find Your Perfect Property',
  heroSubHeading: 'Plots | Flats | Houses | Villas',
  heroDescription: 'Your dream property is just a search away.',
  aboutUsSummary: 'Super Best Properties is a professional real estate advisory and property solutions firm dedicated to helping individuals, families and investors make informed, confident and value-driven property decisions. With a strong understanding of the real estate landscape across Hyderabad and Telangana, we offer comprehensive guidance and access to opportunities across residential, commercial and investment properties.',
  mission: 'To deliver transparent, reliable and high-yield real estate opportunities through ethical practices, verified legal documentation and client-first advisory.',
  vision: 'To be the most trusted and preferred property advisory firm in Hyderabad and Telangana, recognized for integrity, market insight and enduring client wealth creation.',
  founder: {
    name: 'D. Suresh Baabu',
    role: 'Founder & CEO',
    image: '/assets/founder.png',
    qualifications: 'B.Com, MHRM, PGDCA, PGDBM, Diploma in Film Making, Diploma in Labour & Administrative Law.',
    profile: 'A Multi-Solopreneur – Living Many Dreams at Once.',
    experience: 'Over 25+ Years of Versatile Experience in Various Industrial Sectors.'
  },
  whyChooseUs: [
    { title: '100% Clear Titles', description: 'Every layout strictly vetted for HMDA, DTCP, and TG RERA approvals.' },
    { title: '25+ Years Experience', description: 'Guided by veteran leadership with deep knowledge of Hyderabad growth zones.' },
    { title: 'Zero Litigation Risk', description: 'Comprehensive 30-year link document verification before customer commitment.' },
    { title: 'End-to-End Assistance', description: 'Chauffeured site visits, bank loan processing, and sub-registrar registration.' }
  ],
  stats: {
    happyClients: '5,000+',
    yearsExperience: '25+',
    acresDeveloped: '1,200+',
    reraCompliant: '100%'
  }
};

export const initialSiteAssets = [
  {
    id: 'asset-1',
    assetKey: 'website_hero_primary',
    title: 'Website Hero Primary Banner',
    description: 'Primary desktop hero showcase banner for Super Best Properties',
    section: 'Website Hero Section Images',
    deviceVisibility: 'website',
    imageUrl: '/assets/hero-slide-1-plots.png',
    previousImageUrl: '/assets/hero-desktop.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-2',
    assetKey: 'mobile_hero_primary',
    title: 'Mobile App Hero Section Graphic',
    description: 'Primary mobile hero graphic synced live to mobile view & app',
    section: 'Mobile App Hero Section Graphics',
    deviceVisibility: 'mobile',
    imageUrl: '/assets/hero-slide-1-plots-mobile.png',
    previousImageUrl: '/assets/hero-mobile.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-3',
    assetKey: 'brand_logo',
    title: 'Super Best Properties Official Logo',
    description: 'Primary brand logo across header, footer, login, and mobile navigation',
    section: 'Logos and Brand Images',
    deviceVisibility: 'both',
    imageUrl: '/assets/logo.png',
    previousImageUrl: '/assets/logo-grand.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-4',
    assetKey: 'founder_portrait',
    title: 'Founder & CEO Executive Portrait',
    description: 'D. Suresh Baabu official leadership portrait across website & mobile',
    section: 'Section Background Images',
    deviceVisibility: 'both',
    imageUrl: '/assets/founder.png',
    previousImageUrl: '/assets/founder.png',
    cropPosition: 'top',
    displayPosition: 2,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-5',
    assetKey: 'login_bg',
    title: 'Admin & Portal Login Background',
    description: 'Background graphic displayed on login portal',
    section: 'Login Page Background Images',
    deviceVisibility: 'both',
    imageUrl: '/assets/hero-slide-4-villas.png',
    previousImageUrl: '/assets/hero-slide-4-villas-mobile.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-6',
    assetKey: 'register_bg',
    title: 'Associate Registration Graphic',
    description: 'Graphic displayed on registration & associate enquiry section',
    section: 'Registration Page Graphics',
    deviceVisibility: 'both',
    imageUrl: '/assets/hero-slide-2-flats.png',
    previousImageUrl: '/assets/hero-slide-2-flats-mobile.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-7',
    assetKey: 'home_banner_primary',
    title: 'Home Screen Featured Venture Banner',
    description: 'Featured showcase banner on home screen across desktop and mobile',
    section: 'Home Screen Banners',
    deviceVisibility: 'both',
    imageUrl: '/assets/hero-slide-3-houses.png',
    previousImageUrl: '/assets/hero-slide-3-houses-mobile.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: false,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-8',
    assetKey: 'category_featured_banner',
    title: 'Category Showcase Graphic',
    description: 'Featured category banner graphic for plots, flats, and villas',
    section: 'Category Images',
    deviceVisibility: 'both',
    imageUrl: '/assets/categories-reference.png',
    previousImageUrl: '/assets/categories-reference.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-9',
    assetKey: 'promo_banner_primary',
    title: 'Promotional Corridor Offer Banner',
    description: 'Promotional banner synced simultaneously across website and mobile',
    section: 'Promotional Banners',
    deviceVisibility: 'both',
    imageUrl: '/assets/hero-slide-1-plots.png',
    previousImageUrl: '/assets/hero-slide-1-plots.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: false,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-10',
    assetKey: 'dashboard_banner',
    title: 'Dashboard Header Graphic',
    description: 'Visual graphic for executive dashboard and investor portal',
    section: 'Dashboard Graphics',
    deviceVisibility: 'both',
    imageUrl: '/assets/hero-desktop.png',
    previousImageUrl: '/assets/hero-desktop.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-11',
    assetKey: 'app_splash_screen',
    title: 'Mobile App Splash Screen Graphic',
    description: 'Splash screen brand graphic for mobile app view',
    section: 'App Splash Screen Image',
    deviceVisibility: 'mobile',
    imageUrl: '/assets/logo-grand.png',
    previousImageUrl: '/assets/logo.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  },
  {
    id: 'asset-12',
    assetKey: 'app_onboarding_1',
    title: 'Mobile App Onboarding Graphic',
    description: 'Welcome onboarding graphic for mobile app users',
    section: 'App Onboarding Images',
    deviceVisibility: 'mobile',
    imageUrl: '/assets/hero-mobile.png',
    previousImageUrl: '/assets/hero-slide-1-plots-mobile.png',
    cropPosition: 'center',
    displayPosition: 1,
    enabled: true,
    version: 1,
    updatedAt: '2026-12-16T00:00:00Z'
  }
];

