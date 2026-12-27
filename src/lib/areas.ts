export interface AreaInfo {
  name: string
  description: string
  landmarks: string[]
  services: string[]
}

export const areasData: Record<string, AreaInfo> = {
  satellite: {
    name: 'Satellite',
    description:
      "Satellite is Ahmedabad's premium event hub, home to some of the city's finest banquet halls and open-air venues. Find verified nail artists, makeup artists, and mehndi artists for weddings, receptions, and corporate events.",
    landmarks: ['Iscon Mall', 'Satellite Cross Roads', 'Jodhpur Village', 'Husain Dargah'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  vastrapur: {
    name: 'Vastrapur',
    description:
      'Vastrapur is a wedding favourite in central Ahmedabad, known for its lakeside venues and cultural celebrations. Discover trusted bridal mehndi, makeup, and nail artists with years of experience.',
    landmarks: [
      'Vastrapur Lake',
      'Vastrapur Lake Garden',
      'Shreyas Folk Museum',
      'Gujarat Vidya Pith',
    ],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Catering Consultants',
    ],
  },
  bopal: {
    name: 'Bopal',
    description:
      "Bopal is one of Ahmedabad's fastest-growing residential areas, attracting new-generation artists with fresh styles. Find modern wedding artists who blend tradition with contemporary aesthetics.",
    landmarks: ['Bopal Bridge', 'Science City Road', 'Bopal Gymkhana', 'Shreyas Railway Crossing'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  'prahlad-nagar': {
    name: 'Prahlad Nagar',
    description:
      'Prahlad Nagar is known for its upscale banquet halls and corporate event venues. Find professional event planners, decor specialists, and makeup artists who specialise in grand celebrations.',
    landmarks: [
      'Prahlad Nagar Garden',
      'One World West',
      'Iscon Emporio',
      'Prahlad Nagar Cross Roads',
    ],
    services: [
      'Corporate Event Planners',
      'Nail Artists',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
  thaltej: {
    name: 'Thaltej',
    description:
      'Thaltej is a prime residential area with experienced bridal specialists. Find mehndi artists and makeup artists who offer home-visit services and understand traditional Gujarati wedding rituals.',
    landmarks: ['Thaltej Cross Roads', 'SG Highway', 'Thaltej Tekra', 'Jodhpur Village'],
    services: [
      'Bridal Mehndi Artists',
      'Makeup Artists',
      'Nail Artists',
      'Mehndi Artists',
      'Event Planners',
    ],
  },
  gota: {
    name: 'Gota',
    description:
      'Gota offers quality artists at competitive prices. Perfect for weddings, birthdays, and festive celebrations without breaking the budget.',
    landmarks: ['Gota Cross Roads', 'SP Ring Road', 'Gota Bridge', 'Sattva Golf Homes'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  'south-bopal': {
    name: 'South Bopal',
    description:
      'South Bopal is a premium residential community with verified artists who specialise in intimate home celebrations and grand events alike.',
    landmarks: ['South Bopal Road', 'Shilaj Circle', 'Ghuma Santej', 'Ambli Bopal Road'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  'science-city': {
    name: 'Science City',
    description:
      'Science City area is known for its grand event venues and open-air celebration spaces. Find artists available for large-scale weddings and functions.',
    landmarks: ['Science City', 'Gujarat Science City', 'Science City Road', 'Sola Bridge'],
    services: [
      'Event Planners',
      'Nail Artists',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
  shela: {
    name: 'Shela',
    description:
      'Shela is an emerging area attracting fresh artistic talent. Find up-and-coming artists who bring new energy and creative ideas to weddings and celebrations.',
    landmarks: ['Shela Village', 'Shela Cross Roads', 'Bopal Shela Road', 'Shela Lake'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  nikol: {
    name: 'Nikol',
    description:
      "Nikol is home to trusted local artists with deep community connections. Find reliable professionals who have served Ahmedabad's families for years.",
    landmarks: ['Nikol Cross Roads', 'Naroda Road', 'Nikol Fire Station', 'Vatva GIDC'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  vastral: {
    name: 'Vastral',
    description:
      'Vastral offers quality artists at budget-friendly prices. Perfect for families looking for talented professionals without premium pricing.',
    landmarks: ['Vastral Road', 'Vastral Gam', 'Ramol Cross Roads', 'Vastral Lake'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  maninagar: {
    name: 'Maninagar',
    description:
      'Maninagar is a heritage area with traditional mehndi and makeup artists who bring generational skills to modern celebrations.',
    landmarks: ['Maninagar Cross Roads', 'Kankaria Lake', 'Maninagar Railway Station', 'Isanpur'],
    services: [
      'Bridal Mehndi Artists',
      'Makeup Artists',
      'Nail Artists',
      'Event Planners',
      'Mehndi Artists',
    ],
  },
  naroda: {
    name: 'Naroda',
    description:
      'Naroda offers complete event service providers who handle nail art, decor, makeup, and mehndi all in one package.',
    landmarks: ['Naroda GIDC', 'Naroda Patiya', 'Naroda Road', 'Isanpur Junction'],
    services: [
      'Nail Artists',
      'Event Planners',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
  chandkheda: {
    name: 'Chandkheda',
    description:
      'Chandkheda is famous for its festive celebrations. Find artists specialising in Navratri, Diwali, and other Gujarati festival services.',
    landmarks: ['Chandkheda Bus Stand', 'SG Highway', 'Chandkheda Gam', 'Motera Stadium'],
    services: [
      'Mehndi Artists',
      'Festival Makeup Artists',
      'Nail Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  motera: {
    name: 'Motera',
    description:
      "Motera is home to the world's largest cricket stadium. Find professional decor specialists and event planners for grand celebrations in the area.",
    landmarks: [
      'Narendra Modi Stadium',
      'Motera Cross Roads',
      'Sabarmati Riverfront',
      'Motera Village',
    ],
    services: [
      'Nail Artists',
      'Event Planners',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
  sola: {
    name: 'Sola',
    description:
      "Sola serves the SG Highway corridor with trusted artists who understand the needs of Ahmedabad's growing professional community.",
    landmarks: ['Sola Bridge', 'Sola Civil Hospital', 'SG Highway', 'Science City Road'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  ghodasar: {
    name: 'Ghodasar',
    description:
      'Ghodasar is a family-oriented area with artists who specialise in intimate weddings and home celebrations.',
    landmarks: ['Ghodasar Cross Roads', 'Ghodasar Gam', 'Vastral Road', 'Ramol'],
    services: [
      'Bridal Mehndi Artists',
      'Nail Artists',
      'Makeup Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  isanpur: {
    name: 'Isanpur',
    description:
      'Isanpur is a heritage area where artists preserve traditional Gujarati wedding styles while adding a contemporary edge.',
    landmarks: ['Isanpur Junction', 'Isanpur Road', 'Ghatlodia', 'Naroda'],
    services: [
      'Mehndi Artists',
      'Makeup Artists',
      'Nail Artists',
      'Event Planners',
      'Decor Designers',
    ],
  },
  memco: {
    name: 'Memco',
    description:
      'Memco is an industrial hub with professional event services for factory functions and industrial celebrations.',
    landmarks: ['Memco Cross Roads', 'Vatva GIDC', 'Nikol', 'Memco Gam'],
    services: [
      'Event Planners',
      'Nail Artists',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
  daskroi: {
    name: 'Daskroi',
    description:
      'Daskroi offers a peaceful suburban setting for destination-style weddings. Find artists who bring elegance to venue celebrations.',
    landmarks: ['Daskroi Village', 'Dholera Road', 'Daskroi Taluka', 'Ahmedabad Border'],
    services: [
      'Nail Artists',
      'Event Planners',
      'Makeup Artists',
      'Bridal Mehndi Artists',
      'Decor Designers',
    ],
  },
}

export const areaSlugs = Object.keys(areasData)
