import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Booking, Property, Review, User, Wishlist } from '../models/index.js';

async function seedDatabase() {
  try {
    await connectDB();

    await Promise.all([
      Wishlist.deleteMany({}),
      Review.deleteMany({}),
      Booking.deleteMany({}),
      Property.deleteMany({}),
      User.deleteMany({}),
    ]);

    const guest = await User.create({
      name: 'Maya Lin',
      email: 'maya@wanderlust.app',
      password: 'Password123!',
      role: 'guest',
      phone: '+1 (415) 555-0148',
      location: 'San Francisco, USA',
      bio: 'Design researcher chasing quiet mornings, coastal trails, and thoughtful architecture.',
    });

    const host = await User.create({
      name: 'Aarav Mehta',
      email: 'aarav@wanderlust.app',
      password: 'Password123!',
      role: 'host',
      phone: '+91 98201 44510',
      location: 'Mumbai & Goa, India',
      bio: 'Architect & Superhost curating slow-living mountain cabins and sunlit coastal villas.',
      isSuperhost: true,
    });

    const hostTwo = await User.create({
      name: 'Elena Papadopoulos',
      email: 'elena@wanderlust.app',
      password: 'Password123!',
      role: 'host',
      location: 'Oia, Santorini',
      bio: 'Sharing Cycladic craftsmanship and calm seaside hospitality.',
      isSuperhost: true,
    });

    const properties = await Property.insertMany([
      {
        title: 'Cedar Ridge Timber A-Frame',
        description:
          'Perched above an apple orchard overlooking the Beas valley, Cedar Ridge pairs floor-to-ceiling alpine glass with a hand-built stone hearth and serene pine decks.',
        category: 'Mountains',
        location: 'Manali, Himachal Pradesh',
        city: 'Manali',
        country: 'India',
        coordinates: { lat: 32.2432, lng: 77.1892 },
        pricePerNight: 145,
        maxGuests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        amenities: ['High-Speed Wi-Fi', 'Mountain View', 'Fireplace', 'Full Kitchen', 'Free Parking'],
        images: [
          { url: 'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: host._id,
        isFeatured: true,
        isPopular: true,
      },
      {
        title: 'Casa Solis Courtyard Villa',
        description:
          'A restored Indo-Portuguese heritage home tucked inside a quiet banyan grove in Assagao with a private saltwater plunge pool and lime-washed verandas.',
        category: 'Villas',
        location: 'Assagao, Goa',
        city: 'Goa',
        country: 'India',
        coordinates: { lat: 15.5916, lng: 73.7715 },
        pricePerNight: 260,
        maxGuests: 6,
        bedrooms: 3,
        beds: 3,
        bathrooms: 3,
        amenities: ['Private Pool', 'High-Speed Wi-Fi', 'Air Conditioning', 'Full Kitchen', 'Outdoor Patio'],
        images: [
          { url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: host._id,
        isFeatured: true,
        isPopular: true,
      },
      {
        title: 'Aegean Horizon Cave Suite',
        description:
          'Sculpted into volcanic caldera cliffs with uninterrupted views of the Aegean Sea, private sunset dining terrace, and quick stone steps to Ammoudi Bay.',
        category: 'Beach',
        location: 'Oia, Santorini',
        city: 'Santorini',
        country: 'Greece',
        coordinates: { lat: 36.4618, lng: 25.3753 },
        pricePerNight: 320,
        maxGuests: 2,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        amenities: ['Ocean View', 'Private Pool', 'Air Conditioning', 'High-Speed Wi-Fi', 'Outdoor Patio'],
        images: [
          { url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: hostTwo._id,
        isFeatured: true,
        isPopular: true,
      },
      {
        title: 'Kamo River Machiya Loft',
        description:
          'Minimalist cypress wood and woven tatami meet modern studio living along Kyoto’s serene Kamo River, steps from artisan tea houses and morning temples.',
        category: 'Apartments',
        location: 'Higashiyama, Kyoto',
        city: 'Kyoto',
        country: 'Japan',
        coordinates: { lat: 35.0037, lng: 135.7785 },
        pricePerNight: 185,
        maxGuests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        amenities: ['High-Speed Wi-Fi', 'Dedicated Workspace', 'Air Conditioning', 'Full Kitchen', 'Washer & Dryer'],
        images: [
          { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: hostTwo._id,
        isFeatured: false,
        isPopular: true,
      },
      {
        title: 'Starlight Geodesic Desert Dome',
        description:
          'Sleep beneath an unobstructed canopy of desert stars in a climate-controlled luxury geodesic dome set amidst golden Thar dunes.',
        category: 'Camping',
        location: 'Jaisalmer, Rajasthan',
        city: 'Jaisalmer',
        country: 'India',
        coordinates: { lat: 26.9157, lng: 70.9083 },
        pricePerNight: 115,
        maxGuests: 2,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        amenities: ['Air Conditioning', 'Outdoor Patio', 'Fireplace', 'Free Parking', 'Pet Friendly'],
        images: [
          { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1537905569824-f89f14cceb68?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: host._id,
        isFeatured: true,
        isPopular: false,
      },
      {
        title: 'Driftwood Cove Beach Bungalow',
        description:
          'Wake to gentle Arabian Sea waves fifty steps from your teak veranda, with bright linen interiors and shaded hammocks under coconut palms.',
        category: 'Beach',
        location: 'Palolem, Goa',
        city: 'Goa',
        country: 'India',
        coordinates: { lat: 15.01, lng: 74.0233 },
        pricePerNight: 165,
        maxGuests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        amenities: ['Ocean View', 'High-Speed Wi-Fi', 'Air Conditioning', 'Outdoor Patio', 'Pet Friendly'],
        images: [
          { url: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: host._id,
        isFeatured: false,
        isPopular: false,
      },
      {
        title: 'Amalfi Lemon Grove Villa',
        description:
          'Terraced limestone villa surrounded by fragrant Amalfi lemon trees with panoramic Mediterranean views and an infinity plunge pool.',
        category: 'Villas',
        location: 'Ravello, Italy',
        city: 'Ravello',
        country: 'Italy',
        coordinates: { lat: 40.6489, lng: 14.6129 },
        pricePerNight: 390,
        maxGuests: 8,
        bedrooms: 4,
        beds: 5,
        bathrooms: 4,
        amenities: ['Ocean View', 'Private Pool', 'Full Kitchen', 'Air Conditioning', 'Outdoor Patio'],
        images: [
          { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: hostTwo._id,
        isFeatured: true,
        isPopular: true,
      },
      {
        title: 'Nordic Loft with Skylight Studio',
        description:
          'Sun-drenched top-floor apartment in Christianshavn featuring warm oak floors, curated Danish design pieces, and canal views.',
        category: 'Apartments',
        location: 'Copenhagen, Denmark',
        city: 'Copenhagen',
        country: 'Denmark',
        coordinates: { lat: 55.6761, lng: 12.5683 },
        pricePerNight: 210,
        maxGuests: 4,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        amenities: ['High-Speed Wi-Fi', 'Dedicated Workspace', 'Full Kitchen', 'Washer & Dryer', 'Fireplace'],
        images: [
          { url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80' },
          { url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80' },
        ],
        host: hostTwo._id,
        isFeatured: false,
        isPopular: false,
      },
    ]);

    const completedBooking = await Booking.create({
      property: properties[0]._id,
      user: guest._id,
      checkIn: new Date('2026-09-10'),
      checkOut: new Date('2026-09-14'),
      guests: 2,
      nightlyRate: 145,
      nights: 4,
      cleaningFee: 35,
      serviceFee: 46,
      totalPrice: 661,
      status: 'completed',
      paymentStatus: 'paid',
    });

    await Booking.create({
      property: properties[1]._id,
      user: guest._id,
      checkIn: new Date('2027-01-15'),
      checkOut: new Date('2027-01-19'),
      guests: 4,
      nightlyRate: 260,
      nights: 4,
      cleaningFee: 35,
      serviceFee: 83,
      totalPrice: 1158,
      status: 'confirmed',
      paymentStatus: 'paid',
    });

    await Review.create({
      property: properties[0]._id,
      user: guest._id,
      booking: completedBooking._id,
      rating: 5,
      comment:
        'Waking up to the mist rolling through the cedar trees was unforgettable.',
    });

    await Wishlist.create({
      user: guest._id,
      properties: [properties[0]._id, properties[1]._id],
    });

    console.log('Wanderlust database seeded with 8 properties!');
    console.log('Guest login: maya@wanderlust.app / Password123!');
    console.log('Host login:  aarav@wanderlust.app / Password123!');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
