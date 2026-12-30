export const DAYS = [
  {
    tab: 'Day 1, the pool', photo: '01', alt: 'Kitchen island with round woven mats, and the pool outside the glass doors',
    text: 'Stay in. The water, the kitchen and the sofa are all within a few steps of each other.',
    stops: [
      ['08:00', 'Coffee at the island', 'Slide the glass doors back and let the garden in while the kettle boils.'],
      ['09:30', 'First swim', 'Walk down the tiled steps and let the morning wait.'],
      ['13:00', 'A long lunch', 'Cook on the hob and eat at the four-seat island, facing the water.'],
      ['16:00', 'Sink into the lounge', 'Four steps down, an L-shaped sofa, and a clear view back to the pool.'],
      ['20:00', 'One more swim', 'The pool has lights set into its walls. Leave the doors open.'],
    ],
  },
  {
    tab: 'Day 2, Colombo', photo: '15', alt: 'Stone steps and a wall of hanging plants below the villa',
    text: 'Nugegoda sits just outside Colombo. Go in for the market and the sea, then come home to the water.',
    stops: [
      ['08:30', 'Breakfast at home', 'Eat early, before the city warms up.'],
      ['10:00', 'Pettah Market', 'Streets of fabric, spices, fruit and hardware, one trade to a lane.'],
      ['13:00', 'Rice and curry', 'Pick a busy place and order what the next table is having.'],
      ['17:30', 'Galle Face Green', 'Kites, snack carts and the sun going down over the Indian Ocean.'],
      ['20:30', 'Back in the pool', 'Up the stone steps, through the wooden door, straight in.'],
    ],
  },
  {
    tab: 'Day 3, wetlands', photo: '10', alt: 'Pool court with heliconias along the garden wall',
    text: 'Colombo is a wetland city. Two of its best green places are on this side of town.',
    stops: [
      ['07:00', 'Beddagana Wetland Park', 'Boardwalks and birdlife in Kotte. Go early, while it is cool.'],
      ['10:30', 'Late breakfast', 'Fruit from the market, coffee, wet hair, no plans.'],
      ['12:00', 'Midday swim', 'The court is walled on every side, so the pool is yours alone.'],
      ['17:00', 'Diyatha Uyana', 'A lakeside park in Battaramulla for an evening walk.'],
      ['19:30', 'Last supper in', 'Use up the market bag. The island seats four.'],
    ],
  },
];

// x and z are metres in the 3D model; `at` is the matching stop in the tour.
export const PINS = [
  { at: 'pool', x: 3.6, z: 2.15, name: 'Plunge pool', size: '4.1 × 1.8 m', text: 'Stone tiles, with steps at one end' },
  { at: 'lounge', x: 4.65, z: -2.8, name: 'Sunken lounge', size: '2.8 × 3.0 m', text: 'Four steps down, with an L-shaped sofa and a TV' },
  { at: 'kitchen', x: 2.0, z: -2.9, name: 'Kitchen and island', size: '6.0 × 4.3 m', text: 'Four seats, an induction hob, a microwave and a fridge' },
  { at: 'bed1', x: -4.75, z: -3.1, name: 'Bedroom one', size: '4.1 × 4.1 m', text: 'King bed, cane wardrobe and doors to the garden' },
  { at: 'bath1', x: -1.42, z: -4.15, name: 'Bath one', size: '2.2 × 2.1 m', text: 'Rain shower and a floating vanity' },
  { at: 'bed2', x: -4.5, z: 1.15, name: 'Bedroom two', size: '3.6 × 4.2 m', text: 'The mirror of the first, also with a king bed' },
  { at: 'bath2', x: -1.34, z: 1.3, name: 'Bath two', size: '2.4 × 1.9 m', text: 'The second bathroom, beside the pool court' },
  { at: 'garden', x: -8.4, z: -0.6, name: 'Garden', size: '', text: 'A strip of lawn and ferns behind both bedrooms' },
  { at: 'entry', x: 7.3, z: -0.7, name: 'Front door', size: '', text: 'The villa has its own entrance, up the stone steps' },
];

// Colombo long-term monthly averages, rounded: high °C, low °C, rain mm, rainy days.
const W = [[31, 22, 58, 5], [31, 23, 73, 5], [32, 24, 128, 9], [32, 25, 246, 14], [31, 26, 392, 16], [30, 25, 185, 16], [30, 25, 122, 12], [30, 25, 120, 11], [30, 25, 245, 15], [30, 24, 365, 17], [30, 23, 414, 15], [30, 23, 175, 10]];
const NOTES = [
  'The driest month of the year, with cooler nights. An easy time to come.',
  'Dry and bright. Good for full days out and long afternoons in the water.',
  'The heat builds. Plan around the pool in the middle of the day.',
  'Sinhala and Tamil New Year falls mid-month, so some shops close for a few days.',
  'The south-west monsoon arrives. Expect heavy rain, and a green garden.',
  'Rain on about half the days, often with clear hours in between.',
  'The rain eases and the nights stay warm. A good middle ground.',
  'One of the calmer months of the monsoon season.',
  'Showers pick up again. Keep the day loose and the doors half open.',
  'Afternoon storms are common. Swim in the morning.',
  'The wettest month on average. Come for the quiet and the sound of it.',
  'The rain falls away through the month, just in time for the holidays.',
];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  .map((name, i) => ({ name, hi: W[i][0], lo: W[i][1], mm: W[i][2], days: W[i][3], best: W[i][2] < 125, text: NOTES[i] }));
