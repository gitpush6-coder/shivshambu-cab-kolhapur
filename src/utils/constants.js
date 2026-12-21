/**
 * Verified baseline business constants.
 * Dynamic values will be loaded from Firestore in Phase 3+.
 * Note: whatsappNumber is intentionally empty until explicitly confirmed.
 */
export const BUSINESS_INFO = {
  name: 'Shivshambu Cab Kolhapur',
  category: 'Cab, Taxi & Car Rental Services',
  businessType: 'Tours & Travels',
  tagline: 'Your Trusted Travel Partner',
  location: 'Kolhapur, Maharashtra, India',
  operatingHours: '24 Hours / 7 Days',
  serviceCoverage: 'Kolhapur to All Maharashtra',
  primaryOwner: 'Vinayak Patil',
  primaryPhone: '+91 77439 99739',
  primaryPhoneHref: 'tel:+917743999739',
  secondaryOwner: 'Vishal Pandharbale',
  secondaryPhone: '+91 91567 58439',
  secondaryPhoneHref: 'tel:+919156758439',
  whatsappNumber: '',
  email: 'vinayakpatil18995@gmail.com',
  emailHref: 'mailto:vinayakpatil18995@gmail.com',
  secondaryEmail: 'pandharbalevishal22@gmail.com',
  secondaryEmailHref: 'mailto:pandharbalevishal22@gmail.com',
};

/**
 * Verified fleet model roster.
 * Images are representative model references (never presented as company-owned photography).
 */
export const FLEET_MODELS = [
  {
    id: 'kia-carens-clavis',
    name: 'Kia Carens Clavis',
    category: 'MPV',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/kia-carens-clavis.png',
  },
  {
    id: 'maruti-suzuki-ertiga',
    name: 'Maruti Suzuki Ertiga',
    category: 'MPV',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/maruti-ertiga.jpg',
  },
  {
    id: 'toyota-innova-crysta',
    name: 'Toyota Innova Crysta',
    category: 'Premium MPV',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/toyota-innova-crysta.jpg',
  },
  {
    id: 'maruti-suzuki-swift',
    name: 'Maruti Suzuki Swift',
    category: 'Hatchback',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/maruti-swift.jpg',
  },
  {
    id: 'hyundai-aura',
    name: 'Hyundai Aura',
    category: 'Sedan',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/hyundai-aura.png',
  },
  {
    id: 'force-tempo-traveller',
    name: 'Force Tempo Traveller',
    category: 'Group Traveller',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/force-tempo-traveller.jpg',
  },
  {
    id: 'force-cruiser',
    name: 'Force Cruiser',
    category: 'Utility MUV',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/force-cruiser.jpg',
  },
  {
    id: 'chevrolet-tavera',
    name: 'Chevrolet Tavera',
    category: 'MUV',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/chevrolet-tavera.jpg',
  },
  {
    id: 'force-urbania',
    name: 'Force Urbania',
    category: 'Luxury Van',
    seatingCapacity: 'As per vehicle model',
    imageUrl: '/assets/fleet/force-urbania.webp',
  },
];
