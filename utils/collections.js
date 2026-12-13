// Single source for navigation. `title` must match the ListenPage title (it keys localStorage).
export const SECTIONS = [
  {
    name: 'Keertan',
    href: '/Keertan',
    items: [
      { title: 'Classic Akhand Keertan', href: '/Keertan/AkhandKeertan', blurb: 'SDO, Dulla Ji, Jeevan Singh Ji, Gagandeep Singh & more' },
      { title: 'Darbar Sahib Keertan', href: '/Keertan/DarbarSahibPuratanKeertanSGPC', blurb: 'Puratan keertan from Sri Harmandir Sahib' },
      { title: 'Time Based Keertan', href: '/Keertan/TimeBasedRaagKeertan', blurb: 'Raags by time of day' },
      { title: 'Random Radio', href: '/Keertan/RandomRadio' },
      { title: 'All Keertan', href: '/Keertan/AllKeertan' },
    ],
  },
  {
    name: 'Katha',
    href: '/Katha',
    items: [
      { title: 'Bhagat Jaswant Singh Ji', href: '/Katha/BhagatJaswantSinghJi', blurb: 'Sehaj Paath, pothis & steeks' },
      { title: 'Giani Parminder Singh Ji', href: '/Katha/GianiParminderSinghJi', blurb: 'Itihaas, Vaaran Bhai Gurdas Ji' },
      { title: 'Giani Sher Singh Ji', href: '/Katha/GianiSherSinghJi', blurb: 'Guru Itihaas, Vairag Shatak' },
      { title: 'Vadde Mahapurk SGGS Katha', href: '/Katha/SantGianiGurbachanSinghJiSGGSKatha', blurb: 'Sant Giani Gurbachan Singh Ji' },
      { title: 'Sant Waryam Singh Ji', href: '/Katha/SantWaryamSinghJi', blurb: 'Shabad Surat Marg' },
      { title: 'Bhai Sukha Singh', href: '/Katha/BhSukhaS' },
      { title: 'Misellaneous Topics', href: '/Katha/MiscellaneousTopics' },
    ],
  },
  {
    name: 'Paath',
    href: '/Paath',
    items: [{ title: 'Play Random Paath', href: '/Paath', blurb: 'Sri Guru Granth Sahib Ji paath' }],
  },
];
