// Agribids - Data File

// Products Array - 20 agricultural products
const products = [
    {
        id: 1,
        name: "Premium Basmati Rice",
        originalPrice: 8500,
        discountedPrice: 7200,
        image: "https://img.freepik.com/free-photo/top-view-raw-rice-inside-plate-dark-desk_140725-92258.jpg",
        description: "High-quality basmati rice grown in the fertile plains of Punjab. Known for its aromatic fragrance and long grains.",
        seller: {
            name: "Muhammad Ismaeel",
            province: "Punjab",
            city: "Sargodha",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-traditional-clothing-field_1150-6143.jpg"
        },
        unit: "40 kg bag",
        inStock: true
    },
    {
        id: 2,
        name: "Organic Wheat",
        originalPrice: 6000,
        discountedPrice: 5500,
        image: "https://img.freepik.com/free-photo/wheat-ears-golden-wheat-closeup-wheat-field-background-wheat-grain_127089-8568.jpg",
        description: "Organically grown wheat without pesticides or chemical fertilizers. Perfect for making healthy chapatis and bread.",
        seller: {
            name: "Ahmed Khan",
            province: "Punjab",
            city: "Faisalabad",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-examining-crops-field_1150-6146.jpg"
        },
        unit: "50 kg bag",
        inStock: true
    },
    {
        id: 3,
        name: "Fresh Cotton",
        originalPrice: 12000,
        discountedPrice: 11000,
        image: "https://img.freepik.com/free-photo/cotton-flower-branch-isolated-white-background_93675-131493.jpg",
        description: "High-grade cotton harvested from the fields of Sindh. Ideal for textile industry and cotton products.",
        seller: {
            name: "Bilawal Bhutto",
            province: "Sindh",
            city: "Larkana",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-traditional-dress-field_1150-6149.jpg"
        },
        unit: "100 kg bale",
        inStock: true
    },
    {
        id: 4,
        name: "Sugarcane",
        originalPrice: 3500,
        discountedPrice: 3200,
        image: "https://img.freepik.com/free-photo/sugarcane-fresh-wooden-table_1150-35025.jpg",
        description: "Sweet and juicy sugarcane, perfect for juice extraction or sugar production. Freshly harvested.",
        seller: {
            name: "Rana Farooq",
            province: "Punjab",
            city: "Jhang",
            image: "https://img.freepik.com/free-photo/elderly-pakistani-farmer-traditional-clothing_1150-6152.jpg"
        },
        unit: "100 kg bundle",
        inStock: true
    },
    {
        id: 5,
        name: "Organic Corn",
        originalPrice: 4500,
        discountedPrice: 4000,
        image: "https://img.freepik.com/free-photo/corn-seeds-wooden-table_1150-17311.jpg",
        description: "Naturally grown corn without harmful chemicals. Great for animal feed or corn flour production.",
        seller: {
            name: "Malik Riaz",
            province: "Punjab",
            city: "Okara",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-working-field_1150-6155.jpg"
        },
        unit: "50 kg bag",
        inStock: true
    },
    {
        id: 6,
        name: "Fresh Potatoes",
        originalPrice: 2500,
        discountedPrice: 2200,
        image: "https://img.freepik.com/free-photo/potatoes-wooden-bowl-sack-dark-surface_1150-42312.jpg",
        description: "Farm-fresh potatoes grown in the northern areas of Pakistan. Perfect size and quality for commercial use.",
        seller: {
            name: "Ali Hassan",
            province: "KPK",
            city: "Swat",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-holding-agricultural-tools_1150-6158.jpg"
        },
        unit: "50 kg bag",
        inStock: true
    },
    {
        id: 7,
        name: "Red Onions",
        originalPrice: 3000,
        discountedPrice: 2700,
        image: "https://img.freepik.com/free-photo/red-onions-wooden-table_1150-17373.jpg",
        description: "Premium quality red onions with excellent shelf life. Ideal for restaurants and food businesses.",
        seller: {
            name: "Shahid Mahmood",
            province: "Sindh",
            city: "Hyderabad",
            image: "https://img.freepik.com/free-photo/young-pakistani-woman-farmer-modern-agricultural-setting_1150-6161.jpg"
        },
        unit: "50 kg bag",
        inStock: true
    },
    {
        id: 8,
        name: "Fresh Tomatoes",
        originalPrice: 2800,
        discountedPrice: 2500,
        image: "https://img.freepik.com/free-photo/tomatoes_144627-15413.jpg",
        description: "Ripe and juicy tomatoes freshly harvested. Perfect for commercial kitchens and food processing.",
        seller: {
            name: "Nasir Hussain",
            province: "Punjab",
            city: "Kasur",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-examining-wheat-crop_1150-6164.jpg"
        },
        unit: "25 kg crate",
        inStock: true
    },
    {
        id: 9,
        name: "Premium Dates",
        originalPrice: 9000,
        discountedPrice: 8000,
        image: "https://img.freepik.com/free-photo/dates-fruit-bowl_1150-17428.jpg",
        description: "High-quality dates from Sindh. Sweet, nutritious and perfect for retail or wholesale.",
        seller: {
            name: "Abdul Qadir",
            province: "Sindh",
            city: "Khairpur",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-harvesting-vegetables_1150-6167.jpg"
        },
        unit: "20 kg box",
        inStock: true
    },
    {
        id: 10,
        name: "Fresh Mangoes",
        originalPrice: 7000,
        discountedPrice: 6500,
        image: "https://img.freepik.com/free-photo/mango-fruit-wooden-table_1150-35337.jpg",
        description: "Sweet and aromatic mangoes from the orchards of Punjab. Available in Chaunsa, Sindhri, and Anwar Ratol varieties.",
        seller: {
            name: "Chaudhry Aslam",
            province: "Punjab",
            city: "Multan",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-traditional-attire-field_1150-6170.jpg"
        },
        unit: "20 kg box",
        inStock: true
    },
    {
        id: 11,
        name: "Organic Lentils",
        originalPrice: 5500,
        discountedPrice: 5000,
        image: "https://img.freepik.com/free-photo/red-lentils-wooden-bowl_1150-42874.jpg",
        description: "Organically grown lentils, high in protein and essential nutrients. Perfect for daal preparation.",
        seller: {
            name: "Zahid Ali",
            province: "Punjab",
            city: "Gujranwala",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-traditional-clothing_1150-6173.jpg"
        },
        unit: "25 kg bag",
        inStock: true
    },
    {
        id: 12,
        name: "Fresh Apples",
        originalPrice: 8500,
        discountedPrice: 7800,
        image: "https://img.freepik.com/free-photo/red-apples-wooden-box_1150-12334.jpg",
        description: "Crisp and juicy apples from the orchards of Balochistan. Available in Red Delicious and Golden varieties.",
        seller: {
            name: "Mir Khan",
            province: "Balochistan",
            city: "Quetta",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-working-rice-field_1150-6176.jpg"
        },
        unit: "20 kg box",
        inStock: true
    },
    {
        id: 13,
        name: "Organic Honey",
        originalPrice: 12000,
        discountedPrice: 10500,
        image: "https://img.freepik.com/free-photo/honey-jar-with-honey-dipper_1150-17464.jpg",
        description: "Pure, unprocessed honey collected from the mountains of KPK. Known for its medicinal properties.",
        seller: {
            name: "Hameed Gul",
            province: "KPK",
            city: "Swat",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-cotton-field_1150-6179.jpg"
        },
        unit: "10 kg container",
        inStock: true
    },
    {
        id: 14,
        name: "Fresh Oranges",
        originalPrice: 6000,
        discountedPrice: 5500,
        image: "https://img.freepik.com/free-photo/oranges-wooden-table_1150-9300.jpg",
        description: "Sweet and juicy oranges from the orchards of Punjab. Perfect for juice extraction or direct consumption.",
        seller: {
            name: "Tariq Mehmood",
            province: "Punjab",
            city: "Sargodha",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-modern-agricultural-equipment_1150-6182.jpg"
        },
        unit: "20 kg box",
        inStock: true
    },
    {
        id: 15,
        name: "Organic Milk",
        originalPrice: 4000,
        discountedPrice: 3800,
        image: "https://img.freepik.com/free-photo/milk-glass-jug-wooden-table_1150-17621.jpg",
        description: "Fresh, organic milk from grass-fed cows. No hormones or antibiotics used. Delivered in hygienic containers.",
        seller: {
            name: "Rashid Khan",
            province: "Punjab",
            city: "Sahiwal",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-fruit-orchard_1150-6185.jpg"
        },
        unit: "20 liter container",
        inStock: true
    },
    {
        id: 16,
        name: "Fresh Eggs",
        originalPrice: 3500,
        discountedPrice: 3300,
        image: "https://img.freepik.com/free-photo/eggs-wooden-bowl_1150-38318.jpg",
        description: "Farm-fresh eggs from free-range chickens. Rich in nutrients and perfect for commercial kitchens.",
        seller: {
            name: "Sajid Mahmood",
            province: "Punjab",
            city: "Sheikhupura",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-rice-paddy-field_1150-6188.jpg"
        },
        unit: "30 dozen carton",
        inStock: true
    },
    {
        id: 17,
        name: "Organic Vegetables Mix",
        originalPrice: 4500,
        discountedPrice: 4000,
        image: "https://img.freepik.com/free-photo/vegetables-set-left-black-slate_1220-685.jpg",
        description: "Assorted organic vegetables including carrots, cauliflower, peas, and more. Freshly harvested and pesticide-free.",
        seller: {
            name: "Amina Bibi",
            province: "Punjab",
            city: "Lahore",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-vegetable-garden_1150-6191.jpg"
        },
        unit: "25 kg assorted box",
        inStock: true
    },
    {
        id: 18,
        name: "Premium Saffron",
        originalPrice: 25000,
        discountedPrice: 22000,
        image: "https://img.freepik.com/free-photo/saffron-spice-wooden-surface_1150-17376.jpg",
        description: "High-quality saffron grown in the northern areas of Pakistan. Known for its aroma and color.",
        seller: {
            name: "Karim Shah",
            province: "GB",
            city: "Hunza",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-traditional-clothing-field_1150-6194.jpg"
        },
        unit: "100 gram pack",
        inStock: true
    },
    {
        id: 19,
        name: "Fresh Fish",
        originalPrice: 9000,
        discountedPrice: 8500,
        image: "https://img.freepik.com/free-photo/fresh-fish-white_144627-24519.jpg",
        description: "Freshly caught fish from the coastal areas of Sindh. Various varieties available including Pomfret and Rohu.",
        seller: {
            name: "Ibrahim Baloch",
            province: "Sindh",
            city: "Karachi",
            image: "https://img.freepik.com/free-photo/pakistani-woman-farmer-harvesting-crops_1150-6197.jpg"
        },
        unit: "10 kg box",
        inStock: true
    },
    {
        id: 20,
        name: "Organic Chicken",
        originalPrice: 7500,
        discountedPrice: 7000,
        image: "https://img.freepik.com/free-photo/raw-chicken-wooden-cutting-board_1150-37967.jpg",
        description: "Free-range, organically raised chicken. No hormones or antibiotics used. Perfect for restaurants and meat shops.",
        seller: {
            name: "Saleem Ahmed",
            province: "Punjab",
            city: "Rawalpindi",
            image: "https://img.freepik.com/free-photo/pakistani-farmer-tractor-agricultural-field_1150-6200.jpg"
        },
        unit: "20 kg box",
        inStock: true
    }
];

