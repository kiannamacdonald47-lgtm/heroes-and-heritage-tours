// Tours no longer sold on the site. Guests who booked one before it was
// withdrawn still get confirmation and reminder emails, which look up the
// meeting point here. Nothing in this file appears on the site or can be
// booked. Remove an entry once its last booking has taken place.
module.exports = [
  {
    "slug": "somme-front",
    "name": "Canada’s Hundred Days: Arras & Cambrai Battlefield Tour",
    "duration": "8–9 hours",
    "departureCity": "Arras",
    "meetingPoint": "Pick up is in front of the Arras train station at 9:00 A.M.",
    "inclusions": [
      "Expert Canadian First World War battlefield guide",
      "Comfortable, air-conditioned 8/9-seat minibus",
      "Admission to Carrière Wellington and the Cambrai Tank 1917 Museum",
      "Pick-up and drop-off in Arras"
    ],
    "parisAvailable": true
  },
  {
    "slug": "ultimate-3-day",
    "name": "3-Day Canadian Battlefield Tour: Somme, Vimy, Passchendaele & Cambrai",
    "duration": "3 days",
    "departureCity": "Arras",
    "meetingPoint": "Meet at the Arras train station. We will confirm your departure time by email before your tour.",
    "inclusions": [
      "Expert Canadian First World War battlefield guide",
      "Three full days of small-group battlefield touring",
      "Comfortable, air-conditioned 8/9 seat minibus",
      "All battlefield and museum entry fees",
      "Pick-up / drop-off at Arras Train Station"
    ]
  },
  {
    "slug": "juno-beach-paris",
    "name": "Juno Beach from Paris",
    "duration": "12–13 hours",
    "departureCity": "Paris",
    "meetingPoint": "Pick-up is at your hotel. We will confirm your pick-up time by email before your tour.",
    "inclusions": [
      "Expert English-speaking Second World War battlefield guide",
      "Comfortable, air-conditioned eight- or nine-seat minibus",
      "Return transportation from central Paris",
      "Admission to the Juno Beach Centre",
      "Guided access to the German bunkers at Juno Beach"
    ]
  },
  {
    "slug": "normandy-2-day",
    "name": "The Normandy Experience: 2-Day Tour",
    "duration": "2 days",
    "departureCity": "Bayeux",
    "meetingPoint": "Pick-up is at your hotel. We will confirm your pick-up time by email before your tour.",
    "inclusions": [
      "Expert English-speaking Second World War battlefield guide",
      "Comfortable, air-conditioned eight- or nine-seat minibus",
      "Pick-up and drop-off at your Bayeux accommodation",
      "Bayeux Train Station drop-off following the second day, upon request",
      "All scheduled entry fees",
      "Historical maps, photographs and battlefield interpretation"
    ]
  },
  {
    "slug": "normandy-3-day",
    "name": "The Complete Normandy Experience: 3-Day Tour",
    "duration": "3 days",
    "departureCity": "Bayeux",
    "meetingPoint": "Pick-up is at your hotel. We will confirm your pick-up time by email before your tour.",
    "inclusions": [
      "Expert English-speaking guide",
      "Comfortable, air-conditioned eight- or nine-seat minibus",
      "Pick-up and drop-off at your Bayeux accommodation",
      "Bayeux Train Station drop-off following the third day, upon request",
      "Admission to Mont-Saint-Michel Abbey",
      "All scheduled entry fees",
      "Historical maps, photographs and battlefield interpretation"
    ]
  },
  {
    "slug": "normandy-explorer-5day",
    "name": "The Normandy Explorer: 5-Day Tour",
    "duration": "5 days / 4 nights",
    "departureCity": "Caen",
    "meetingPoint": "Pick-up is at your hotel. We will confirm your pick-up time by email before your tour.",
    "inclusions": [
      "Expert English-speaking guide",
      "Comfortable, air-conditioned touring vehicle",
      "Four nights of four-star accommodation in Caen",
      "Four buffet breakfasts, three lunches and one dinner",
      "Guided visit to Mont-Saint-Michel Abbey",
      "Regional tastings along the Normandy Cider Route",
      "All scheduled admission fees"
    ]
  }
];
