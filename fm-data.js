// Football Manager 1990 - Game Data
// English Football League 1989-90 Season

const DIVISIONS = {
  1: [
    'Arsenal','Aston Villa','Charlton','Chelsea','Coventry','Crystal Palace',
    'Derby','Everton','Leeds','Liverpool','Luton','Man City','Man Utd',
    'Middlesbrough','Norwich','Nottm Forest','QPR','Sheffield Wed',
    'Southampton','Tottenham','Wimbledon'
  ],
  2: [
    'Blackburn','Bradford City','Brighton','Hull','Ipswich','Leicester',
    'Newcastle','Notts County','Oldham','Oxford','Plymouth','Port Vale',
    'Portsmouth','Sheffield Utd','Stoke','Sunderland','Swindon',
    'Watford','West Brom','Wolves'
  ],
  3: [
    'Bolton','Brentford','Bristol City','Bristol Rovers','Bury','Cardiff',
    'Chester','Chesterfield','Crewe','Exeter','Fulham','Gillingham',
    'Huddersfield','Leyton Orient','Mansfield','Northampton','Preston',
    'Reading','Rotherham','Shrewsbury'
  ],
  4: [
    'Aldershot','Cambridge','Carlisle','Colchester','Darlington','Doncaster',
    'Grimsby','Halifax','Hartlepool','Hereford','Lincoln','Maidstone',
    'Peterborough','Rochdale','Scarborough','Scunthorpe','Southend',
    'Stockport','Torquay','York'
  ]
};

const VALUE_SCALE = {
  GK: { 1: 400000, 2: 180000, 3: 80000, 4: 30000 },
  D:  { 1: 500000, 2: 220000, 3: 90000, 4: 35000 },
  M:  { 1: 600000, 2: 250000, 3: 100000, 4: 40000 },
  A:  { 1: 800000, 2: 350000, 3: 150000, 4: 60000 }
};
// Values are typical 1990 English football prices. Multiply by skill/20 for individual value.
// Top players: Ian Rush £3.2m, Paul Gascoigne £2m, Gary Lineker £1.5m

const WAGES_PER_WEEK = {
  1: { min: 1500, max: 5000 },
  2: { min: 600,  max: 2000 },
  3: { min: 200,  max: 800  },
  4: { min: 80,   max: 300  }
};

const STARTING_BALANCE = {
  1: 2000000,
  2: 800000,
  3: 300000,
  4: 100000
};