// Services Array - 20 agricultural services
const services = [
    {
        id: 1,
        name: "Tractor Rental",
        image: "https://img.freepik.com/free-photo/tractor-field-harvesting_1150-6080.jpg",
        description: "Rent modern tractors for plowing, harvesting, and other agricultural needs. Daily, weekly, and monthly rental options available.",
        price: 5000,
        priceUnit: "per day",
        provider: "AgriMachines Pakistan"
    },
    {
        id: 2,
        name: "Crop Consultation",
        image: "https://img.freepik.com/free-photo/farmer-agronomist-checking-wheat-field_1150-6087.jpg",
        description: "Expert advice on crop selection, disease management, and yield optimization from agricultural specialists.",
        price: 3000,
        priceUnit: "per session",
        provider: "AgriExperts Ltd."
    },
    {
        id: 3,
        name: "Soil Testing",
        image: "https://img.freepik.com/free-photo/scientist-examining-soil-sample-laboratory_1150-6089.jpg",
        description: "Comprehensive soil analysis to determine nutrient levels, pH balance, and recommendations for optimal fertilization.",
        price: 2500,
        priceUnit: "per acre",
        provider: "SoilTech Pakistan"
    },
    {
        id: 4,
        name: "Irrigation System Installation",
        image: "https://img.freepik.com/free-photo/irrigation-system-agricultural-field_1150-6092.jpg",
        description: "Professional installation of modern irrigation systems including drip irrigation, sprinklers, and water management solutions.",
        price: 15000,
        priceUnit: "per acre",
        provider: "WaterWise Solutions"
    },
    {
        id: 5,
        name: "Harvesting Services",
        image: "https://img.freepik.com/free-photo/combine-harvester-working-wheat-field_1150-6095.jpg",
        description: "Professional harvesting services with modern equipment for wheat, rice, cotton, and other major crops.",
        price: 8000,
        priceUnit: "per acre",
        provider: "Harvest Pro Pakistan"
    },
    {
        id: 6,
        name: "Pest Control",
        image: "https://img.freepik.com/free-photo/farmer-spraying-pesticide-crop-field_1150-6098.jpg",
        description: "Effective pest management solutions using integrated pest management techniques and eco-friendly products.",
        price: 3500,
        priceUnit: "per acre",
        provider: "PestGuard Services"
    },
    {
        id: 7,
        name: "Seed Treatment",
        image: "https://img.freepik.com/free-photo/seeds-wooden-bowl-agricultural-concept_1150-6101.jpg",
        description: "Professional seed treatment services to enhance germination, protect against diseases, and improve crop yield.",
        price: 2000,
        priceUnit: "per 50kg",
        provider: "SeedTech Solutions"
    },
    {
        id: 8,
        name: "Farm Labor Supply",
        image: "https://img.freepik.com/free-photo/farm-workers-harvesting-crops_1150-6104.jpg",
        description: "Reliable and skilled farm workers available for seasonal or permanent agricultural work. All workers are vetted and experienced.",
        price: 1500,
        priceUnit: "per worker/day",
        provider: "AgriWorkforce Pakistan"
    },
    {
        id: 9,
        name: "Agricultural Training",
        image: "https://img.freepik.com/free-photo/agricultural-training-session-field_1150-6107.jpg",
        description: "Comprehensive training programs on modern farming techniques, equipment operation, and agricultural best practices.",
        price: 10000,
        priceUnit: "per program",
        provider: "AgriSkills Institute"
    },
    {
        id: 10,
        name: "Drone Crop Monitoring",
        image: "https://img.freepik.com/free-photo/drone-flying-over-agricultural-field_1150-6110.jpg",
        description: "Advanced drone technology for crop monitoring, disease detection, and growth assessment with detailed reports.",
        price: 5000,
        priceUnit: "per survey",
        provider: "AgroDrone Technologies"
    },
    {
        id: 11,
        name: "Greenhouse Construction",
        image: "https://img.freepik.com/free-photo/modern-greenhouse-agricultural-production_1150-6113.jpg",
        description: "Design and construction of modern greenhouses for year-round cultivation, climate control, and optimal growing conditions.",
        price: 250000,
        priceUnit: "basic setup",
        provider: "GreenLife Structures"
    },
    {
        id: 12,
        name: "Organic Certification",
        image: "https://img.freepik.com/free-photo/organic-certification-stamp-document_1150-6116.jpg",
        description: "Complete assistance in obtaining organic certification for your farm products, including documentation and inspection preparation.",
        price: 35000,
        priceUnit: "per application",
        provider: "OrganicCert Pakistan"
    },
    {
        id: 13,
        name: "Farm Accounting",
        image: "https://img.freepik.com/free-photo/accountant-working-financial-documents-agriculture_1150-6119.jpg",
        description: "Professional accounting services specialized for agricultural businesses, including tax planning, financial statements, and subsidy applications.",
        price: 8000,
        priceUnit: "per month",
        provider: "AgriAccounts Solutions"
    },
    {
        id: 14,
        name: "Livestock Health Services",
        image: "https://img.freepik.com/free-photo/veterinarian-examining-cattle-farm_1150-6122.jpg",
        description: "Veterinary services for farm animals including vaccinations, health check-ups, and treatment of common livestock diseases.",
        price: 3000,
        priceUnit: "per visit",
        provider: "PakVet Services"
    },
    {
        id: 15,
        name: "Cold Storage Rental",
        image: "https://img.freepik.com/free-photo/cold-storage-facility-agricultural-products_1150-6125.jpg",
        description: "Modern cold storage facilities for preserving fruits, vegetables, and other perishable agricultural products.",
        price: 15000,
        priceUnit: "per ton/month",
        provider: "CoolChain Pakistan"
    },
    {
        id: 16,
        name: "Farm Equipment Repair",
        image: "https://img.freepik.com/free-photo/mechanic-repairing-tractor-engine_1150-6128.jpg",
        description: "Professional repair and maintenance services for all types of agricultural equipment and machinery.",
        price: 2500,
        priceUnit: "basic service",
        provider: "AgriMech Repairs"
    },
    {
        id: 17,
        name: "Agricultural Loans",
        image: "https://img.freepik.com/free-photo/financial-advisor-discussing-loan-options-farmer_1150-6131.jpg",
        description: "Financial services tailored for farmers including seasonal loans, equipment financing, and expansion capital.",
        price: 0,
        priceUnit: "consultation free",
        provider: "AgriFinance Pakistan"
    },
    {
        id: 18,
        name: "Water Well Installation",
        image: "https://img.freepik.com/free-photo/water-well-drilling-equipment-rural-area_1150-6134.jpg",
        description: "Professional drilling and installation of water wells for agricultural irrigation with pumping systems.",
        price: 150000,
        priceUnit: "basic setup",
        provider: "AquaDrill Services"
    },
    {
        id: 19,
        name: "Crop Insurance",
        image: "https://img.freepik.com/free-photo/insurance-agent-discussing-policy-farmer-field_1150-6137.jpg",
        description: "Comprehensive crop insurance plans to protect against weather damage, pests, diseases, and market fluctuations.",
        price: 0,
        priceUnit: "quote based on acreage",
        provider: "AgriShield Insurance"
    },
    {
        id: 20,
        name: "Farm-to-Market Transportation",
        image: "https://img.freepik.com/free-photo/truck-transporting-agricultural-products-market_1150-6140.jpg",
        description: "Reliable transportation services for moving agricultural products from farms to markets, with temperature-controlled options available.",
        price: 10000,
        priceUnit: "per trip",
        provider: "AgriLogistics Pakistan"
    }
];

// Cart Array - Will be populated when user adds products
let cart = [];