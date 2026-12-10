/* The Pune Hair Company: shared data (loaded by index.html and admin.html) */
window.TPHC = (function () {
  const LENGTHS = [
    { id: 'short', label: 'Short / Men' },
    { id: 'shoulder', label: 'Shoulder' },
    { id: 'midback', label: 'Mid-Back' },
    { id: 'waist', label: 'Waist' }
  ];

  const BRANCHES = [
    { id: 'aundh', name: 'Aundh', tag: 'Flagship',
      address: 'PT 4, Meena Sai Apartment, Pushpak Park, Ground Floor, ITI Rd, Aundh, Pune 411067',
      open: '10:00', close: '20:00', hours: '10:00 AM – 8:00 PM daily',
      phone: '+91 70304 81000', wa: '917030481000',
      map: 'https://www.google.com/maps/search/?api=1&query=The+Pune+Hair+Company+Aundh+Pune' },
    { id: 'kothrud', name: 'Kothrud', tag: '',
      address: 'Shop No. 14, Ground Floor, Krishna Prasad Society, Paud Road, Kothrud, Pune 411038',
      open: '10:00', close: '22:00', hours: '10:00 AM – 10:00 PM daily',
      phone: '+91 92717 10707', wa: '919271710707',
      map: 'https://www.google.com/maps/search/?api=1&query=The+Pune+Hair+Company+Kothrud+Pune' }
  ];

  const TEAM = [
    { id: 'nagesh', name: 'Nagesh Jadhav', role: 'Co-Founder & Master Colorist', branch: 'aundh', founder: true },
    { id: 'prasad', name: 'Prasad Adhav', role: 'Co-Founder & Creative Director', branch: 'aundh', founder: true },
    { id: 'nitesh', name: 'Nitesh Desai', role: 'Co-Founder & Hair Specialist', branch: 'aundh', founder: true },
    { id: 'akshay', name: 'Akshay', role: 'Senior Stylist & Colorist', branch: 'aundh' },
    { id: 'yash', name: 'Yash', role: 'Hair Care & Treatment Specialist', branch: 'aundh' },
    { id: 'aditya', name: 'Aditya', role: "Men's Fade, Blow-Dry & Beard", branch: 'aundh' },
    { id: 'onkar', name: 'Onkar', role: 'Senior Color & Chemical Specialist', branch: 'kothrud' },
    { id: 'yogesh', name: 'Yogesh', role: 'Hair Spa, Keratin & Nanoplastia Specialist', branch: 'kothrud' }
  ];

  const CATEGORIES = [
    { id: 'cut', name: 'Haircuts & Styling' },
    { id: 'color', name: 'Color & Balayage' },
    { id: 'treat', name: 'Treatments & Hair Fixing' },
    { id: 'groom', name: 'Grooming, Skin & Nails' }
  ];

  // price: [short, shoulder, midback, waist]  |  flat: single price for all lengths
  // from:true shows "from"; range shows min–max for Root Touch-Up
  const SERVICES = [
    { id: 'sig-cut', cat: 'cut', name: 'Signature Haircut & Blow-Dry', mins: 60, price: [799, 999, 1199, 1399], popular: true },
    { id: 'men-cut', cat: 'cut', name: "Men's Precision Haircut / Fade / Mullet", mins: 45, flat: 499, popular: true },
    { id: 'wash-bd', cat: 'cut', name: 'Wash & Luxe Blow-Dry', mins: 45, price: [599, 799, 999, 1199] },
    { id: 'root', cat: 'color', name: 'Root Touch-Up', mins: 60, price: [1299, 1499, 1699, 1999] },
    { id: 'global', cat: 'color', name: 'Global Hair Color', mins: 90, price: [1299, 2799, 3699, 4599] },
    { id: 'hilite', cat: 'color', name: 'Highlights / Babylights', mins: 120, price: [2499, 3999, 5299, 6499] },
    { id: 'balayage', cat: 'color', name: 'Signature Balayage / Airtouch', mins: 150, price: [3999, 5499, 6999, 8499], popular: true },
    { id: 'spa', cat: 'treat', name: 'Nourishing Hair Spa', mins: 60, price: [1199, 1499, 1899, 2299], popular: true },
    { id: 'keratin', cat: 'treat', name: 'Keratin / Hair Botox', mins: 150, price: [3499, 4999, 6999, 8999] },
    { id: 'nano', cat: 'treat', name: 'Smoothening / Nanoplastia', mins: 180, price: [3499, 5299, 7499, 9499] },
    { id: 'fixing', cat: 'treat', name: 'Non-Surgical Hair Fixing / Patch', mins: 120, flat: 6999, from: true },
    { id: 'beard', cat: 'groom', name: 'Beard Trim & Detox', mins: 30, flat: 299 },
    { id: 'thread', cat: 'groom', name: 'Threading', mins: 15, flat: 99 },
    { id: 'mani', cat: 'groom', name: 'Manicure Ritual', mins: 60, flat: 699 },
    { id: 'pedi', cat: 'groom', name: 'Pedicure Ritual', mins: 60, flat: 899 },
    { id: 'facial', cat: 'groom', name: 'Glow Facial / Clean-Up', mins: 60, flat: 1299 }
  ];

  const lengthIndex = id => Math.max(0, LENGTHS.findIndex(l => l.id === id));
  const priceOf = (s, lenId) => s.flat != null ? s.flat : s.price[lengthIndex(lenId)];
  const inr = n => '₹' + Number(n).toLocaleString('en-IN');
  const priceLabel = (s, lenId) => (s.from ? 'from ' : '') + inr(priceOf(s, lenId)) + (s.from ? '+' : '');
  const durLabel = m => m >= 60 ? (Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '')) : m + 'm';

  return { LENGTHS, BRANCHES, TEAM, CATEGORIES, SERVICES, priceOf, priceLabel, inr, durLabel,
    PINS: { '1111': 'Owner', '2222': 'Reception', '3333': 'Stylist' } };
})();
