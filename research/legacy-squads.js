// Research only: the squads from before the 1990/91 research import (FM12Q). Not loaded by the game.
// Load after fm-data.js, fm-squads.js and fm-era.js. Used by tools/build-squads.cjs, tools/roster-audit.cjs,
// research/preview-roster-integration.cjs and the archive tests in tests/baseline.test.cjs.
// Sources and exclusions: docs/research/FM12B1-ROSTERS.md and the later FM12 research logs.

// Squad archive recovered from the original game data (formerly in fm-data.js).
const SQUAD_TEMPLATES = {

// ============================================================
// DIVISION 1 - TOP CLUBS
// ============================================================

'Arsenal': [
  { name: 'David Seaman',     role: 'GK', skill: 19, energy: 18, value: 760000, selected: false, injured: false },
  { name: 'John Lukic',       role: 'GK', skill: 17, energy: 17, value: 680000, selected: false, injured: false },
  { name: 'Alan Miller',      role: 'GK', skill: 14, energy: 18, value: 560000, selected: false, injured: false },
  { name: 'Tony Adams',       role: 'D',  skill: 19, energy: 18, value: 950000, selected: false, injured: false },
  { name: 'Steve Bould',      role: 'D',  skill: 17, energy: 17, value: 850000, selected: false, injured: false },
  { name: 'Lee Dixon',        role: 'D',  skill: 17, energy: 18, value: 850000, selected: false, injured: false },
  { name: 'Nigel Winterburn', role: 'D',  skill: 17, energy: 18, value: 850000, selected: false, injured: false },
  { name: 'David O\'Leary',   role: 'D',  skill: 16, energy: 16, value: 800000, selected: false, injured: false },
  { name: 'David Rocastle',   role: 'M',  skill: 18, energy: 18, value: 1080000, selected: false, injured: false },
  { name: 'Paul Davis',       role: 'M',  skill: 16, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Michael Thomas',   role: 'M',  skill: 17, energy: 18, value: 1020000, selected: false, injured: false },
  { name: 'Kevin Richardson', role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Ian Wright',       role: 'A',  skill: 19, energy: 18, value: 1520000, selected: false, injured: false },
  { name: 'Alan Smith',       role: 'A',  skill: 17, energy: 17, value: 1360000, selected: false, injured: false },
  { name: 'Paul Merson',      role: 'A',  skill: 16, energy: 18, value: 1280000, selected: false, injured: false },
  { name: 'Perry Groves',     role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false },
  { name: 'Anders Limpar',    role: 'A',  skill: 16, energy: 17, value: 1280000, selected: false, injured: false },
  { name: 'Martin Hayes',     role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Gus Caesar',       role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Brian Marwood',    role: 'M',  skill: 15, energy: 16, value: 900000, selected: false, injured: false }
],

'Liverpool': [
  { name: 'Bruce Grobbelaar', role: 'GK', skill: 18, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Mike Hooper',      role: 'GK', skill: 15, energy: 18, value: 600000, selected: false, injured: false },
  { name: 'David James',      role: 'GK', skill: 14, energy: 19, value: 560000, selected: false, injured: false },
  { name: 'Steve Nicol',      role: 'D',  skill: 17, energy: 18, value: 850000, selected: false, injured: false },
  { name: 'Alan Hansen',      role: 'D',  skill: 18, energy: 16, value: 900000, selected: false, injured: false },
  { name: 'Gary Ablett',      role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Glenn Hysen',      role: 'D',  skill: 16, energy: 17, value: 800000, selected: false, injured: false },
  { name: 'Barry Venison',    role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Steve McMahon',    role: 'M',  skill: 18, energy: 18, value: 1080000, selected: false, injured: false },
  { name: 'Ronnie Whelan',    role: 'M',  skill: 17, energy: 17, value: 1020000, selected: false, injured: false },
  { name: 'John Barnes',      role: 'M',  skill: 20, energy: 18, value: 1200000, selected: false, injured: false },
  { name: 'Ray Houghton',     role: 'M',  skill: 17, energy: 18, value: 1020000, selected: false, injured: false },
  { name: 'Ian Rush',         role: 'A',  skill: 20, energy: 17, value: 3200000, selected: false, injured: false },
  { name: 'John Aldridge',    role: 'A',  skill: 17, energy: 17, value: 1360000, selected: false, injured: false },
  { name: 'Peter Beardsley',  role: 'A',  skill: 19, energy: 18, value: 1520000, selected: false, injured: false },
  { name: 'Robbie Fowler',    role: 'A',  skill: 15, energy: 19, value: 1200000, selected: false, injured: false },
  { name: 'Jan Molby',        role: 'M',  skill: 17, energy: 16, value: 1020000, selected: false, injured: false },
  { name: 'Gary Gillespie',   role: 'D',  skill: 15, energy: 16, value: 750000, selected: false, injured: false },
  { name: 'Nicky Tanner',     role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Jimmy Carter',     role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false }
],

'Man Utd': [
  { name: 'Jim Leighton',     role: 'GK', skill: 17, energy: 17, value: 680000, selected: false, injured: false },
  { name: 'Les Sealey',       role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Gary Walsh',       role: 'GK', skill: 14, energy: 18, value: 560000, selected: false, injured: false },
  { name: 'Steve Bruce',      role: 'D',  skill: 18, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Gary Pallister',   role: 'D',  skill: 18, energy: 18, value: 900000, selected: false, injured: false },
  { name: 'Paul Parker',      role: 'D',  skill: 16, energy: 18, value: 800000, selected: false, injured: false },
  { name: 'Denis Irwin',      role: 'D',  skill: 17, energy: 18, value: 850000, selected: false, injured: false },
  { name: 'Lee Martin',       role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Bryan Robson',     role: 'M',  skill: 19, energy: 16, value: 1140000, selected: false, injured: false },
  { name: 'Neil Webb',        role: 'M',  skill: 16, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Paul Ince',        role: 'M',  skill: 17, energy: 18, value: 1020000, selected: false, injured: false },
  { name: 'Lee Sharpe',       role: 'M',  skill: 15, energy: 19, value: 900000, selected: false, injured: false },
  { name: 'Mark Hughes',      role: 'A',  skill: 18, energy: 17, value: 1440000, selected: false, injured: false },
  { name: 'Brian McClair',    role: 'A',  skill: 17, energy: 17, value: 1360000, selected: false, injured: false },
  { name: 'Danny Wallace',    role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Andy Cole',        role: 'A',  skill: 14, energy: 19, value: 1120000, selected: false, injured: false },
  { name: 'Clayton Blackmore',role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Mike Phelan',      role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Viv Anderson',     role: 'D',  skill: 14, energy: 16, value: 700000, selected: false, injured: false },
  { name: 'Russell Beardsmore', role: 'A', skill: 13, energy: 18, value: 1040000, selected: false, injured: false }
],

'Tottenham': [
  { name: 'Erik Thorstvedt',  role: 'GK', skill: 17, energy: 17, value: 680000, selected: false, injured: false },
  { name: 'Bobby Mimms',      role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Ian Walker',       role: 'GK', skill: 13, energy: 19, value: 520000, selected: false, injured: false },
  { name: 'Gary Mabbutt',     role: 'D',  skill: 17, energy: 17, value: 850000, selected: false, injured: false },
  { name: 'Terry Fenwick',    role: 'D',  skill: 15, energy: 16, value: 750000, selected: false, injured: false },
  { name: 'Pat Van Den Hauwe',role: 'D',  skill: 15, energy: 16, value: 750000, selected: false, injured: false },
  { name: 'Steve Sedgley',    role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Justin Edinburgh', role: 'D',  skill: 13, energy: 18, value: 650000, selected: false, injured: false },
  { name: 'Paul Gascoigne',   role: 'M',  skill: 20, energy: 18, value: 2000000, selected: false, injured: false },
  { name: 'Paul Stewart',     role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Nayim',            role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'David Howells',    role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Gary Lineker',     role: 'A',  skill: 20, energy: 17, value: 1500000, selected: false, injured: false },
  { name: 'Paul Walsh',       role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Vinnie Samways',   role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false },
  { name: 'Chris Waddle',     role: 'A',  skill: 18, energy: 17, value: 1440000, selected: false, injured: false },
  { name: 'Mitchell Thomas',  role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Phil Gray',        role: 'A',  skill: 13, energy: 18, value: 1040000, selected: false, injured: false },
  { name: 'John Moncur',      role: 'M',  skill: 13, energy: 18, value: 780000, selected: false, injured: false },
  { name: 'Guy Butters',      role: 'D',  skill: 12, energy: 18, value: 600000, selected: false, injured: false }
],

'Everton': [
  { name: 'Neville Southall', role: 'GK', skill: 20, energy: 17, value: 800000, selected: false, injured: false },
  { name: 'Jason Kearton',    role: 'GK', skill: 13, energy: 18, value: 520000, selected: false, injured: false },
  { name: 'Andy Dibble',      role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Dave Watson',      role: 'D',  skill: 17, energy: 17, value: 850000, selected: false, injured: false },
  { name: 'Kevin Ratcliffe',  role: 'D',  skill: 16, energy: 16, value: 800000, selected: false, injured: false },
  { name: 'Pat Van Den Hauwe',role: 'D',  skill: 15, energy: 16, value: 750000, selected: false, injured: false },
  { name: 'Neil McDonald',    role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Andy Hinchcliffe', role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Peter Reid',       role: 'M',  skill: 17, energy: 16, value: 1020000, selected: false, injured: false },
  { name: 'Kevin Sheedy',     role: 'M',  skill: 16, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Trevor Steven',    role: 'M',  skill: 17, energy: 17, value: 1020000, selected: false, injured: false },
  { name: 'Graham Stuart',    role: 'M',  skill: 14, energy: 18, value: 840000, selected: false, injured: false },
  { name: 'Tony Cottee',      role: 'A',  skill: 17, energy: 17, value: 1360000, selected: false, injured: false },
  { name: 'Graeme Sharp',     role: 'A',  skill: 16, energy: 16, value: 1280000, selected: false, injured: false },
  { name: 'Stuart McCall',    role: 'A',  skill: 15, energy: 18, value: 1200000, selected: false, injured: false },
  { name: 'Mike Milligan',    role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Ian Snodin',       role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Martin Keown',     role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Robert Warzycha',  role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'John Ebbrell',     role: 'M',  skill: 13, energy: 18, value: 780000, selected: false, injured: false }
],

// ============================================================
// DIVISION 1 - OTHER CLUBS
// ============================================================

'Aston Villa': [
  { name: 'Nigel Spink',      role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mark Bosnich',     role: 'GK', skill: 14, energy: 19, value: 560000, selected: false, injured: false },
  { name: 'Les Sealey',       role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Paul McGrath',     role: 'D',  skill: 16, energy: 16, value: 800000, selected: false, injured: false },
  { name: 'Kent Nielsen',     role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Steve Staunton',   role: 'D',  skill: 15, energy: 18, value: 750000, selected: false, injured: false },
  { name: 'Chris Price',      role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Derek Mountfield', role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'David Platt',      role: 'M',  skill: 16, energy: 18, value: 960000, selected: false, injured: false },
  { name: 'Gordon Cowans',    role: 'M',  skill: 15, energy: 16, value: 900000, selected: false, injured: false },
  { name: 'Ian Ormondroyd',   role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Mark Blake',       role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Ian Olney',        role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false },
  { name: 'Tony Daley',       role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false },
  { name: 'Warren Aspinall',  role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Garry Thompson',   role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Stuart Gray',      role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Martin Carruthers',role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Dariusz Kubicki',  role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Kevin Gage',       role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false }
],

'Charlton': [
  { name: 'Bob Bolder',       role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Nicky Johns',      role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'Mike Salmon',      role: 'GK', skill: 11, energy: 17, value: 440000, selected: false, injured: false },
  { name: 'Peter Garland',    role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'John Humphrey',    role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Steve Thompson',   role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mark Reid',        role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Tommy Caton',      role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Robert Lee',       role: 'M',  skill: 14, energy: 18, value: 840000, selected: false, injured: false },
  { name: 'Paul Williams',    role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Alan Curbishley',  role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'Steve Gritt',      role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'Carl Leaburn',     role: 'A',  skill: 13, energy: 18, value: 1040000, selected: false, injured: false },
  { name: 'Paul Mortimer',    role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Kim Grant',        role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Mark Stuart',      role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'David Campbell',   role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Simon Webster',    role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Garth Crooks',     role: 'A',  skill: 11, energy: 15, value: 880000, selected: false, injured: false },
  { name: 'Andy Peake',       role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false }
],

'Chelsea': [
  { name: 'Dave Beasant',     role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Kevin Hitchcock',  role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Roger Freestone',  role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Steve Clarke',     role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Ken Monkou',       role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Jason Cundy',      role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Tony Dorigo',      role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Gareth Hall',      role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'John Bumstead',    role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'Vinnie Jones',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Peter Nicholas',   role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'Mickey Hazard',    role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'Kerry Dixon',      role: 'A',  skill: 15, energy: 16, value: 1200000, selected: false, injured: false },
  { name: 'Gordon Durie',     role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Kevin Wilson',     role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Clive Wilson',     role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Graham Roberts',   role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Patrick Bamford',  role: 'A',  skill: 11, energy: 17, value: 880000, selected: false, injured: false },
  { name: 'David Lee',        role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Alan Dickens',     role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false }
],

'Coventry': [
  { name: 'Steve Ogrizovic',  role: 'GK', skill: 14, energy: 16, value: 560000, selected: false, injured: false },
  { name: 'Jonathan Gould',   role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Perry Suckling',   role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'Brian Borrows',    role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Lloyd McGrath',    role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Greg Downs',       role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'David Speedie',    role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Trevor Peake',     role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Steve Livingstone',role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'David Phillips',   role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Kevin Gallacher',  role: 'M',  skill: 14, energy: 18, value: 840000, selected: false, injured: false },
  { name: 'Robert Rosario',   role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Cyrille Regis',    role: 'A',  skill: 14, energy: 15, value: 1120000, selected: false, injured: false },
  { name: 'Steve Livingstone',role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Mickey Gynn',      role: 'A',  skill: 12, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Keith Houchen',    role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Ian Butterworth',  role: 'D',  skill: 11, energy: 16, value: 550000, selected: false, injured: false },
  { name: 'Phil Babb',        role: 'D',  skill: 11, energy: 18, value: 550000, selected: false, injured: false },
  { name: 'Jason Dozzell',    role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'John Williams',    role: 'A',  skill: 11, energy: 17, value: 880000, selected: false, injured: false }
],

'Crystal Palace': [
  { name: 'Nigel Martyn',     role: 'GK', skill: 15, energy: 18, value: 600000, selected: false, injured: false },
  { name: 'Perry Suckling',   role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'David Farre',      role: 'GK', skill: 11, energy: 17, value: 440000, selected: false, injured: false },
  { name: 'John Pemberton',   role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Richard Shaw',     role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Andy Thorn',       role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Eric Young',       role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'John Salako',      role: 'D',  skill: 14, energy: 18, value: 700000, selected: false, injured: false },
  { name: 'Geoff Thomas',     role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Phil Barber',      role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Mark Bright',      role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'David Madden',     role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false },
  { name: 'Ian Wright',       role: 'A',  skill: 16, energy: 18, value: 1280000, selected: false, injured: false },
  { name: 'Mark Bright',      role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Eddie McGoldrick',  role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Mark Dennis',      role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Alan Pardew',      role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'David Burke',      role: 'D',  skill: 11, energy: 16, value: 550000, selected: false, injured: false },
  { name: 'Gareth Southgate', role: 'D',  skill: 12, energy: 18, value: 600000, selected: false, injured: false },
  { name: 'Simon Rodger',     role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false }
],

'Derby': [
  { name: 'Peter Shilton',    role: 'GK', skill: 15, energy: 15, value: 600000, selected: false, injured: false },
  { name: 'Martin Taylor',    role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Russell Hoult',    role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Mark Wright',      role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Rob Hindmarch',    role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Mel Sage',         role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Michael Forsyth',  role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Phil Gee',         role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Ted McMinn',       role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Mark Pembridge',   role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Geraint Williams', role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'John Gregory',     role: 'M',  skill: 12, energy: 15, value: 720000, selected: false, injured: false },
  { name: 'Dean Saunders',    role: 'A',  skill: 15, energy: 18, value: 1200000, selected: false, injured: false },
  { name: 'Paul Goddard',     role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Ian Callaghan',    role: 'A',  skill: 12, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Mick Harford',     role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Gary Micklewhite', role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'Steve Cross',      role: 'D',  skill: 11, energy: 16, value: 550000, selected: false, injured: false },
  { name: 'Paul Simpson',     role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Martin Kuhl',      role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false }
],

'Leeds': [
  { name: 'Mervyn Day',       role: 'GK', skill: 14, energy: 16, value: 560000, selected: false, injured: false },
  { name: 'John Lukic',       role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mark Beeney',      role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Chris Fairclough', role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Mel Sterland',     role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Jim Beglin',       role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'David Wetherall',  role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Imre Varadi',      role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Gordon Strachan',  role: 'M',  skill: 15, energy: 16, value: 900000, selected: false, injured: false },
  { name: 'David Batty',      role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Gary McAllister',  role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Vinnie Jones',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Lee Chapman',      role: 'A',  skill: 15, energy: 16, value: 1200000, selected: false, injured: false },
  { name: 'Ian Baird',        role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Carl Shutt',       role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Bobby Davison',    role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Mickey Thomas',    role: 'M',  skill: 12, energy: 15, value: 720000, selected: false, injured: false },
  { name: 'John Sheridan',    role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Dylan Kerr',       role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Simon Grayson',    role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false }
],

'Luton': [
  { name: 'Alec Chamberlain', role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Les Sealey',       role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Ian Feuer',        role: 'GK', skill: 11, energy: 18, value: 440000, selected: false, injured: false },
  { name: 'Tim Breacker',     role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mal Donaghy',      role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Steve Foster',     role: 'D',  skill: 13, energy: 15, value: 650000, selected: false, injured: false },
  { name: 'David Preece',     role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Ricky Hill',       role: 'M',  skill: 13, energy: 15, value: 780000, selected: false, injured: false },
  { name: 'David Preece',     role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'John Dreyer',      role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'Mark North',       role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Mick Harford',     role: 'A',  skill: 14, energy: 16, value: 1120000, selected: false, injured: false },
  { name: 'Lars Elstrup',     role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Brian Stein',      role: 'A',  skill: 13, energy: 15, value: 1040000, selected: false, injured: false },
  { name: 'Ian Allinson',     role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Kerry Dixon',      role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Mark Pembridge',   role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Julian James',     role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Tony Spearing',    role: 'D',  skill: 10, energy: 16, value: 500000, selected: false, injured: false }
],

'Man City': [
  { name: 'Andy Dibble',      role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Tony Coton',       role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Martyn Margetson', role: 'GK', skill: 11, energy: 18, value: 440000, selected: false, injured: false },
  { name: 'Ian Brightwell',   role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Steve Redmond',    role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Gary Megson',      role: 'D',  skill: 12, energy: 15, value: 600000, selected: false, injured: false },
  { name: 'Ian Scott',        role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Paul Lake',        role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'David White',      role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Ian Bishop',       role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Mark Ward',        role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Gary Megson',      role: 'M',  skill: 12, energy: 15, value: 720000, selected: false, injured: false },
  { name: 'Niall Quinn',      role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Wayne Clarke',     role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Clive Allen',      role: 'A',  skill: 14, energy: 15, value: 1120000, selected: false, injured: false },
  { name: 'David Oldfield',   role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Jason Beckford',   role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Neil McNab',       role: 'M',  skill: 12, energy: 15, value: 720000, selected: false, injured: false },
  { name: 'Andy Hinchcliffe', role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Colin Hendry',     role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false }
],

'Middlesbrough': [
  { name: 'Stephen Pears',    role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Ian Ironside',     role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'Gary Pallister',   role: 'GK', skill: 10, energy: 17, value: 400000, selected: false, injured: false },
  { name: 'Gary Pallister',   role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Tony Mowbray',     role: 'D',  skill: 14, energy: 16, value: 700000, selected: false, injured: false },
  { name: 'Colin Cooper',     role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Jimmy Phillips',   role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mark Proctor',     role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Bernie Slaven',    role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Stuart Ripley',    role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Paul Kerr',        role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Robbie Mustoe',    role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Mark Burke',       role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'John Hendrie',     role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Ian Baird',        role: 'A',  skill: 12, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Alan Comfort',     role: 'A',  skill: 12, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Gary Hamilton',    role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false },
  { name: 'Peter Davenport',  role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Simon Coleman',    role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Owen McGee',       role: 'M',  skill: 10, energy: 17, value: 600000, selected: false, injured: false }
],

'Norwich': [
  { name: 'Bryan Gunn',       role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Mark Walton',      role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'David Stringer',   role: 'GK', skill: 10, energy: 16, value: 400000, selected: false, injured: false },
  { name: 'Ian Culverhouse',  role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Mark Bowen',       role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Ian Crook',        role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'John Polston',     role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Tim Sherwood',     role: 'D',  skill: 13, energy: 18, value: 650000, selected: false, injured: false },
  { name: 'Ian Crook',        role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Ruel Fox',         role: 'M',  skill: 14, energy: 18, value: 840000, selected: false, injured: false },
  { name: 'David Phillips',   role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Robert Fleck',     role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Mark Robins',      role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Robert Rosario',   role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Efan Ekoku',       role: 'A',  skill: 13, energy: 18, value: 1040000, selected: false, injured: false },
  { name: 'Dale Gordon',      role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Mark Farrington',  role: 'A',  skill: 11, energy: 17, value: 880000, selected: false, injured: false },
  { name: 'Andy Townsend',    role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'Shaun Elliott',    role: 'D',  skill: 10, energy: 15, value: 500000, selected: false, injured: false },
  { name: 'Mark Barham',      role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false }
],

'Nottm Forest': [
  { name: 'Steve Sutton',     role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Mark Crossley',    role: 'GK', skill: 14, energy: 18, value: 560000, selected: false, injured: false },
  { name: 'Andrew Marriott',  role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Des Walker',       role: 'D',  skill: 17, energy: 18, value: 850000, selected: false, injured: false },
  { name: 'Stuart Pearce',    role: 'D',  skill: 17, energy: 17, value: 850000, selected: false, injured: false },
  { name: 'Steve Chettle',    role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Brian Laws',       role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Gary Fleming',     role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Roy Keane',        role: 'M',  skill: 15, energy: 19, value: 900000, selected: false, injured: false },
  { name: 'Garry Parker',     role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Steve Hodge',      role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Ian Woan',         role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Nigel Clough',     role: 'A',  skill: 16, energy: 17, value: 1280000, selected: false, injured: false },
  { name: 'Lee Glover',       role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Teddy Sheringham', role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Franz Carr',       role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Tommy Gaynor',     role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Brett Williams',   role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Mark Crossley',    role: 'D',  skill: 10, energy: 17, value: 500000, selected: false, injured: false },
  { name: 'Phil Starbuck',    role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false }
],

'QPR': [
  { name: 'David Seaman',     role: 'GK', skill: 15, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Jan Stejskal',     role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Tony Roberts',     role: 'GK', skill: 11, energy: 18, value: 440000, selected: false, injured: false },
  { name: 'Alan McDonald',    role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'David Bardsley',   role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Mark Dennis',      role: 'D',  skill: 12, energy: 15, value: 600000, selected: false, injured: false },
  { name: 'Ian Dawes',        role: 'D',  skill: 12, energy: 16, value: 600000, selected: false, injured: false },
  { name: 'Martin Allen',     role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Ray Wilkins',      role: 'M',  skill: 15, energy: 15, value: 900000, selected: false, injured: false },
  { name: 'Simon Barker',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Ian Holloway',     role: 'M',  skill: 12, energy: 17, value: 720000, selected: false, injured: false },
  { name: 'Warren Neill',     role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false },
  { name: 'Les Ferdinand',    role: 'A',  skill: 14, energy: 18, value: 1120000, selected: false, injured: false },
  { name: 'Roy Wegerle',      role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Mark Falco',       role: 'A',  skill: 13, energy: 15, value: 1040000, selected: false, injured: false },
  { name: 'Gary Bannister',   role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Andy Sinton',      role: 'M',  skill: 14, energy: 18, value: 840000, selected: false, injured: false },
  { name: 'Justin Channing',  role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Rufus Brevett',    role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Danny Maddix',     role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false }
],

'Sheffield Wed': [
  { name: 'Kevin Pressman',   role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Martin Hodge',     role: 'GK', skill: 13, energy: 16, value: 520000, selected: false, injured: false },
  { name: 'Chris Turner',     role: 'GK', skill: 12, energy: 16, value: 480000, selected: false, injured: false },
  { name: 'Nigel Pearson',    role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Phil King',        role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Roland Nilsson',   role: 'D',  skill: 15, energy: 17, value: 750000, selected: false, injured: false },
  { name: 'Viv Anderson',     role: 'D',  skill: 13, energy: 15, value: 650000, selected: false, injured: false },
  { name: 'Peter Shirtliff',  role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'John Sheridan',    role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Carlton Palmer',   role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Danny Wilson',     role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'David Hirst',      role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'David Hirst',      role: 'A',  skill: 15, energy: 17, value: 1200000, selected: false, injured: false },
  { name: 'Dalian Atkinson',  role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Mark Bright',      role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Paul Williams',    role: 'A',  skill: 13, energy: 17, value: 1040000, selected: false, injured: false },
  { name: 'Steve McCall',     role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'Ryan Jones',       role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Lawrie Madden',    role: 'D',  skill: 10, energy: 15, value: 500000, selected: false, injured: false },
  { name: 'Ian Knight',       role: 'M',  skill: 11, energy: 16, value: 660000, selected: false, injured: false }
],

'Southampton': [
  { name: 'Tim Flowers',      role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'John Burridge',    role: 'GK', skill: 12, energy: 15, value: 480000, selected: false, injured: false },
  { name: 'Ian Andrews',      role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'Jimmy Case',       role: 'D',  skill: 12, energy: 15, value: 600000, selected: false, injured: false },
  { name: 'Russell Osman',    role: 'D',  skill: 12, energy: 15, value: 600000, selected: false, injured: false },
  { name: 'Ken Monkou',       role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Jason Dodd',       role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Neil Ruddock',     role: 'D',  skill: 14, energy: 17, value: 700000, selected: false, injured: false },
  { name: 'Barry Horne',      role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Glenn Cockerill',  role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'Rod Wallace',      role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Ray Wallace',      role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Matthew Le Tissier',role: 'A', skill: 16, energy: 17, value: 1280000, selected: false, injured: false },
  { name: 'Alan Shearer',     role: 'A',  skill: 15, energy: 19, value: 1200000, selected: false, injured: false },
  { name: 'Paul Rideout',     role: 'A',  skill: 13, energy: 16, value: 1040000, selected: false, injured: false },
  { name: 'Kerry Dixon',      role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Ian Dowie',        role: 'A',  skill: 12, energy: 16, value: 960000, selected: false, injured: false },
  { name: 'Francis Benali',   role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Tommy Widdrington',role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Mickey Adams',     role: 'D',  skill: 11, energy: 15, value: 550000, selected: false, injured: false }
],

'Wimbledon': [
  { name: 'Hans Segers',      role: 'GK', skill: 14, energy: 17, value: 560000, selected: false, injured: false },
  { name: 'Perry Suckling',   role: 'GK', skill: 12, energy: 17, value: 480000, selected: false, injured: false },
  { name: 'Paul Heald',       role: 'GK', skill: 11, energy: 18, value: 440000, selected: false, injured: false },
  { name: 'John Scales',      role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Eric Young',       role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Terry Phelan',     role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Warren Barton',    role: 'D',  skill: 13, energy: 17, value: 650000, selected: false, injured: false },
  { name: 'Brian McAllister', role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Vinnie Jones',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Dennis Wise',      role: 'M',  skill: 15, energy: 17, value: 900000, selected: false, injured: false },
  { name: 'John Fashanu',     role: 'M',  skill: 14, energy: 17, value: 840000, selected: false, injured: false },
  { name: 'Andy Thorn',       role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'John Fashanu',     role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Efan Ekoku',       role: 'A',  skill: 13, energy: 18, value: 1040000, selected: false, injured: false },
  { name: 'Marcus Gayle',     role: 'A',  skill: 12, energy: 17, value: 960000, selected: false, injured: false },
  { name: 'Alan Cork',        role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Robbie Earle',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Neal Ardley',      role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Gary Elkins',      role: 'D',  skill: 11, energy: 17, value: 550000, selected: false, injured: false },
  { name: 'Steve Cotterill',  role: 'A',  skill: 11, energy: 16, value: 880000, selected: false, injured: false }
],

'Millwall': [
  { name: 'Brian Horne',      role: 'GK', skill: 13, energy: 17, value: 520000, selected: false, injured: false },
  { name: 'Keith Branagan',   role: 'GK', skill: 12, energy: 18, value: 480000, selected: false, injured: false },
  { name: 'Jimmy Carter',     role: 'GK', skill: 10, energy: 17, value: 400000, selected: false, injured: false },
  { name: 'Keith Stevens',    role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'Alan McLeary',     role: 'D',  skill: 13, energy: 16, value: 650000, selected: false, injured: false },
  { name: 'John Fashanu',     role: 'D',  skill: 11, energy: 16, value: 550000, selected: false, injured: false },
  { name: 'Bob Pender',       role: 'D',  skill: 11, energy: 15, value: 550000, selected: false, injured: false },
  { name: 'Phil Babb',        role: 'D',  skill: 12, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Jimmy Carter',     role: 'M',  skill: 13, energy: 17, value: 780000, selected: false, injured: false },
  { name: 'Ian Dawes',        role: 'M',  skill: 12, energy: 16, value: 720000, selected: false, injured: false },
  { name: 'Terry Hurlock',    role: 'M',  skill: 13, energy: 16, value: 780000, selected: false, injured: false },
  { name: 'David Kerslake',   role: 'M',  skill: 11, energy: 17, value: 660000, selected: false, injured: false },
  { name: 'Tony Cascarino',   role: 'A',  skill: 14, energy: 16, value: 1120000, selected: false, injured: false },
  { name: 'Teddy Sheringham', role: 'A',  skill: 14, energy: 17, value: 1120000, selected: false, injured: false },
  { name: 'Steve Sherwood',   role: 'A',  skill: 11, energy: 16, value: 880000, selected: false, injured: false },
  { name: 'Stacy Long',       role: 'A',  skill: 11, energy: 17, value: 880000, selected: false, injured: false },
  { name: 'Mark Rhys',        role: 'M',  skill: 10, energy: 17, value: 600000, selected: false, injured: false },
  { name: 'Paul Goddard',     role: 'A',  skill: 12, energy: 15, value: 960000, selected: false, injured: false },
  { name: 'Martin Donaghy',   role: 'D',  skill: 10, energy: 16, value: 500000, selected: false, injured: false },
  { name: 'Jason Sherwood',   role: 'D',  skill: 10, energy: 17, value: 500000, selected: false, injured: false }
],

// ============================================================
// DIVISION 2
// ============================================================

'Blackburn': [
  { name: 'Terry Gennoe',     role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Bobby Mimms',      role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'John Filan',       role: 'GK', skill: 10, energy: 18, value: 180000, selected: false, injured: false },
  { name: 'Mark Patterson',   role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'David Mail',       role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Ian Miller',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Mark Atkins',      role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Scott Sellars',    role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Simon Garner',     role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Mark Atkins',      role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'David Speedie',    role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Steve Livingstone',role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'Simon Garner',     role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Noel Brotherston', role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Howard Gayle',     role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'John Deehan',      role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Jason Wilcox',     role: 'A',  skill: 10, energy: 18, value: 350000, selected: false, injured: false },
  { name: 'Ian Pearce',       role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Phil Dobson',      role: 'M',  skill: 9,  energy: 17, value: 225000, selected: false, injured: false },
  { name: 'Gary Tallon',      role: 'M',  skill: 8,  energy: 17, value: 200000, selected: false, injured: false }
],

'Bradford City': [
  { name: 'Paul Tomlinson',   role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Mark Kendall',     role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Stuart McCall',    role: 'D',  skill: 12, energy: 17, value: 264000, selected: false, injured: false },
  { name: 'Greg Abbott',      role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Ian Ormondroyd',   role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'David Evans',      role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Mark Ellis',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'John Hendrie',     role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Robert Hopkins',   role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Mark Leonard',     role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Steve Griffiths',  role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'John Hendrie',     role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Ian Ormondroyd',   role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'David Jackson',    role: 'A',  skill: 9,  energy: 16, value: 315000, selected: false, injured: false },
  { name: 'Leigh Jenkinson',  role: 'A',  skill: 9,  energy: 17, value: 315000, selected: false, injured: false },
  { name: 'Robert Taylor',    role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false },
  { name: 'Andrew Walker',    role: 'M',  skill: 8,  energy: 17, value: 200000, selected: false, injured: false },
  { name: 'Martin Singleton', role: 'M',  skill: 8,  energy: 16, value: 200000, selected: false, injured: false }
],

'Brighton': [
  { name: 'John Keeley',      role: 'GK', skill: 11, energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Perry Digweed',    role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Mark Beeney',      role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Steve Gatting',    role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Des Lyttle',       role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Gary Chivers',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Martin Hinshelwood',role:'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Mark Gall',        role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'John Byrne',       role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Dean Wilkins',     role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Robert Codner',    role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Doug Rougvie',     role: 'M',  skill: 9,  energy: 15, value: 225000, selected: false, injured: false },
  { name: 'John Byrne',       role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Mike Small',       role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Garry Nelson',     role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Alan Curbishley',  role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Ian Chapman',      role: 'A',  skill: 9,  energy: 17, value: 315000, selected: false, injured: false },
  { name: 'Paul McCarthy',    role: 'D',  skill: 8,  energy: 17, value: 176000, selected: false, injured: false },
  { name: 'Stuart Myall',     role: 'M',  skill: 8,  energy: 16, value: 200000, selected: false, injured: false },
  { name: 'Kevin Blackwell',  role: 'M',  skill: 8,  energy: 15, value: 200000, selected: false, injured: false }
],

'Hull': [
  { name: 'Iain Hesford',     role: 'GK', skill: 11, energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Tony Norman',      role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Steve Wilson',     role: 'GK', skill: 9,  energy: 17, value: 162000, selected: false, injured: false },
  { name: 'Billy Whitehurst', role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Richard Jobson',   role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'Gary Swann',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Andrew Payton',    role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Mark Calvert',     role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false },
  { name: 'Garreth Roberts',  role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Ken De Mange',     role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Nicky Brown',      role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Ian McParland',    role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Billy Whitehurst', role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Mark Askew',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Ian McParland',    role: 'A',  skill: 9,  energy: 16, value: 315000, selected: false, injured: false },
  { name: 'David D\'Auria',   role: 'A',  skill: 9,  energy: 17, value: 315000, selected: false, injured: false },
  { name: 'Mark Calvert',     role: 'A',  skill: 8,  energy: 16, value: 280000, selected: false, injured: false },
  { name: 'Phil Farbrace',    role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Owen Thomas',      role: 'M',  skill: 8,  energy: 16, value: 200000, selected: false, injured: false },
  { name: 'David Brown',      role: 'M',  skill: 7,  energy: 16, value: 175000, selected: false, injured: false }
],

'Ipswich': [
  { name: 'Craig Forrest',    role: 'GK', skill: 12, energy: 17, value: 216000, selected: false, injured: false },
  { name: 'Phil Parkes',      role: 'GK', skill: 11, energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Clive Baker',      role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'Mick Stockwell',   role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'David Linighan',   role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'John Wark',        role: 'D',  skill: 11, energy: 15, value: 242000, selected: false, injured: false },
  { name: 'Frank Yallop',     role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Phil Whelan',      role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Jason Dozzell',    role: 'M',  skill: 12, energy: 17, value: 300000, selected: false, injured: false },
  { name: 'David Hill',       role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Mick Stockwell',   role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Colin Viljoen',    role: 'M',  skill: 10, energy: 15, value: 250000, selected: false, injured: false },
  { name: 'Chris Kiwomya',    role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Dalian Atkinson',  role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Ian Marshall',     role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'John Deehan',      role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'David Gregory',    role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Simon Milton',     role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Phil Whelan',      role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Gavin Johnson',    role: 'M',  skill: 9,  energy: 17, value: 225000, selected: false, injured: false }
],

'Leicester': [
  { name: 'Martin Hodge',     role: 'GK', skill: 12, energy: 16, value: 216000, selected: false, injured: false },
  { name: 'Carl Muggleton',   role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Russell Hoult',    role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Steve Walsh',      role: 'D',  skill: 12, energy: 16, value: 264000, selected: false, injured: false },
  { name: 'Ian Wilson',       role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'Gary McAllister',  role: 'D',  skill: 12, energy: 17, value: 264000, selected: false, injured: false },
  { name: 'Simon Morgan',     role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Jimmy Willis',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Gary McAllister',  role: 'M',  skill: 13, energy: 17, value: 325000, selected: false, injured: false },
  { name: 'David Oldfield',   role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Phil Turner',      role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'M',  skill: 9,  energy: 15, value: 225000, selected: false, injured: false },
  { name: 'Mike Newell',      role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Paul Ramsey',      role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Tommy Wright',     role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Mark Bright',      role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Ian Banks',        role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Jason Peake',      role: 'D',  skill: 8,  energy: 17, value: 176000, selected: false, injured: false },
  { name: 'Robert Thomson',   role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Kevin Russell',    role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false }
],

'Newcastle': [
  { name: 'John Burridge',    role: 'GK', skill: 12, energy: 16, value: 216000, selected: false, injured: false },
  { name: 'Tommy Wright',     role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Martin Thomas',    role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'Kevin Scott',      role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'John Anderson',    role: 'D',  skill: 11, energy: 15, value: 242000, selected: false, injured: false },
  { name: 'Mark Stimson',     role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Ray Ranson',       role: 'D',  skill: 10, energy: 15, value: 220000, selected: false, injured: false },
  { name: 'Brian Tinnion',    role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Roy Aitken',       role: 'M',  skill: 12, energy: 16, value: 300000, selected: false, injured: false },
  { name: 'David Robinson',   role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Mark McGhee',      role: 'M',  skill: 11, energy: 15, value: 275000, selected: false, injured: false },
  { name: 'Liam O\'Brien',    role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Mickey Quinn',     role: 'A',  skill: 13, energy: 16, value: 455000, selected: false, injured: false },
  { name: 'Mark McGhee',      role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'John Gallacher',   role: 'A',  skill: 10, energy: 17, value: 350000, selected: false, injured: false },
  { name: 'Paul Sweeney',     role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Kevin Brock',      role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Ian Bogie',        role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'Paul Ferris',      role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'John Carver',      role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Notts County': [
  { name: 'Steve Cherry',     role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Mark Crossley',    role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Phil Kite',        role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Craig Short',      role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Phil Turner',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Dean Thomas',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Mark Draper',      role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Charlie Palmer',   role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Mark Draper',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Tommy Johnson',    role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'Phil Turner',      role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Gary Lund',        role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Tommy Johnson',    role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Gary Lund',        role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'John Sheridan',    role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Mark Robins',      role: 'A',  skill: 10, energy: 17, value: 350000, selected: false, injured: false },
  { name: 'Paul Harding',     role: 'A',  skill: 9,  energy: 16, value: 315000, selected: false, injured: false },
  { name: 'Brian Kilcline',   role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Ian McParland',    role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'David Hunt',       role: 'M',  skill: 8,  energy: 15, value: 200000, selected: false, injured: false }
],

'Oldham': [
  { name: 'Andy Rhodes',      role: 'GK', skill: 12, energy: 17, value: 216000, selected: false, injured: false },
  { name: 'Jon Hallworth',    role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Gary Kelly',       role: 'GK', skill: 9,  energy: 17, value: 162000, selected: false, injured: false },
  { name: 'Denis Irwin',      role: 'D',  skill: 12, energy: 17, value: 264000, selected: false, injured: false },
  { name: 'Ian Marshall',     role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'Paul Warhurst',    role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Andy Barlow',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Earl Barrett',     role: 'D',  skill: 12, energy: 17, value: 264000, selected: false, injured: false },
  { name: 'Mike Milligan',    role: 'M',  skill: 12, energy: 17, value: 300000, selected: false, injured: false },
  { name: 'Nick Henry',       role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Roger Palmer',     role: 'M',  skill: 11, energy: 15, value: 275000, selected: false, injured: false },
  { name: 'Nicky Henry',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Ian Marshall',     role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Roger Palmer',     role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'Paul Moulden',     role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Andy Ritchie',     role: 'A',  skill: 12, energy: 15, value: 420000, selected: false, injured: false },
  { name: 'Mark Ward',        role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'David Currie',     role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Tommy Wright',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'John Ryan',        role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false }
],

'Oxford': [
  { name: 'Paul Kee',         role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Steve Hardwick',   role: 'GK', skill: 10, energy: 15, value: 180000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 9,  energy: 17, value: 162000, selected: false, injured: false },
  { name: 'David Langan',     role: 'D',  skill: 10, energy: 15, value: 220000, selected: false, injured: false },
  { name: 'Gary Smart',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Les Phillips',     role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Mark Stein',       role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Martin Foyle',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Mark Stein',       role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Ray Houghton',     role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'John Durnin',      role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Martin Foyle',     role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Martin Foyle',     role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Mark Stein',       role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Paul Maguire',     role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'David Penney',     role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'John Dreyer',      role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Jim Magilton',     role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Robert Ray',       role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false },
  { name: 'David Lewis',      role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Plymouth': [
  { name: 'Rhys Wilmot',      role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Ian Hesford',      role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Martin Hodge',     role: 'GK', skill: 9,  energy: 15, value: 162000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'John Matthews',    role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Mark Came',        role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'David Byrne',      role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Steve McCall',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Tommy Tynan',      role: 'M',  skill: 10, energy: 15, value: 250000, selected: false, injured: false },
  { name: 'John Clayton',     role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Kevin Nugent',     role: 'M',  skill: 9,  energy: 17, value: 225000, selected: false, injured: false },
  { name: 'Mark Stuart',      role: 'M',  skill: 8,  energy: 16, value: 200000, selected: false, injured: false },
  { name: 'Tommy Tynan',      role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'Kevin Nugent',     role: 'A',  skill: 10, energy: 17, value: 350000, selected: false, injured: false },
  { name: 'Mickey Evans',     role: 'A',  skill: 9,  energy: 17, value: 315000, selected: false, injured: false },
  { name: 'Clayton Blackmore',role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Warren Joyce',     role: 'A',  skill: 8,  energy: 15, value: 280000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Nicky Marker',     role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Jason Rowbotham',  role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Port Vale': [
  { name: 'Mark Grew',        role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'Paul Musselwhite', role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Phil Kite',        role: 'GK', skill: 8,  energy: 15, value: 144000, selected: false, injured: false },
  { name: 'Neil Aspin',       role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Martin Foyle',     role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Peter Sproson',    role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Ray Walker',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Paul Kerr',        role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Ian Taylor',       role: 'M',  skill: 9,  energy: 17, value: 225000, selected: false, injured: false },
  { name: 'Ray Walker',       role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'David Riley',      role: 'M',  skill: 8,  energy: 16, value: 200000, selected: false, injured: false },
  { name: 'Martin Foyle',     role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Bob Newton',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Andy Jones',       role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Robert Hopkins',   role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Robbie Earle',     role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Mark Bright',      role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Andrew Harbottle', role: 'D',  skill: 7,  energy: 16, value: 154000, selected: false, injured: false },
  { name: 'Simon Mills',      role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Portsmouth': [
  { name: 'Alan Knight',      role: 'GK', skill: 12, energy: 16, value: 216000, selected: false, injured: false },
  { name: 'Warren Neill',     role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'David Kelly',      role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Warren Neill',     role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Kevin Ball',       role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Martin Kuhl',      role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Barry Horne',      role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Mark Blake',       role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Barry Horne',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Martin Kuhl',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Mick Kennedy',     role: 'M',  skill: 10, energy: 15, value: 250000, selected: false, injured: false },
  { name: 'Guy Whittingham',  role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'Guy Whittingham',  role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Vince Hilaire',    role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'Mark Chamberlain', role: 'A',  skill: 11, energy: 15, value: 385000, selected: false, injured: false },
  { name: 'David Kelly',      role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Ian Baird',        role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'John Beresford',   role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Paul Hardyman',    role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Ray Daniel',       role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false }
],

'Sheffield Utd': [
  { name: 'Simon Tracey',     role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Phil Kite',        role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'Mark Fell',        role: 'GK', skill: 9,  energy: 17, value: 162000, selected: false, injured: false },
  { name: 'Brian Gayle',      role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'John Pemberton',   role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Mark Morris',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'David Barnes',     role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Paul Stancliffe',  role: 'D',  skill: 10, energy: 15, value: 220000, selected: false, injured: false },
  { name: 'Paul Wood',        role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Dane Whitehouse',  role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Mark Todd',        role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Ian Bryson',       role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Brian Deane',      role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Tony Agana',       role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Ian Rush',         role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Paul Bryson',      role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Bob Booker',       role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Martin Pike',      role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Robert Lucas',     role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false },
  { name: 'David Whitton',    role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false }
],

'Stoke': [
  { name: 'Peter Fox',        role: 'GK', skill: 11, energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Scott Barrett',    role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 9,  energy: 17, value: 162000, selected: false, injured: false },
  { name: 'Lee Dixon',        role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Ian Cranson',      role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'Steve Bould',      role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'John Sheridan',    role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Phil Sproson',     role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Tony Kelly',       role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Dave Bamber',      role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Mark Stein',       role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Phil Heath',       role: 'M',  skill: 9,  energy: 15, value: 225000, selected: false, injured: false },
  { name: 'Mark Stein',       role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'Dave Bamber',      role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Noel Blake',       role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Wayne Biggins',    role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Bob Taylor',       role: 'A',  skill: 10, energy: 17, value: 350000, selected: false, injured: false },
  { name: 'John Butler',      role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Steve Foley',      role: 'M',  skill: 8,  energy: 15, value: 200000, selected: false, injured: false },
  { name: 'Andrew Lomas',     role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Sunderland': [
  { name: 'Tony Norman',      role: 'GK', skill: 12, energy: 17, value: 216000, selected: false, injured: false },
  { name: 'Tim Carter',       role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Ian Hesford',      role: 'GK', skill: 10, energy: 16, value: 180000, selected: false, injured: false },
  { name: 'John MacPhail',    role: 'D',  skill: 10, energy: 15, value: 220000, selected: false, injured: false },
  { name: 'John Kay',         role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Gary Bennett',     role: 'D',  skill: 11, energy: 16, value: 242000, selected: false, injured: false },
  { name: 'Paul Bracewell',   role: 'D',  skill: 12, energy: 16, value: 264000, selected: false, injured: false },
  { name: 'Reuben Agboola',   role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Paul Bracewell',   role: 'M',  skill: 13, energy: 16, value: 325000, selected: false, injured: false },
  { name: 'Marco Gabbiadini', role: 'M',  skill: 12, energy: 17, value: 300000, selected: false, injured: false },
  { name: 'John Cornforth',   role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Martin Gray',      role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Marco Gabbiadini', role: 'A',  skill: 13, energy: 17, value: 455000, selected: false, injured: false },
  { name: 'Eric Gates',       role: 'A',  skill: 11, energy: 14, value: 385000, selected: false, injured: false },
  { name: 'David Corner',     role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Warren Hawke',     role: 'A',  skill: 10, energy: 17, value: 350000, selected: false, injured: false },
  { name: 'Peter Davenport',  role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Martin Smith',     role: 'M',  skill: 9,  energy: 17, value: 225000, selected: false, injured: false },
  { name: 'David Corner',     role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Owen Johnson',     role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

'Swindon': [
  { name: 'Fraser Digby',     role: 'GK', skill: 12, energy: 17, value: 216000, selected: false, injured: false },
  { name: 'Nicky Hammond',    role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Ross MacLaren',    role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Colin Calderwood', role: 'D',  skill: 12, energy: 17, value: 264000, selected: false, injured: false },
  { name: 'Linden Jones',     role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Phil King',        role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Ross MacLaren',    role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Nicky Summerbee',  role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'David Kerslake',   role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Shaun Taylor',     role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'John Moncur',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Martin Ling',      role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Steve White',      role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Jimmy Quinn',      role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Nestor Lorenzo',   role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Mark Bowen',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Paul Bodin',       role: 'A',  skill: 11, energy: 17, value: 385000, selected: false, injured: false },
  { name: 'Adrian Viveash',   role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Ian Culverhouse',  role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'John Trollope',    role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false }
],

'Watford': [
  { name: 'David James',      role: 'GK', skill: 11, energy: 18, value: 198000, selected: false, injured: false },
  { name: 'Steve Sherwood',   role: 'GK', skill: 10, energy: 15, value: 180000, selected: false, injured: false },
  { name: 'Perry Suckling',   role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'David Holdsworth', role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Gary Porter',      role: 'D',  skill: 10, energy: 17, value: 220000, selected: false, injured: false },
  { name: 'Jason Soloman',    role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Wilf Rostron',     role: 'D',  skill: 10, energy: 15, value: 220000, selected: false, injured: false },
  { name: 'Steve Terry',      role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Gary Porter',      role: 'M',  skill: 11, energy: 17, value: 275000, selected: false, injured: false },
  { name: 'Ray Wilkins',      role: 'M',  skill: 11, energy: 15, value: 275000, selected: false, injured: false },
  { name: 'Robert McClellan', role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'John McClelland',  role: 'M',  skill: 9,  energy: 15, value: 225000, selected: false, injured: false },
  { name: 'Luther Blissett',  role: 'A',  skill: 11, energy: 14, value: 385000, selected: false, injured: false },
  { name: 'Paul Wilkinson',   role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'David Fairclough', role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Mark Falco',       role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Steve Bull',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Melvyn Sage',      role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Ian Richardson',   role: 'M',  skill: 9,  energy: 16, value: 225000, selected: false, injured: false },
  { name: 'Robert Thomson',   role: 'M',  skill: 8,  energy: 15, value: 200000, selected: false, injured: false }
],

'West Brom': [
  { name: 'Stuart Naylor',    role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Tony Lange',       role: 'GK', skill: 10, energy: 17, value: 180000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 9,  energy: 16, value: 162000, selected: false, injured: false },
  { name: 'Steve Lynex',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Stacy Coldicott',  role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Brian Talbot',     role: 'D',  skill: 10, energy: 14, value: 220000, selected: false, injured: false },
  { name: 'Gary Robson',      role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Mark Speight',     role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Brian Talbot',     role: 'M',  skill: 11, energy: 14, value: 275000, selected: false, injured: false },
  { name: 'Gary Robson',      role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Ian Hamilton',     role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Robert Hopkins',   role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Don Goodman',      role: 'A',  skill: 12, energy: 17, value: 420000, selected: false, injured: false },
  { name: 'David Speedie',    role: 'A',  skill: 11, energy: 16, value: 385000, selected: false, injured: false },
  { name: 'Colin West',       role: 'A',  skill: 10, energy: 15, value: 350000, selected: false, injured: false },
  { name: 'Robert Dennison',  role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'John Thomas',      role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Arthur Albiston',  role: 'D',  skill: 10, energy: 14, value: 220000, selected: false, injured: false },
  { name: 'Paul Raven',       role: 'D',  skill: 9,  energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Shane Nicholson',  role: 'M',  skill: 8,  energy: 17, value: 200000, selected: false, injured: false }
],

'Wolves': [
  { name: 'Mark Kendall',     role: 'GK', skill: 11, energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Paul Jones',       role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Mike Stowell',     role: 'GK', skill: 11, energy: 17, value: 198000, selected: false, injured: false },
  { name: 'Mark Venus',       role: 'D',  skill: 11, energy: 17, value: 242000, selected: false, injured: false },
  { name: 'Floyd Streete',    role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Shane Westley',    role: 'D',  skill: 10, energy: 16, value: 220000, selected: false, injured: false },
  { name: 'Gary Bellamy',     role: 'D',  skill: 9,  energy: 15, value: 198000, selected: false, injured: false },
  { name: 'Mark Robertson',   role: 'D',  skill: 9,  energy: 16, value: 198000, selected: false, injured: false },
  { name: 'Robbie Dennison',  role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Andy Mutch',       role: 'M',  skill: 11, energy: 16, value: 275000, selected: false, injured: false },
  { name: 'Phil Robinson',    role: 'M',  skill: 10, energy: 16, value: 250000, selected: false, injured: false },
  { name: 'Mark Burke',       role: 'M',  skill: 10, energy: 17, value: 250000, selected: false, injured: false },
  { name: 'Steve Bull',       role: 'A',  skill: 13, energy: 17, value: 455000, selected: false, injured: false },
  { name: 'Andy Mutch',       role: 'A',  skill: 12, energy: 16, value: 420000, selected: false, injured: false },
  { name: 'Keith Downing',    role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Phil Daley',       role: 'A',  skill: 10, energy: 16, value: 350000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'A',  skill: 9,  energy: 15, value: 315000, selected: false, injured: false },
  { name: 'Martin Patching',  role: 'M',  skill: 9,  energy: 15, value: 225000, selected: false, injured: false },
  { name: 'Mark Kendall',     role: 'D',  skill: 8,  energy: 15, value: 176000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'D',  skill: 8,  energy: 16, value: 176000, selected: false, injured: false }
],

// ============================================================
// DIVISION 3
// ============================================================

'Bolton': [
  { name: 'Dave Felgate',     role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Keith Branagan',   role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'Mark Came',        role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'D',  skill: 9, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Winstanley',  role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Jimmy Phillips',   role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'David Felgate',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Thomas',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Reeves',     role: 'M',  skill: 9, energy: 16, value: 100000, selected: false, injured: false },
  { name: 'Stuart Storer',    role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Warren Joyce',     role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Patterson',   role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'John McGinlay',    role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'David Reeves',     role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Tony Caldwell',    role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Owen Thomas',      role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Marc Paatelainen', role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Ian Stevens',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robbie Savage',    role: 'M',  skill: 7, energy: 18, value: 80000, selected: false, injured: false },
  { name: 'Jason McAteer',    role: 'M',  skill: 7, energy: 17, value: 80000, selected: false, injured: false }
],

'Brentford': [
  { name: 'Graham Benstead',  role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Phil Parkes',      role: 'GK', skill: 8, energy: 14, value: 64000, selected: false, injured: false },
  { name: 'Kevin Miller',     role: 'GK', skill: 7, energy: 17, value: 56000, selected: false, injured: false },
  { name: 'Keith Millen',     role: 'D',  skill: 9, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Richard Cadette',  role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Bob Booker',       role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Simon Ratcliffe',  role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Gary Blissett',    role: 'D',  skill: 8, energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Terry Evans',      role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Marcus Gayle',     role: 'M',  skill: 7, energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Martin Grainger',  role: 'M',  skill: 7, energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Paul Buckle',      role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Gary Blissett',    role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Richard Cadette',  role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Dean Holdsworth',  role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Robert Taylor',    role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Ian Holloway',     role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Andrew Feeley',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Mark James',       role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Martin Allen',     role: 'M',  skill: 8, energy: 17, value: 90000, selected: false, injured: false }
],

'Bristol City': [
  { name: 'Keith Waugh',      role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Martin Hodge',     role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'David Mogg',       role: 'GK', skill: 7, energy: 17, value: 56000, selected: false, injured: false },
  { name: 'Rob Newman',       role: 'D',  skill: 9, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Mark Aizlewood',   role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'David Bailey',     role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'John Pender',      role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Gary Shelton',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Bob Taylor',       role: 'M',  skill: 9, energy: 17, value: 100000, selected: false, injured: false },
  { name: 'Gary Shelton',     role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Mark Gavin',       role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Ian Baird',        role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Bob Taylor',       role: 'A',  skill: 10, energy: 17, value: 166000, selected: false, injured: false },
  { name: 'Wayne Allison',    role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Steve Mardenborough',role:'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'Paul Fitzpatrick', role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Mark Shail',       role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'Mike Wyatt',       role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Simon Bryant',     role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Russell Bromage',  role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false }
],

'Bristol Rovers': [
  { name: 'Brian Parkin',     role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Tim Carter',       role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'Andrew Collett',   role: 'GK', skill: 7, energy: 17, value: 56000, selected: false, injured: false },
  { name: 'Vaughan Jones',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Ian Alexander',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'David Mehew',      role: 'D',  skill: 8, energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Phil Purnell',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Steve Yates',      role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Geoff Twentyman',  role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Ian Holloway',     role: 'M',  skill: 9, energy: 16, value: 100000, selected: false, injured: false },
  { name: 'Phil Purnell',     role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Geraint Williams', role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Devon White',      role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'David Mehew',      role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Gary Penrice',     role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Marcus Stewart',   role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Carl Saunders',    role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'John Scales',      role: 'D',  skill: 7, energy: 17, value: 70000, selected: false, injured: false },
  { name: 'Jason Blissett',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false }
],

'Bury': [
  { name: 'Gary Kelly',       role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Martin Dobson',    role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Ian Feuer',        role: 'GK', skill: 7, energy: 17, value: 56000, selected: false, injured: false },
  { name: 'David Brown',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Paul Wilson',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Bramhall',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Mark Jackson',     role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Phil Hughes',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Ken Watkins',      role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'David Lee',        role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Phil Entwistle',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Ian Leeming',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Mark Lester',      role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Owen Nolan',       role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Ian Robins',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'John Taylor',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Andrew Farrell',   role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Robert Nugent',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Daniel Kerr',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Martin Doherty',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Cardiff': [
  { name: 'Phil Hughes',      role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Andrew Dibble',    role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'David Williams',   role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Jason Perry',      role: 'D',  skill: 9, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Ian Rodgerson',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Aizlewood',   role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Jimmy Gilligan',   role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Tong',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Cohen Griffith',   role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Phil Stant',       role: 'M',  skill: 8, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Russell Osman',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Kevin Blake',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Phil Stant',       role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Jimmy Gilligan',   role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Carl Dale',        role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Robert Hopkins',   role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Mark Kelly',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Leon Davies',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Andrew Foyle',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Chester': [
  { name: 'Billy Stewart',    role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Ken Veysey',       role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'David Felgate',    role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Ian Jakub',        role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Shane Westley',    role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Gary Bennett',     role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Martin Lane',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Pugh',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Kelly',       role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Leonard',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Stuart Rimmer',    role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'David Thompson',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Stuart Rimmer',    role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'David Pugh',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Kerry Dixon',      role: 'A',  skill: 7, energy: 14, value: 116000, selected: false, injured: false },
  { name: 'Robert Lightfoot', role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Ian Rush',         role: 'D',  skill: 6, energy: 14, value: 60000, selected: false, injured: false },
  { name: 'Owen McBride',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Jason Shaw',       role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Chesterfield': [
  { name: 'Steve Hardwick',   role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'Mark Leonard',     role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'David Frain',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Phil Dally',       role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'John Ryan',        role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Ian Dyson',        role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Bell',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Bob Newton',       role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Phil Sproson',     role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'David Moss',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Martin Pike',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Mark Baraclough',  role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Dave Waller',      role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Paul Raven',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Ross Turner',      role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Andrew Wright',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Simon Dyson',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Martin Hudson',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Crewe': [
  { name: 'Mark Smith',       role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Jason Kearton',    role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'Phil Kite',        role: 'GK', skill: 6, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'David McKearney',  role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Rob Savage',       role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'John Pemberton',   role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Phil Walters',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Mark Gardiner',    role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Clayton Blackmore',role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Jimmy Harvey',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Robert Morley',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Mark Walters',     role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Mark Gardiner',    role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'David Platt',      role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'John Clayton',     role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Daniel Murphy',    role: 'A',  skill: 7, energy: 17, value: 116000, selected: false, injured: false },
  { name: 'Owen Walsh',       role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Jason Craig',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Ian Craig',        role: 'M',  skill: 6, energy: 16, value: 72000, selected: false, injured: false }
],

'Exeter': [
  { name: 'Kevin Miller',     role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'John Shaw',        role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Martin Thomas',    role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Richard Young',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Steve Taylor',     role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'David Cole',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Martin Clamp',     role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Darren Rowbotham', role: 'M',  skill: 8, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Martin Clamp',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'John Moran',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Andrew Harris',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Darren Rowbotham', role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Steve Moran',      role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Ross Taylor',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Mark Ebdon',       role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'Andrew Cook',      role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Nicky Harvey',     role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Jason Higgs',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Robert Cooper',    role: 'M',  skill: 6, energy: 16, value: 72000, selected: false, injured: false }
],

'Fulham': [
  { name: 'Jim Stannard',     role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Gus Caesar',       role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Alec Chamberlain', role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Martin Pike',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Ken Doherty',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Simon Webster',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Newson',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Marshall',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Gary Elkins',      role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'David Kerslake',   role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Andrew Mazz',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Gordon Davies',    role: 'A',  skill: 9, energy: 14, value: 150000, selected: false, injured: false },
  { name: 'Ray Lewington',    role: 'A',  skill: 7, energy: 14, value: 116000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Paul Parker',      role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'Phil Walker',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Andrew Cole',      role: 'D',  skill: 6, energy: 16, value: 60000, selected: false, injured: false },
  { name: 'Mark Betney',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Ian Marshall',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false }
],

'Gillingham': [
  { name: 'Ron Hillyard',     role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'Ian Banks',        role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Mark Beeney',      role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Mark Cooper',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Steve Lovell',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Peach',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Martin Robinson',  role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Warren Fenton',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'David Smith',      role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Jason Dowe',       role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Martin McGlashan', role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Phil Summers',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Steve Lovell',     role: 'A',  skill: 9, energy: 15, value: 150000, selected: false, injured: false },
  { name: 'Mark Weatherly',   role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Robert Reinelt',   role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'David Crown',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Ian Docker',       role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Andrew Walker',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Owen Green',       role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Huddersfield': [
  { name: 'Steve Francis',    role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Martin Pierce',    role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Ian Hesford',      role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'Mark Lillis',      role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Brian Stanton',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Ian Dunn',         role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Mark Bradley',     role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'David Burke',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Andrew Booth',     role: 'M',  skill: 8, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Phil Robinson',    role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Ian Dunn',         role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Andrew Booth',     role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'Phil Starbuck',    role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'David Cork',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Mark Wright',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Jason Shackleton', role: 'D',  skill: 6, energy: 16, value: 60000, selected: false, injured: false },
  { name: 'Owen Pugh',        role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Robert Thomson',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Leyton Orient': [
  { name: 'Paul Heald',       role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'Les Sealey',       role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Martin Hodge',     role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Steve Baker',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Dickens',     role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Kevin Nugent',     role: 'D',  skill: 8, energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Andrew Juryeff',   role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Dickerson', role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Ian Juryeff',      role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Harvey',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'David Sitton',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Martin Cornwell',  role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Kevin Nugent',     role: 'A',  skill: 9, energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Ian Juryeff',      role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Mark Cooper',      role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'Robert Harvey',    role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'David Lewis',      role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'John Dickens',     role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Andrew Dennis',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Jason Dowe',       role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Mansfield': [
  { name: 'Jason Pegler',     role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Martin Summerfield',role:'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Phil Hughes',      role: 'GK', skill: 6, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'David Stringfellow',role:'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Donald',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Mark Peters',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Phil Dally',       role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Ian Stevenson',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Mark Kearney',     role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'David Hunt',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Robert McElhatton',role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Phil Hathaway',    role: 'M',  skill: 6, energy: 14, value: 72000, selected: false, injured: false },
  { name: 'Phil Stant',       role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Mark Kearney',     role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Jason Peake',      role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'David Stringfellow',role:'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Andrew Chambers',  role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Owen Murphy',      role: 'D',  skill: 5, energy: 15, value: 50000, selected: false, injured: false },
  { name: 'Jason Curtis',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Mark Jackson',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Northampton': [
  { name: 'Phil Chard',       role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'David Felgate',    role: 'GK', skill: 6, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'Steve Terry',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Phil Chard',       role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Mark Mundee',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Donald',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Robert Bailey',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'David Longhurst',  role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Martin Patterson', role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Jason Sherwood',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Andrew Watkiss',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'David Longhurst',  role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Ian Wilkin',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Robert Jackson',   role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Martin Barnes',    role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Owen Coffey',      role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Mark Sandeman',    role: 'D',  skill: 5, energy: 14, value: 50000, selected: false, injured: false },
  { name: 'Jason Morrisey',   role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Daniel Mills',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Preston': [
  { name: 'Alan Kelly',       role: 'GK', skill: 9, energy: 17, value: 72000, selected: false, injured: false },
  { name: 'John Lukic',       role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Warren Joyce',     role: 'D',  skill: 9, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'John Swann',       role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Wright',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Ian Bogie',        role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Moyes',      role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Gary Swann',       role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Mark Patterson',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Ian Bogie',        role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'David Moyes',      role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Mark Rankine',     role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'John Deehan',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Simon Burton',     role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Jason Sherwood',   role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Andrew Langley',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Robert Kerr',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Reading': [
  { name: 'Steve Francis',    role: 'GK', skill: 9, energy: 16, value: 72000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 8, energy: 17, value: 64000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Adrian Williams',  role: 'D',  skill: 9, energy: 17, value: 90000, selected: false, injured: false },
  { name: 'Martin Williams',  role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Steve Richardson', role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Phil Dally',       role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Stuart Beavon',    role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Legg',        role: 'M',  skill: 8, energy: 15, value: 90000, selected: false, injured: false },
  { name: 'Jason Dozzell',    role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Robert Basham',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Kerry Dixon',      role: 'A',  skill: 9, energy: 15, value: 150000, selected: false, injured: false },
  { name: 'Stuart Legg',      role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Mark Lewer',       role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Jason Bass',       role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Owen Dyer',        role: 'A',  skill: 7, energy: 16, value: 116000, selected: false, injured: false },
  { name: 'David Lowe',       role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Ian Reeves',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Andrew Legg',      role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false }
],

'Rotherham': [
  { name: 'Billy Mercer',     role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Phil Hughes',      role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Phil Crosby',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Barnard',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Jason Smith',      role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'John Breckin',     role: 'D',  skill: 7, energy: 14, value: 70000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Ian Banks',        role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'David Byrd',       role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Owen Johnson',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Ian Banks',        role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'John Dungworth',   role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Mark Barnard',     role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Robert Pugh',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Phil Lorimer',     role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'David Jones',      role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Andrew Watts',     role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Martin Leng',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Shrewsbury': [
  { name: 'Ken Hughes',       role: 'GK', skill: 8, energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Kevin Pressman',   role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Martin Thomas',    role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'Mark Blake',       role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Ian Simpson',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Walton',     role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Naughton',    role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'David Thompson',   role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Griffiths',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Robert Ferris',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Jason Leonard',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'John Dungworth',   role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'David Brown',      role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Phil Griffiths',   role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Owen Nolan',       role: 'A',  skill: 6, energy: 15, value: 100000, selected: false, injured: false },
  { name: 'Andrew Naughton',  role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Martin Griffiths', role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Swansea': [
  { name: 'Roger Freestone',  role: 'GK', skill: 9, energy: 17, value: 72000, selected: false, injured: false },
  { name: 'Mark Kendall',     role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'Owen Thomas',      role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'John Williams',    role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Mark Harris',      role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'David Hough',      role: 'D',  skill: 7, energy: 16, value: 70000, selected: false, injured: false },
  { name: 'Phil Walker',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Marustik',  role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Hough',      role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Harris',      role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Jason Price',      role: 'M',  skill: 7, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Ian Love',         role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'John Williams',    role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Andrew Legg',      role: 'A',  skill: 8, energy: 17, value: 133000, selected: false, injured: false },
  { name: 'David Penney',     role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Mark Bryant',      role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Phil Fereday',     role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Robert Lewis',     role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Owen Price',       role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Jason Clode',      role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

'Tranmere': [
  { name: 'Eric Nixon',       role: 'GK', skill: 10, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'John Viketoris',   role: 'GK', skill: 8,  energy: 16, value: 64000, selected: false, injured: false },
  { name: 'Mark Morris',      role: 'GK', skill: 7,  energy: 16, value: 56000, selected: false, injured: false },
  { name: 'Mark Hughes',      role: 'D',  skill: 9,  energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Ian Muir',         role: 'D',  skill: 8,  energy: 16, value: 80000, selected: false, injured: false },
  { name: 'John McGreal',     role: 'D',  skill: 8,  energy: 17, value: 80000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'D',  skill: 7,  energy: 15, value: 70000, selected: false, injured: false },
  { name: 'David Jones',      role: 'D',  skill: 7,  energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Aldridge',    role: 'M',  skill: 10, energy: 16, value: 100000, selected: false, injured: false },
  { name: 'Ian Muir',         role: 'M',  skill: 9,  energy: 16, value: 100000, selected: false, injured: false },
  { name: 'Mark Stuart',      role: 'M',  skill: 8,  energy: 16, value: 90000, selected: false, injured: false },
  { name: 'David Kelly',      role: 'M',  skill: 8,  energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Ian Muir',         role: 'A',  skill: 10, energy: 16, value: 166000, selected: false, injured: false },
  { name: 'John Aldridge',    role: 'A',  skill: 10, energy: 16, value: 166000, selected: false, injured: false },
  { name: 'Chris Malkin',     role: 'A',  skill: 9,  energy: 17, value: 150000, selected: false, injured: false },
  { name: 'Robert McGroarty', role: 'A',  skill: 8,  energy: 15, value: 133000, selected: false, injured: false },
  { name: 'Jason Sherwood',   role: 'A',  skill: 7,  energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Phil Aspinall',    role: 'D',  skill: 6,  energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Andrew Morrissey', role: 'M',  skill: 7,  energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Owen Thomas',      role: 'M',  skill: 7,  energy: 15, value: 80000, selected: false, injured: false }
],

'Wigan': [
  { name: 'Roy Tunks',        role: 'GK', skill: 8, energy: 15, value: 64000, selected: false, injured: false },
  { name: 'Phil Priestley',   role: 'GK', skill: 7, energy: 16, value: 56000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 7, energy: 15, value: 56000, selected: false, injured: false },
  { name: 'David Thompson',   role: 'D',  skill: 8, energy: 16, value: 80000, selected: false, injured: false },
  { name: 'Phil Skipper',     role: 'D',  skill: 8, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Mark Hilditch',    role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'John Butler',      role: 'D',  skill: 7, energy: 15, value: 70000, selected: false, injured: false },
  { name: 'Robert Langley',   role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'David Thompson',   role: 'M',  skill: 8, energy: 16, value: 90000, selected: false, injured: false },
  { name: 'Mark Hilditch',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Ian Griffiths',    role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Robert Davison',   role: 'M',  skill: 7, energy: 15, value: 80000, selected: false, injured: false },
  { name: 'Phil Jones',       role: 'A',  skill: 9, energy: 16, value: 150000, selected: false, injured: false },
  { name: 'Mark Hilditch',    role: 'A',  skill: 8, energy: 15, value: 133000, selected: false, injured: false },
  { name: 'David Lowe',       role: 'A',  skill: 8, energy: 16, value: 133000, selected: false, injured: false },
  { name: 'Ian Griffiths',    role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'A',  skill: 7, energy: 15, value: 116000, selected: false, injured: false },
  { name: 'Owen Langley',     role: 'D',  skill: 6, energy: 15, value: 60000, selected: false, injured: false },
  { name: 'Jason Dowe',       role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false },
  { name: 'Andrew Rimmer',    role: 'M',  skill: 6, energy: 15, value: 72000, selected: false, injured: false }
],

// ============================================================
// DIVISION 4
// ============================================================

'Aldershot': [
  { name: 'David Coles',      role: 'GK', skill: 6, energy: 16, value: 18000, selected: false, injured: false },
  { name: 'Mark Piper',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Robert Wells',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian McDonald',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Anderson',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Smith',      role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Green',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Mark Stewart',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Taylor',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Jones',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Owen Harris',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Stewart',     role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Anderson',    role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Brown',        role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Wilson',     role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Murray',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Brooks',    role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Evans',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Cambridge': [
  { name: 'John Vaughan',     role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Martin Bell',      role: 'GK', skill: 6, energy: 16, value: 18000, selected: false, injured: false },
  { name: 'David Fallow',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Phil Chapple',     role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'Mark Ashby',       role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'Ian Fenwick',      role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Kimble',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Granville',  role: 'D', skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'John Taylor',      role: 'M',  skill: 7, energy: 16, value: 28000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'M',  skill: 6, energy: 16, value: 24000, selected: false, injured: false },
  { name: 'Phil Miller',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Clayton',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'John Taylor',      role: 'A',  skill: 8, energy: 16, value: 48000, selected: false, injured: false },
  { name: 'Dion Dublin',      role: 'A',  skill: 7, energy: 18, value: 42000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Phil Newsam',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Clayton',   role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Owen Lund',        role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Jason Poole',      role: 'M',  skill: 5, energy: 16, value: 20000, selected: false, injured: false },
  { name: 'Martin Parsons',   role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false }
],

'Carlisle': [
  { name: 'David McKellar',   role: 'GK', skill: 6, energy: 16, value: 18000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Halpin',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Milligan',   role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Walling',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Jackson',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Walsh',       role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Phil Greenough',   role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Olsson',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Graham',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Ian Dean',         role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Jeffries',    role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Davison',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Olsson',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Heald',     role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Ian Ramshaw',      role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Dean',       role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Halpin',    role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Reeves',    role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Colchester': [
  { name: 'Scott Barrett',    role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'David Fallow',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Allinson',     role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark Kinsella',    role: 'D',  skill: 7, energy: 17, value: 24500, selected: false, injured: false },
  { name: 'David Cole',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Dickerson', role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Owen English',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Mark Kinsella',    role: 'M',  skill: 7, energy: 17, value: 28000, selected: false, injured: false },
  { name: 'Phil Warboys',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Green',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Allinson',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Roy McDonough',    role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Kinsella',    role: 'A',  skill: 7, energy: 17, value: 42000, selected: false, injured: false },
  { name: 'David Barnes',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Phil Tolbert',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Andrew Cole',      role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Jason Dowe',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin English',   role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false }
],

'Darlington': [
  { name: 'Mark Prudhoe',     role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'David Corner',     role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Allen',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'John Hine',        role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark Morgan',      role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Ian Dobson',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Corner',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Dixon',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Phil Gray',        role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Tinkler',     role: 'M',  skill: 6, energy: 16, value: 24000, selected: false, injured: false },
  { name: 'Ian Dobson',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Willis',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Gray',        role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Tinkler',     role: 'A',  skill: 6, energy: 16, value: 36000, selected: false, injured: false },
  { name: 'David Cork',       role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Morgan',    role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Owen Baker',       role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Willis',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Dixon',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Bell',      role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Doncaster': [
  { name: 'Mark Samways',     role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'David Jones',      role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Brevett',      role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Douglas',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Nicholson',  role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Robinson',  role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Johnson',     role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Dobson',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Lomas',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Douglas',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Hall',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Lomas',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Douglas',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Carter',    role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Brevett',      role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'David Hall',       role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Nicholson',  role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Lomas',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Robinson',  role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Grimsby': [
  { name: 'Paul Reece',       role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Ian Hesford',      role: 'GK', skill: 6, energy: 16, value: 18000, selected: false, injured: false },
  { name: 'Phil Lever',       role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark Lever',       role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'David Hargreaves', role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Ian McDermott',    role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Cunnington', role: 'M',  skill: 7, energy: 16, value: 28000, selected: false, injured: false },
  { name: 'Mark Birtles',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Brown',        role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Robert Birtles',   role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Cunnington', role: 'A',  skill: 8, energy: 16, value: 48000, selected: false, injured: false },
  { name: 'Mark Lever',       role: 'A',  skill: 7, energy: 16, value: 42000, selected: false, injured: false },
  { name: 'Phil Birtles',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Alexander',    role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Cockerill', role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Ramsden',    role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Andrew Birtles',   role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Lever',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false }
],

'Halifax': [
  { name: 'Martin Smith',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'David Sherwood',   role: 'GK', skill: 4, energy: 15, value: 12000, selected: false, injured: false },
  { name: 'Mark Bradshaw',    role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Ian Horner',       role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Matthews',   role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Robert Fleming',   role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Owen Worthington', role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Phil Horner',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Ian Farrell',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Horner',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Robert Bradshaw',  role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Phil Cook',        role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Ian Taylor',       role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'David Worthington',role: 'A',  skill: 4, energy: 14, value: 24000, selected: false, injured: false },
  { name: 'Jason Bradshaw',   role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Farrell',   role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Cook',      role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Hartlepool': [
  { name: 'John MacPhail',    role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Phil Allen',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian McGuckin',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Olsson',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Johnson',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Walker',      role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Allon',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Tinkler',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Ian McGuckin',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Lewis',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Allon',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Tinkler',     role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'David Corner',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Johnson',   role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Ian Walker',       role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Olsson',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Walker',    role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Bell',      role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Hereford': [
  { name: 'Tony Elliott',     role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Robert Wells',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Phil Bradley',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Ian Jones',        role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Devine',     role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Robert Bradley',   role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Mark Benbow',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Phil Bradley',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Jones',      role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Ian Harvey',       role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Mark Jones',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Robert Cornforth', role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Phil Williams',    role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Ian Benbow',       role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'David Wright',     role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Jones',      role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Harvey',    role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Williams',  role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Lincoln': [
  { name: 'Phil Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Mark Wallington',  role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Baraclough',   role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'Mark Clarke',      role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Hill',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Carmichael',role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Clarke',      role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Clarke',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Davis',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Bowling',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Brown',      role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Phil Clarke',      role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Davis',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Robert Brown',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Clarke',       role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'David Martin',     role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Baraclough', role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Davis',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Brown',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Maidstone': [
  { name: 'Mark Beeney',      role: 'GK', skill: 7, energy: 17, value: 21000, selected: false, injured: false },
  { name: 'Phil Horne',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Harvey',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Graham',      role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Statham',    role: 'D',  skill: 6, energy: 14, value: 21000, selected: false, injured: false },
  { name: 'Robert Pitcher',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Phil Nash',        role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Mark Graham',      role: 'M',  skill: 7, energy: 15, value: 28000, selected: false, injured: false },
  { name: 'Ian Harvey',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Clark',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Phil Liddle',      role: 'A',  skill: 7, energy: 16, value: 42000, selected: false, injured: false },
  { name: 'Mark Gall',        role: 'A',  skill: 7, energy: 16, value: 42000, selected: false, injured: false },
  { name: 'Ian Painter',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Elsey',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Gall',      role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Nash',       role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Clark',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Graham',    role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Peterborough': [
  { name: 'David Seaman',     role: 'GK', skill: 7, energy: 17, value: 21000, selected: false, injured: false },
  { name: 'Mark Tyler',       role: 'GK', skill: 6, energy: 17, value: 18000, selected: false, injured: false },
  { name: 'Phil Grew',        role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Butterworth',  role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark Heeley',      role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'David Farrell',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Robinson',  role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Owen Price',       role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Mark Heeley',      role: 'M',  skill: 7, energy: 16, value: 28000, selected: false, injured: false },
  { name: 'Phil Halsall',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Benjamin',     role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Riley',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Halsall',     role: 'A',  skill: 8, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'Ian Benjamin',     role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Heeley',      role: 'A',  skill: 7, energy: 16, value: 42000, selected: false, injured: false },
  { name: 'David Riley',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Price',     role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Jason Benjamin',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Andrew Farrell',   role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Butterworth',role:'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false }
],

'Rochdale': [
  { name: 'David Brown',      role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Phil Whitehead',   role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 4, energy: 14, value: 12000, selected: false, injured: false },
  { name: 'Ian Milligan',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Mark Graham',      role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Jones',      role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Owen Johnson',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Phil Clarke',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Ian Heywood',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Brown',      role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Phil Clarke',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Mark Graham',      role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'David Jones',      role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Robert Wilson',    role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Ian Heywood',      role: 'A',  skill: 4, energy: 14, value: 24000, selected: false, injured: false },
  { name: 'Jason Clarke',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Evans',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Graham',    role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Scarborough': [
  { name: 'Ian Ironside',     role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'David Walker',     role: 'GK', skill: 5, energy: 14, value: 15000, selected: false, injured: false },
  { name: 'Phil Kerr',        role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Davis',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Ian Richards',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'David Blissett',   role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Robert Thompson',  role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Cook',        role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Himsworth',   role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Ian Richards',     role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'David Blissett',   role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Phil Cook',        role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Himsworth',   role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Blissett',   role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Robert Richards',  role: 'A',  skill: 5, energy: 15, value: 30000, selected: false, injured: false },
  { name: 'Ian Thompson',     role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Richards',   role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Davis',     role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false },
  { name: 'Martin Thompson',  role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Scunthorpe': [
  { name: 'Paul Musselwhite', role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'David Brown',      role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Hamilton',     role: 'D',  skill: 7, energy: 16, value: 24500, selected: false, injured: false },
  { name: 'Mark Nicol',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Stevenson',  role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Forsyth',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Hamilton',    role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Nicol',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Stevenson',   role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Taylor',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Hill',       role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Hamilton',    role: 'A',  skill: 8, energy: 16, value: 48000, selected: false, injured: false },
  { name: 'Mark Stevenson',   role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Ian Taylor',       role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Nicol',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Hill',      role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Hamilton',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Andrew Nicol',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Stevenson', role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false }
],

'Southend': [
  { name: 'Paul Sansome',     role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Mark Grew',        role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'David Fallow',     role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Prior',        role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark Hall',        role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Martin',     role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Austin',    role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Johnson',     role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Gridelet',    role: 'M',  skill: 7, energy: 15, value: 28000, selected: false, injured: false },
  { name: 'Mark Sussex',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Prior',        role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Clark',      role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Gridelet',    role: 'A',  skill: 8, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'Mark Sussex',      role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'David Martin',     role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Austin',    role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Johnson',      role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Sussex',     role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Andrew Prior',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Clark',     role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false }
],

'Stockport': [
  { name: 'David Fallow',     role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Brown',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Mark Evans',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Thorpe',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Williams',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Jones',      role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Thorpe',    role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Owen Williams',    role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Thorpe',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Davis',       role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Williams',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'David Brown',      role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Phil Thorpe',      role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Davis',       role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'David Jones',      role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Williams',  role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Ian Brown',        role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Thorpe',     role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Davis',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Williams',  role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'Torquay': [
  { name: 'Mark Lomas',       role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Allen',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'David Westlake',   role: 'GK', skill: 5, energy: 14, value: 15000, selected: false, injured: false },
  { name: 'Ian Holmes',       role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Mark Anderson',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Caldwell',   role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Robert Sherwood',  role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Owen Harris',      role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Holmes',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Mark Sherwood',    role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Ian Caldwell',     role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'David Harris',     role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Phil Holmes',      role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Mark Caldwell',    role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Ian Anderson',     role: 'A',  skill: 6, energy: 14, value: 36000, selected: false, injured: false },
  { name: 'David Harris',     role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Robert Holmes',    role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Caldwell',   role: 'D',  skill: 4, energy: 14, value: 14000, selected: false, injured: false },
  { name: 'Andrew Harris',    role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false },
  { name: 'Martin Anderson',  role: 'M',  skill: 4, energy: 14, value: 16000, selected: false, injured: false }
],

'York': [
  { name: 'David Leaning',    role: 'GK', skill: 7, energy: 16, value: 21000, selected: false, injured: false },
  { name: 'Mark Smith',       role: 'GK', skill: 6, energy: 15, value: 18000, selected: false, injured: false },
  { name: 'Phil Allen',       role: 'GK', skill: 5, energy: 15, value: 15000, selected: false, injured: false },
  { name: 'Ian Helliwell',    role: 'D',  skill: 7, energy: 15, value: 24500, selected: false, injured: false },
  { name: 'Mark McMillan',    role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'David Tomlinson',  role: 'D',  skill: 6, energy: 15, value: 21000, selected: false, injured: false },
  { name: 'Robert Warburton', role: 'D',  skill: 5, energy: 15, value: 17500, selected: false, injured: false },
  { name: 'Owen Barratt',     role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Phil Atkinson',    role: 'M',  skill: 7, energy: 15, value: 28000, selected: false, injured: false },
  { name: 'Mark Pepper',      role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'Ian Helliwell',    role: 'M',  skill: 6, energy: 15, value: 24000, selected: false, injured: false },
  { name: 'David Barnes',     role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Phil Helliwell',   role: 'A',  skill: 8, energy: 15, value: 48000, selected: false, injured: false },
  { name: 'Mark Canham',      role: 'A',  skill: 7, energy: 15, value: 42000, selected: false, injured: false },
  { name: 'Ian Pepper',       role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'David Atkinson',   role: 'A',  skill: 6, energy: 15, value: 36000, selected: false, injured: false },
  { name: 'Robert Barnes',    role: 'A',  skill: 5, energy: 14, value: 30000, selected: false, injured: false },
  { name: 'Jason Barratt',    role: 'D',  skill: 5, energy: 14, value: 17500, selected: false, injured: false },
  { name: 'Andrew Pepper',    role: 'M',  skill: 5, energy: 15, value: 20000, selected: false, injured: false },
  { name: 'Martin Canham',    role: 'M',  skill: 5, energy: 14, value: 20000, selected: false, injured: false }
]

};

// Independently compiled historical starting-roster candidates; not a complete registration census.
// See docs/research/FM12B1-ROSTERS.md for evidence and exclusions.
const HISTORICAL_STARTERS={
  "Arsenal": {
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Arsenal_F.C._season",
    "players": {
      "GK": [
        "David Seaman",
        "Alan Miller"
      ],
      "D": [
        "Tony Adams",
        "Steve Bould",
        "Lee Dixon",
        "Nigel Winterburn",
        "Andy Linighan",
        "David O'Leary",
        "Colin Pates"
      ],
      "M": [
        "Kwame Ampadu",
        "Paul Davis",
        "David Hillier",
        "Anders Limpar",
        "David Rocastle",
        "Michael Thomas",
        "Sigurður Jónsson"
      ],
      "A": [
        "Kevin Campbell",
        "Andy Cole",
        "Perry Groves",
        "Paul Merson",
        "Alan Smith"
      ]
    }
  },
  "Liverpool": {
    "source": "https://www.lfchistory.net/season-archive/squad/32",
    "players": {
      "GK": [
        "Bruce Grobbelaar",
        "Mike Hooper",
        "Robbie Holcroft"
      ],
      "D": [
        "Gary Ablett",
        "David Burrows",
        "Gary Gillespie",
        "Steve Harkness",
        "Glenn Hysén",
        "Steve Nicol",
        "Steve Staunton",
        "Nick Tanner",
        "Barry Venison",
        "Alex Watson"
      ],
      "M": [
        "John Barnes",
        "Ray Houghton",
        "Jim Magilton",
        "Mike Marsh",
        "Steve McMahon",
        "Steve McManaman",
        "Jan Mølby",
        "Ronnie Whelan"
      ],
      "A": [
        "Peter Beardsley",
        "Ronny Rosenthal",
        "Ian Rush"
      ]
    }
  }
};
const FIRST_DIVISION_CANDIDATES={
  "Aston Villa": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-ASTVI909/y-1990",
    "players": {
      "GK": [
        "Lee Butler",
        "Nigel Spink"
      ],
      "D": [
        "Andrew Comyn",
        "Bernard Gallacher",
        "Stuart Gray",
        "Paul McGrath",
        "Derek Mountfield",
        "Kent Nielsen",
        "Chris Price"
      ],
      "M": [
        "Paul Birch",
        "Mark Blake",
        "Nigel Callaghan",
        "Gordon Cowans",
        "Tony Daley",
        "Kevin Gage",
        "David Platt"
      ],
      "A": [
        "Tony Cascarino",
        "Ian Olney",
        "Ian Ormondroyd",
        "Gary Penrice",
        "Dwight Yorke"
      ]
    }
  },
  "Chelsea": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-CHEFC932/y-1990",
    "players": {
      "GK": [
        "Dave Beasant",
        "Kevin Hitchcock"
      ],
      "D": [
        "Steve Clarke",
        "Jason Cundy",
        "Tony Dorigo",
        "Gareth Hall",
        "Erland Johnsen",
        "David Lee",
        "Ken Monkou",
        "Andy Myers",
        "Ian Pearce",
        "Frank Sinclair"
      ],
      "M": [
        "John Bumstead",
        "Craig Burley",
        "Alan Dickens",
        "Graeme Le Saux",
        "Damian Matthew",
        "Kevin McAllister",
        "Peter Nicholas",
        "Graham Stuart",
        "Andy Townsend",
        "Dennis Wise"
      ],
      "A": [
        "Kerry Dixon",
        "Gordon Durie",
        "David Mitchell",
        "Kevin Wilson"
      ]
    }
  },
  "Coventry": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-COVCI139/y-1990",
    "players": {
      "GK": [
        "Keith Waugh",
        "Steve Ogrizović"
      ],
      "D": [
        "Martyn Booty",
        "Peter Billing",
        "Brian Borrows",
        "Terry Butcher",
        "Tony Dobson",
        "Paul Edwards",
        "Brian Kilcline",
        "Trevor Peake",
        "Andy Pearce",
        "David Titterton"
      ],
      "M": [
        "Howard Clark",
        "Dean Emerson",
        "Terry Fleming",
        "Micky Gynn",
        "Lee Hurst",
        "Kevin MacDonald",
        "Lloyd McGrath",
        "José Perdomo",
        "Stewart Robson",
        "David Smith",
        "Ray Woods"
      ],
      "A": [
        "Kevin Drinkell",
        "Kevin Gallacher",
        "Steve Livingstone",
        "Cyrille Regis",
        "David Speedie",
        "Keith Thompson"
      ]
    },
    "status": "staged: reserve keeper and transfer chronology unresolved"
  },
  "Crystal Palace": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-CRYPA181/y-1990",
    "players": {
      "GK": [
        "Nigel Martyn",
        "Perry Suckling"
      ],
      "D": [
        "Mark Dennis",
        "Rudi Hedman",
        "John Humphrey",
        "Richard Shaw",
        "Andy Thorn",
        "Eric Young"
      ],
      "M": [
        "Phil Barber",
        "Andy Gray",
        "Eddie McGoldrick",
        "Simon Osborn",
        "Alan Pardew",
        "John Salako",
        "Gareth Southgate",
        "Geoff Thomas",
        "Glyn Hodges"
      ],
      "A": [
        "Mark Bright",
        "Stan Collymore",
        "Garry Thompson",
        "Ian Wright"
      ]
    }
  },
  "Derby": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-DERCO388/y-1990",
    "players": {
      "GK": [
        "Peter Shilton",
        "Martin Taylor"
      ],
      "D": [
        "Robert Briscoe",
        "Michael Forsyth",
        "Jason Kavanagh",
        "Justin Phillips",
        "Mel Sage",
        "Paul Williams",
        "Mark Wright"
      ],
      "M": [
        "Steve Cross",
        "Jonathan Davidson",
        "Steven Hayward",
        "Trevor Hebberd",
        "Ted McMinn",
        "Gary Micklewhite",
        "Mark Patterson",
        "Nick Pickering",
        "Craig Ramage",
        "Geraint Williams",
        "Ian Wilson"
      ],
      "A": [
        "Kevin Francis",
        "Phil Gee",
        "Mick Harford",
        "Dean Saunders"
      ]
    }
  },
  "Everton": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-EVEFC735/y-1990",
    "players": {
      "GK": [
        "Neville Southall",
        "Jason Kearton"
      ],
      "D": [
        "Andy Hinchcliffe",
        "Iain Jenkins",
        "Martin Keown",
        "Neil McDonald",
        "Kevin Ratcliffe",
        "Ian Snodin",
        "Dave Watson",
        "Eddie Youds"
      ],
      "M": [
        "Raymond Atteveld",
        "Peter Beagrie",
        "John Ebbrell",
        "Stuart McCall",
        "Mike Milligan",
        "Pat Nevin",
        "Kevin Sheedy",
        "Norman Whiteside"
      ],
      "A": [
        "Stuart Barlow",
        "Tony Cottee",
        "Mike Newell",
        "Graeme Sharp"
      ]
    }
  },
  "Leeds": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-LEEUN127/y-1990",
    "players": {
      "GK": [
        "John Lukic",
        "Mervyn Day"
      ],
      "D": [
        "Chris Fairclough",
        "Peter Haddock",
        "John McClelland",
        "Glynn Snodin",
        "Mel Sterland",
        "Mike Whitlow",
        "Chris Whyte"
      ],
      "M": [
        "David Batty",
        "Vinnie Jones",
        "Chris Kamara",
        "Gary McAllister",
        "Gary Speed",
        "Gordon Strachan",
        "Andy Williams"
      ],
      "A": [
        "Lee Chapman",
        "Bobby Davison",
        "John Pearson",
        "Carl Shutt",
        "Imre Váradi"
      ]
    }
  },
  "Luton": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-LUTTO302/y-1990",
    "players": {
      "GK": [
        "Andy Petterson",
        "Alec Chamberlain"
      ],
      "D": [
        "Dave Beaumont",
        "Tim Breacker",
        "John Dreyer",
        "Richard Harvey",
        "Matt Jackson",
        "Julian James",
        "Marvin Johnson",
        "Darron McDonough",
        "Graham Rodger"
      ],
      "M": [
        "Kingsley Black",
        "Paul Holsgrove",
        "Ceri Hughes",
        "Mark Pembridge",
        "David Preece",
        "Jason Rees",
        "Paul Telfer",
        "Steve Williams"
      ],
      "A": [
        "Iain Dowie",
        "Lars Elstrup",
        "Sean Farrell",
        "Kurt Nogan"
      ]
    },
    "status": "staged: reserve keeper unresolved"
  },
  "Man City": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-MANCI369/y-1990",
    "players": {
      "GK": [
        "Tony Coton",
        "Andy Dibble",
        "Martyn Margetson"
      ],
      "D": [
        "Ian Brightwell",
        "Alan Harper",
        "Colin Hendry",
        "Neil Pointon",
        "Steve Redmond"
      ],
      "M": [
        "Mark Brennan",
        "Michael Hughes",
        "Paul Lake",
        "Gary Megson",
        "Peter Reid",
        "Mark Ward"
      ],
      "A": [
        "Clive Allen",
        "Jason Beckford",
        "Wayne Clarke",
        "Adrian Heath",
        "Niall Quinn",
        "David White"
      ]
    }
  },
  "Man Utd": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-MANUN373/y-1990",
    "players": {
      "GK": [
        "Mark Bosnich",
        "Les Sealey",
        "Gary Walsh"
      ],
      "D": [
        "Viv Anderson",
        "Clayton Blackmore",
        "Steve Bruce",
        "Mal Donaghy",
        "Denis Irwin",
        "Lee Martin",
        "Gary Pallister"
      ],
      "M": [
        "Russell Beardsmore",
        "Darren Ferguson",
        "Ryan Giggs",
        "Paul Ince",
        "Mike Phelan",
        "Bryan Robson",
        "Lee Sharpe",
        "Neil Webb",
        "Paul Wratten"
      ],
      "A": [
        "Mark Hughes",
        "Brian McClair",
        "Mark Robins",
        "Danny Wallace"
      ]
    }
  },
  "Norwich": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-NORCI871/y-1990",
    "players": {
      "GK": [
        "Bryan Gunn",
        "Mark Walton"
      ],
      "D": [
        "Paul Blades",
        "Mark Bowen",
        "Ian Butterworth",
        "Ian Culverhouse",
        "John Polston",
        "Daryl Sutch",
        "Robert Ullathorne",
        "Colin Woodthorpe"
      ],
      "M": [
        "Ian Crook",
        "Ruel Fox",
        "Dale Gordon",
        "Jeremy Goss",
        "Jason Minett",
        "David Phillips",
        "Tim Sherwood",
        "Dave Smith"
      ],
      "A": [
        "Robert Fleck",
        "Henrik Mortensen",
        "Lee Power",
        "Robert Rosario",
        "Chris Sutton"
      ]
    }
  },
  "Nottm Forest": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-NOTFO877/y-1990",
    "players": {
      "GK": [
        "Mark Crossley",
        "Steve Sutton"
      ],
      "D": [
        "Gary Charles",
        "Steve Chettle",
        "Brian Laws",
        "Stuart Pearce",
        "Des Walker",
        "Darren Wassall",
        "Brett Williams",
        "Terry Wilson"
      ],
      "M": [
        "Franz Carr",
        "Gary Crosby",
        "Scott Gemmill",
        "Steve Hodge",
        "Roy Keane",
        "Garry Parker",
        "Brian Rice",
        "Ian Woan"
      ],
      "A": [
        "Nigel Clough",
        "Tommy Gaynor",
        "Lee Glover",
        "Nigel Jemson",
        "Tony Loughlan",
        "Phil Starbuck"
      ]
    }
  },
  "QPR": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-QUERA447/y-1990",
    "players": {
      "GK": [
        "Tony Roberts",
        "Jan Stejskal"
      ],
      "D": [
        "David Bardsley",
        "Gus Caesar",
        "Brian Law",
        "Danny Maddix",
        "Alan McCarthy",
        "Alan McDonald",
        "Paul Parker",
        "Darren Peacock",
        "Kenny Sansom",
        "Andy Tillson"
      ],
      "M": [
        "Simon Barker",
        "Justin Channing",
        "Roberto Herrera",
        "Michael Meaker",
        "Andy Sinton",
        "Ray Wilkins"
      ],
      "A": [
        "Bradley Allen",
        "Mark Falco",
        "Les Ferdinand",
        "Dominic Iorfa",
        "Roy Wegerle"
      ]
    }
  },
  "Sheffield Utd": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-SHEUN282/y-1990",
    "players": {
      "GK": [
        "Phil Kite",
        "Simon Tracey"
      ],
      "D": [
        "David Barnes",
        "Paul Beesley",
        "Carl Bradshaw",
        "Colin Hill",
        "Richard Lucas",
        "Mark Morris",
        "John Pemberton",
        "Wilf Rostron",
        "Paul Stancliffe",
        "Chris Wilder"
      ],
      "M": [
        "Bob Booker",
        "Ian Bryson",
        "John Gannon",
        "Jamie Hoyland",
        "Mike Lake",
        "Brian Marwood",
        "Mark Todd",
        "Mitch Ward",
        "Dane Whitehouse"
      ],
      "A": [
        "Tony Agana",
        "Brian Deane",
        "Peter Duffield",
        "Andy Sayer",
        "Billy Whitehurst",
        "Paul Wood"
      ]
    }
  },
  "Southampton": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-SOUFC492/y-1990",
    "players": {
      "GK": [
        "Ian Andrews",
        "Tim Flowers"
      ],
      "D": [
        "Micky Adams",
        "Francis Benali",
        "Aleksey Cherednik",
        "Andy Cook",
        "Steve Davis",
        "Jason Dodd",
        "Jon Gittens",
        "Jeff Kenna",
        "Kevin Moore",
        "Russell Osman",
        "Neil Ruddock"
      ],
      "M": [
        "Jimmy Case",
        "Glenn Cockerill",
        "Sergey Gotsmanov",
        "Barry Horne",
        "Matt Le Tissier",
        "Neil Maddison"
      ],
      "A": [
        "Nicky Banger",
        "Paul Rideout",
        "Alan Shearer",
        "Rodney Wallace"
      ]
    }
  },
  "Sunderland": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-SUNAF825/y-1990",
    "players": {
      "GK": [
        "Tim Carter",
        "Tony Norman"
      ],
      "D": [
        "Reuben Agboola",
        "Kevin Ball",
        "Gary Bennett",
        "Paul Hardyman",
        "John Kay",
        "John MacPhail",
        "Richard Ord",
        "Anthony Smith"
      ],
      "M": [
        "Gordon Armstrong",
        "Brian Atkinson",
        "Paul Bracewell",
        "Kieron Brady",
        "John Cornforth",
        "Anthony Cullen",
        "Brian Mooney",
        "Gary Owers",
        "Colin Pascoe"
      ],
      "A": [
        "Peter Davenport",
        "Marco Gabbiadini",
        "Thomas Hauser",
        "Warren Hawke",
        "David Rush",
        "Paul Williams"
      ]
    }
  },
  "Tottenham": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-TOTHO276/y-1990",
    "players": {
      "GK": [
        "Erik Thorstvedt",
        "Ian Walker"
      ],
      "D": [
        "Guðni Bergsson",
        "Justin Edinburgh",
        "Terry Fenwick",
        "Ian Hendon",
        "Gary Mabbutt",
        "Mitchell Thomas",
        "David Tuttle",
        "Pat van den Hauwe"
      ],
      "M": [
        "Paul Allen",
        "Peter Garland",
        "Paul Gascoigne",
        "David Howells",
        "John Moncur",
        "Nayim",
        "Vinny Samways",
        "Steve Sedgley",
        "Paul Stewart"
      ],
      "A": [
        "Phil Gray",
        "John Hendry",
        "Gary Lineker",
        "Paul Moran",
        "Paul Walsh"
      ]
    }
  },
  "Wimbledon": {
    "source": "https://www.statscrew.com/worldfootball/roster/t-WIMFC247/y-1990",
    "players": {
      "GK": [
        "Hans Segers",
        "Neil Sullivan"
      ],
      "D": [
        "Warren Barton",
        "Mickey Bennett",
        "Dean Blackwell",
        "Keith Curle",
        "Roger Joseph",
        "Paul Miller",
        "Terry Phelan",
        "John Scales"
      ],
      "M": [
        "Neal Ardley",
        "Gary Elkins",
        "Carlton Fairweather",
        "Detsi Kruszyński",
        "Vaughan Ryan",
        "Lawrie Sanchez"
      ],
      "A": [
        "Steve Anthrobus",
        "Andy Clarke",
        "Alan Cork",
        "Steve Cotterill",
        "John Fashanu",
        "John Gayle",
        "Terry Gibson",
        "Paul McGee",
        "Aidan Newhouse"
      ]
    }
  }
};
for(const [team,entry] of Object.entries(FIRST_DIVISION_CANDIDATES))if(!entry.status)HISTORICAL_STARTERS[team]=entry;
const SECOND_DIVISION_CANDIDATES={
  "Barnsley": {
    "source": "https://www.11v11.com/teams/barnsley/tab/players/season/1991/",
    "players": {
      "GK": [
        "Clive Baker",
        "Phil Whitehead"
      ],
      "D": [
        "Paul Cross",
        "Gary Fleming",
        "Joe Joyce",
        "Brian McCord",
        "Mark Robinson",
        "Mark Smith",
        "Gerry Taggart"
      ],
      "M": [
        "Steve Agnew",
        "Owen Archdeacon",
        "Ian Banks",
        "Dino Connelly",
        "Jim Dobbin",
        "Phil Gridelet",
        "Brendan O'Connell"
      ],
      "A": [
        "Steve Cooper",
        "John Deehan",
        "Colin Marshall",
        "Andy Rammell",
        "Stuart Rimmer",
        "Andy Saville"
      ]
    }
  },
  "Charlton": {
    "source": "https://www.11v11.com/teams/charlton-athletic/tab/players/season/1991/",
    "players": {
      "GK": [
        "Bob Bolder",
        "Lee Harrison",
        "Mike Salmon"
      ],
      "D": [
        "Stuart Balmer",
        "Anthony Barness",
        "Steve Brown",
        "Tommy Caton",
        "Alex Dyer",
        "Alan Kernaghan",
        "Scott Minto",
        "Mark Reid",
        "Andy Salako",
        "Simon Webster",
        "Chris Wilder"
      ],
      "M": [
        "Paul Bacon",
        "Alan Curbishley",
        "Steve Gritt",
        "Rob Lee",
        "Steve MacKenzie",
        "Paul Mortimer",
        "Andy Peake",
        "Darren Pitcher",
        "Colin Walsh",
        "David Wilson"
      ],
      "A": [
        "Garth Crooks",
        "Paul Gorman",
        "Kim Grant",
        "Andy Jones",
        "Jason Lee",
        "Gordon Watson"
      ]
    }
  },
  "West Ham": {
    "source": "https://www.11v11.com/teams/west-ham-united/tab/players/season/1991/",
    "status": "staged: reserve goalkeeper and transfers unresolved",
    "players": {
      "GK": [
        "Luděk Mikloško"
      ],
      "D": [
        "Tim Breacker",
        "Julian Dicks",
        "Colin Foster",
        "Tony Gale",
        "Chris Hughton",
        "Alvin Martin",
        "Steve Potts",
        "Ray Stewart"
      ],
      "M": [
        "Martin Allen",
        "Ian Bishop",
        "Franz Carr",
        "Simon Clarke",
        "Kevin Keen",
        "Simon Livett",
        "George Parris",
        "Stewart Robson",
        "Matthew Rush",
        "Stuart Slater"
      ],
      "A": [
        "Iain Dowie",
        "Frank McAvennie",
        "Trevor Morley",
        "Jimmy Quinn",
        "Leroy Rosenior"
      ]
    }
  }
};
for(const [team,entry] of Object.entries(SECOND_DIVISION_CANDIDATES))if(!entry.status)HISTORICAL_STARTERS[team]=entry;
const SECOND_DIVISION_BATCH_2={
  "Blackburn": {
    "source": "https://www.11v11.com/teams/blackburn-rovers/tab/players/season/1991/",
    "players": {
      "GK": [
        "Darren Collier",
        "Terry Gennoe",
        "Mark Grew"
      ],
      "D": [
        "Jim Beglin",
        "Rob Dewhurst",
        "Mike Duxbury",
        "Bernard Gallacher",
        "Keith Hill",
        "David May",
        "Kevin Moran",
        "Neil Oliver",
        "Nicky Reid",
        "Chris Sulley"
      ],
      "M": [
        "Mark Atkins",
        "Howard Gayle",
        "Alan Irvine",
        "Lenny Johnrose",
        "John Millar",
        "Lee Richardson",
        "Scott Sellars",
        "Paul Shepstone",
        "Craig Skinner",
        "Jason Wilcox"
      ],
      "A": [
        "Darren Donnelly",
        "Simon Garner",
        "Frank Stapleton",
        "Phil Starbuck"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Brighton": {
    "source": "https://www.11v11.com/teams/brighton-and-hove-albion/tab/players/season/1991/",
    "players": {
      "GK": [
        "Mark Beeney",
        "Perry Digweed",
        "Brian McKenna"
      ],
      "D": [
        "Nicky Bissett",
        "Russell Bromage",
        "Ian Chapman",
        "Gary Chivers",
        "John Crumplin",
        "Steve Gatting",
        "Paul McCarthy",
        "Stuart Munday",
        "Wayne Stemp"
      ],
      "M": [
        "Mark Barham",
        "Robert Codner",
        "Derek McGrath",
        "Adrian Owers",
        "John Robinson",
        "Dave Savage",
        "Clive Walker",
        "Dean Wilkins"
      ],
      "A": [
        "John Byrne",
        "Garry Nelson",
        "Mike Small",
        "Bryan Wade"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Hull": {
    "source": "https://www.11v11.com/teams/hull-city/tab/players/season/1991/",
    "players": {
      "GK": [
        "Iain Hesford",
        "Steve Wilson"
      ],
      "D": [
        "Neil Allison",
        "Nicky Brown",
        "Neil Buckley",
        "Gary Hobson",
        "Dave Hockaday",
        "Wayne Jacobs",
        "Richard Jobson",
        "David Mail",
        "David Norton",
        "Malcolm Shotton",
        "Les Thompson",
        "Lee Warren",
        "Russ Wilcox"
      ],
      "M": [
        "Graeme Atkinson",
        "Mark Calvert",
        "Ken De Mange",
        "Steve Doyle",
        "Tony Finnigan",
        "Leigh Jenkinson",
        "Leigh Palin",
        "Garreth Roberts",
        "Michael Smith",
        "Gwyn Thomas",
        "Paul Waites"
      ],
      "A": [
        "Dave Bamber",
        "Paul Hunter",
        "Ian McParland",
        "Herry Ngata",
        "Andy Payton",
        "Peter Swan",
        "David Walmsley"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Ipswich": {
    "source": "https://www.11v11.com/teams/ipswich-town/tab/players/season/1991/",
    "players": {
      "GK": [
        "Craig Forrest",
        "Phil Parkes"
      ],
      "D": [
        "Brian Gayle",
        "Dave Hill",
        "Tony Humes",
        "David Linighan",
        "Steve Palmer",
        "Chris Swailes",
        "Neil Thompson",
        "Phil Whelan",
        "Frank Yallop"
      ],
      "M": [
        "Jason Dozzell",
        "David Gregory",
        "Scott Houghton",
        "Gavin Johnson",
        "Simon Milton",
        "Glenn Pennyfather",
        "Ian Redford",
        "Micky Stockwell",
        "Steve Whitton",
        "Romeo Zondervan"
      ],
      "A": [
        "Paul Goddard",
        "Chris Kiwomya",
        "David Lowe"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Leicester": {
    "source": "https://www.11v11.com/teams/leicester-city/tab/players/season/1991/",
    "players": {
      "GK": [
        "Martin Hodge",
        "Carl Muggleton",
        "Russell Hoult"
      ],
      "D": [
        "Tony James",
        "Rob Johnson",
        "Des Linton",
        "Alan Paris",
        "Paul Ramsey",
        "Richard Smith",
        "Tony Spearing",
        "Steve Walsh",
        "Ian Baraclough",
        "Des Lyttle",
        "Simon Morgan"
      ],
      "M": [
        "William Davies",
        "Ricky Hill",
        "Ali Mauchlen",
        "Gary Mills",
        "David Oldfield",
        "Jason Peake",
        "Paul Reid",
        "Kevin Russell",
        "Tommy Wright"
      ],
      "A": [
        "Pat Gavin",
        "David Kelly",
        "Paul Kitson",
        "Marc North",
        "Scott Oakes"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Middlesbrough": {
    "source": "https://www.11v11.com/teams/middlesbrough/tab/players/season/1991/",
    "players": {
      "GK": [
        "Stephen Pears",
        "Kevin Poole"
      ],
      "D": [
        "Simon Coleman",
        "Colin Cooper",
        "Owen McGee",
        "Tony Mowbray",
        "Gary Parkinson",
        "Jimmy Phillips",
        "Nicky Mohan"
      ],
      "M": [
        "John Hendrie",
        "Robbie Mustoe",
        "Jamie Pollock",
        "Mark Proctor",
        "Trevor Putney",
        "Stuart Ripley",
        "Martin Russell",
        "John Wark"
      ],
      "A": [
        "Ian Arnold",
        "Ian Baird",
        "Bernie Slaven"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Millwall": {
    "source": "https://www.11v11.com/teams/millwall/tab/players/season/1991/",
    "players": {
      "GK": [
        "Keith Branagan",
        "Brian Horne"
      ],
      "D": [
        "Kenny Cunningham",
        "Ian Dawes",
        "Alan Dowson",
        "Mark Foran",
        "Mick McCarthy",
        "Alan McLeary",
        "Keith Stevens",
        "Dave Thompson",
        "Steve Wood"
      ],
      "M": [
        "Les Briley",
        "Jimmy Carter",
        "Mike Fillery",
        "John McGlashan",
        "Darren Morgan",
        "Kevin O'Callaghan",
        "Alex Rae",
        "Paul Stephenson",
        "Gary Waddock"
      ],
      "A": [
        "Malcolm Allen",
        "Jon Goodman",
        "John Humphrey",
        "John McGinlay",
        "Teddy Sheringham",
        "Steve Torpey"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  },
  "Newcastle": {
    "source": "https://www.11v11.com/teams/newcastle-united/tab/players/season/1991/",
    "players": {
      "GK": [
        "John Burridge",
        "Ian Bennett"
      ],
      "D": [
        "John Anderson",
        "Darren Bradshaw",
        "Robbie Elliott",
        "Steve Howey",
        "Bjorn Kristensen",
        "Alan Neilson",
        "Ray Ranson",
        "Kevin Scott",
        "Mark Stimson",
        "Paul Sweeney",
        "John Watson",
        "Steve Watson"
      ],
      "M": [
        "Roy Aitken",
        "Kevin Brock",
        "Lee Clark",
        "Kevin Dillon",
        "Wayne Fereday",
        "John Gallacher",
        "Archie Gourlay",
        "Lee Makel",
        "Liam O'Brien",
        "Gavin Peacock",
        "David Roche",
        "Neil Simpson",
        "Alan Thompson"
      ],
      "A": [
        "Andy Hunt",
        "Mark McGhee",
        "Mick Quinn",
        "David Robinson",
        "Scott Sloan"
      ]
    },
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending"
  }
};
Object.assign(SECOND_DIVISION_CANDIDATES,SECOND_DIVISION_BATCH_2);
const SECOND_DIVISION_BATCH_3={
  "Notts County": {
    "source": "https://www.11v11.com/teams/notts-county/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Steve Cherry"
      ],
      "D": [
        "Steve Davis",
        "David Norton",
        "Donal O'Riordan",
        "Charlie Palmer",
        "Alan Paris",
        "Nicky Platnauer",
        "Chris Short",
        "Craig Short",
        "Richard Walker",
        "Dean Yates"
      ],
      "M": [
        "Paul Harding",
        "Phil Robinson",
        "Dean Thomas",
        "Phil Turner"
      ],
      "A": [
        "Kevin Bartlett",
        "Gary Brook",
        "Gary Chapman",
        "Tommy Johnson",
        "Gary Lund",
        "Garry Nelson",
        "Dave Regis",
        "Phil Stant"
      ]
    }
  },
  "Oldham": {
    "source": "https://www.11v11.com/teams/oldham-athletic/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Jon Hallworth",
        "John Keeley"
      ],
      "D": [
        "Andy Barlow",
        "Earl Barrett",
        "Derek Brazil",
        "Willie Donachie",
        "Gunnar Halle",
        "Andy Holden",
        "Richard Jobson",
        "Paul Warhurst",
        "Gary Williams"
      ],
      "M": [
        "Neil Adams",
        "Paul Bernard",
        "Mike Fillery",
        "Nick Henry",
        "Rick Holden",
        "Paul Kane",
        "Mike Milligan",
        "Neil Redfearn"
      ],
      "A": [
        "David Currie",
        "Ian Marshall",
        "Paul Moulden",
        "Roger Palmer",
        "Andy Ritchie"
      ]
    }
  },
  "Oxford": {
    "source": "https://www.11v11.com/teams/oxford-united/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Alan Judge",
        "Paul Kee",
        "Ian Walker"
      ],
      "D": [
        "Ceri Evans",
        "Mike Ford",
        "Steve Foster",
        "Darren Jackson",
        "Andy Melville",
        "Les Robinson",
        "Gary Smart"
      ],
      "M": [
        "Joey Beauchamp",
        "Paul Byrne",
        "Mickey Lewis",
        "Jim Magilton",
        "Steve McClaren",
        "David Penney",
        "Les Phillips",
        "Paul Simpson"
      ],
      "A": [
        "John Durnin",
        "Martin Foyle",
        "Lee Gardner",
        "Lee Nogan",
        "Mark Stein"
      ]
    }
  },
  "Plymouth": {
    "source": "https://www.11v11.com/teams/plymouth-argyle/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "David Walter",
        "Rhys Wilmot"
      ],
      "D": [
        "Kenny Brown",
        "Adrian Burrows",
        "Andy Clement",
        "Ryan Cross",
        "Marc Edworthy",
        "Nicky Marker",
        "Brian McAllister",
        "Steve Morgan",
        "Andy Morrison",
        "Jason Rowbotham",
        "Danis Salman",
        "Darren Tallon"
      ],
      "M": [
        "Kwame Ampadu",
        "Martin Barlow",
        "David Byrne",
        "Mark Damerell",
        "Mark Fiore",
        "Darren Garner",
        "Kevin Hodges",
        "Adam King",
        "Kevin Summerfield",
        "Andy Thomas"
      ],
      "A": [
        "Paul Adcock",
        "David Cooper",
        "Keith Edwards",
        "Micky Evans",
        "Raphael Meade",
        "Owen Pickard",
        "Paul Robinson",
        "Robbie Turner"
      ]
    }
  },
  "Port Vale": {
    "source": "https://www.11v11.com/teams/port-vale/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Mark Grew",
        "Trevor Wood"
      ],
      "D": [
        "Reuben Agboola",
        "Neil Aspin",
        "Colin Gibson",
        "Dean Glover",
        "Darren Hughes",
        "Simon Mills",
        "Tim Parkin",
        "Nicky Platnauer",
        "Alan Webb"
      ],
      "M": [
        "Gary Ford",
        "John Jeffers",
        "Kevin Kent",
        "Paul Millar",
        "Andy Porter",
        "Robin van der Laan",
        "Ray Walker"
      ],
      "A": [
        "Darren Beckford",
        "Nicky Cross",
        "Ronnie Jepson",
        "Brian Mills"
      ]
    }
  },
  "Portsmouth": {
    "source": "https://www.11v11.com/teams/portsmouth/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Andy Gosney",
        "Alan Knight"
      ],
      "D": [
        "Andy Awford",
        "Guy Butters",
        "Ray Daniel",
        "Graeme Hogg",
        "Gavin Maguire",
        "Warren Neill",
        "Lee Russell",
        "Gary Stevens",
        "Kit Symons"
      ],
      "M": [
        "Darren Anderton",
        "Warren Aspinall",
        "Kenneth Black",
        "Mark Chamberlain",
        "Mike Fillery",
        "Mark Kelly",
        "Martin Kuhl",
        "Shaun Murray",
        "Darryl Powell"
      ],
      "A": [
        "Colin Clarke",
        "Mickey Ross",
        "Guy Whittingham"
      ]
    }
  },
  "Sheffield Wed": {
    "source": "https://www.11v11.com/teams/sheffield-wednesday/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Marlon Beresford",
        "Lance Key",
        "Kevin Pressman",
        "Chris Turner"
      ],
      "D": [
        "Viv Anderson",
        "Dean Barrick",
        "Phil King",
        "Lawrie Madden",
        "Jon Newsome",
        "Roland Nilsson",
        "Nigel Pearson",
        "Peter Shirtliff",
        "David Wetherall"
      ],
      "M": [
        "John Harkes",
        "Graham Hyde",
        "Steve MacKenzie",
        "Steve McCall",
        "Carlton Palmer",
        "John Sheridan",
        "Steve Whitton",
        "Michael Williams",
        "Danny Wilson",
        "Nigel Worthington"
      ],
      "A": [
        "Trevor Francis",
        "David Hirst",
        "Gordon Watson",
        "Paul A Williams"
      ]
    }
  },
  "Swindon": {
    "source": "https://www.11v11.com/teams/swindon-town/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Fraser Digby",
        "Nicky Hammond"
      ],
      "D": [
        "Paul Bodin",
        "John Buttigieg",
        "Colin Calderwood",
        "Jon Gittens",
        "Richard Green",
        "Dave Hockaday",
        "David Kerslake",
        "Nestor Lorenzo",
        "Ross Maclaren",
        "Eddie Murray",
        "Nick Tanner",
        "Adrian Viveash"
      ],
      "M": [
        "David Bennett",
        "Tony Finnigan",
        "Steve Foley",
        "Micky Hazard",
        "Tommy Jones",
        "Martin Ling",
        "Alan McLoughlin",
        "Fitzroy Simpson",
        "Nicky Summerbee",
        "Paul Trollope"
      ],
      "A": [
        "Shaun Close",
        "Paul Hunt",
        "Paul Rideout",
        "Duncan Shearer",
        "Steve White"
      ]
    }
  },
  "Watford": {
    "source": "https://www.11v11.com/teams/watford/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "David James"
      ],
      "D": [
        "Barry Ashby",
        "Jason Drysdale",
        "Keith Dublin",
        "Nigel Gibbs",
        "David Holdsworth",
        "Chris Pullan",
        "Glenn Roeder",
        "Jason Soloman",
        "Gary Williams"
      ],
      "M": [
        "David Byrne",
        "Nigel Callaghan",
        "Eddie Denton",
        "Alan Devonshire",
        "Mark Gavin",
        "Gerry Harrison",
        "Alex Inglethorpe",
        "Joe McLaughlin",
        "Peter Nicholas",
        "Gary Porter",
        "Rod Thomas"
      ],
      "A": [
        "Steve Butler",
        "Willie Falconer",
        "Andy Kennedy",
        "Gary Penrice",
        "Paul Wilkinson"
      ]
    }
  },
  "West Brom": {
    "source": "https://www.11v11.com/teams/west-bromwich-albion/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Stuart Naylor",
        "Mel Rees"
      ],
      "D": [
        "Daryl Burgess",
        "Wayne Dobbins",
        "Ugo Ehiogu",
        "Graham Harbey",
        "Phil Hawker",
        "Simeon Hodson",
        "Steve Parkin",
        "David Pritchard",
        "Paul Raven",
        "Graham Roberts",
        "Darren Rogers",
        "Gary Strodder"
      ],
      "M": [
        "Colin Anderson",
        "Darren Bradley",
        "Neil Cartwright",
        "Tony Ford",
        "Gary Hackett",
        "Bernard McNally",
        "Gary Robson",
        "Craig Shakespeare",
        "Winston White"
      ],
      "A": [
        "Gary Bannister",
        "Adrian Foster",
        "Don Goodman",
        "Les Palmer",
        "Colin West",
        "Paul A Williams"
      ]
    }
  },
  "Wolves": {
    "source": "https://www.11v11.com/teams/wolverhampton-wanderers/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Tony Lange",
        "Mike Stowell"
      ],
      "D": [
        "Kevin Ashley",
        "Gary Bellamy",
        "Nicky Clarke",
        "Rob Hindmarch",
        "Brian Roberts",
        "Paul Stancliffe",
        "Andy Thompson",
        "Mark Venus",
        "Shane Westley"
      ],
      "M": [
        "Tom Bennett",
        "Paul Birch",
        "Mark Blake",
        "Mark Burke",
        "Paul Cook",
        "Robbie Dennison",
        "Keith Downing",
        "Paul Jones",
        "Tim Steele",
        "Mark Todd"
      ],
      "A": [
        "Steve Bull",
        "Paul McLoughlin",
        "Andy Mutch",
        "John Paskin",
        "Colin Taylor"
      ]
    }
  },
  "Bristol City": {
    "source": "https://www.11v11.com/teams/bristol-city/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Andy Leaning",
        "Ronnie Sinclair"
      ],
      "D": [
        "Mark Aizlewood",
        "John Bailey",
        "Matt Bryant",
        "Rob W Edwards",
        "Glenn Humphries",
        "Andy Llewellyn",
        "Paul Mardon",
        "Rob Newman",
        "David Rennie",
        "Martin Scott"
      ],
      "M": [
        "Louie Donowa",
        "Andy May",
        "Micky Mellon",
        "Gary Shelton",
        "David Smith"
      ],
      "A": [
        "Wayne Allison",
        "Junior Bent",
        "Miquel De Souza",
        "Nicky Morgan",
        "Bob Taylor"
      ]
    }
  },
  "Bristol Rovers": {
    "source": "https://www.11v11.com/teams/bristol-rovers/tab/players/season/1991/",
    "status": "staged: season evidence; opening-day chronology and reserve completeness pending",
    "players": {
      "GK": [
        "Gavin Kelly",
        "Brian Parkin"
      ],
      "D": [
        "Jock Alexander",
        "Aidy Boothroyd",
        "Billy Clark",
        "Vaughan Jones",
        "Geoff Twentyman",
        "Ian Willmott",
        "Steve Yates"
      ],
      "M": [
        "Bob Bloomer",
        "Marcus Browning",
        "Ian Hazel",
        "Ian Holloway",
        "Tony Pounder",
        "Phil Purnell",
        "Andy Reece"
      ],
      "A": [
        "Dennis Bailey",
        "Colin Gordon",
        "Christian McClean",
        "David Mehew",
        "Paul Nixon",
        "Carl Saunders",
        "Tony Sealy",
        "Devon White"
      ]
    }
  }
};
Object.assign(SECOND_DIVISION_CANDIDATES,SECOND_DIVISION_BATCH_3);
const THIRD_DIVISION_CANDIDATES={
  "Bradford City": {
    "source": "https://www.11v11.com/teams/bradford-city/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Mark Evans",
        "Paul Tomlinson"
      ],
      "D": [
        "Phil Babb",
        "Mark Jules",
        "Craig Lawford",
        "Kevin Megson",
        "Brian Mitchell",
        "Gavin Oliver",
        "Lee Sinnott",
        "Brian Tinnion"
      ],
      "M": [
        "Greg Abbott",
        "Lee Duxbury",
        "Robbie James",
        "Paul Jewell",
        "Wesley Reid",
        "Mark Stuart",
        "Darren Treacy"
      ],
      "A": [
        "Tony Adcock",
        "Mark Leonard",
        "Sean McCarthy",
        "Michael McHugh",
        "Steve Torpey"
      ]
    }
  },
  "Bournemouth": {
    "source": "https://www.11v11.com/teams/afc-bournemouth/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Peter Guthrie",
        "Gerry Peyton"
      ],
      "D": [
        "Kevin Bond",
        "David Coleman",
        "Paul Miller",
        "Paul Morrell",
        "David Morris",
        "Denny Mundee",
        "Tony Pulis",
        "Keith Rowland",
        "Shaun Teale",
        "Alex Watson"
      ],
      "M": [
        "Shaun Brooks",
        "Richard Cooke",
        "Wayne Fereday",
        "Matty Holmes",
        "George Lawrence",
        "Paul Mitchell",
        "Sean O'Driscoll",
        "Gavin Peacock",
        "Jamie Redknapp",
        "Peter Shearer"
      ],
      "A": [
        "Trevor Aylott",
        "Luther Blissett",
        "Efan Ekoku",
        "Andy Jones",
        "Paul Wood"
      ]
    }
  },
  "Brentford": {
    "source": "https://www.11v11.com/teams/brentford/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Ashley Bayes",
        "Graham Benstead",
        "Tony Parks"
      ],
      "D": [
        "Jamie Bates",
        "Jim Carstairs",
        "Stuart Cash",
        "Jason Cousins",
        "Terry Evans",
        "Mark Fleming",
        "Clive Goodyear",
        "Eddie May",
        "Keith Millen",
        "Wilf Rostron"
      ],
      "M": [
        "Garry Brooke",
        "Paul Buckle",
        "Allan Cockram",
        "Andy Driscoll",
        "Kevin Godfrey",
        "Keith Jones",
        "Rob Peters",
        "Simon Ratcliffe",
        "Neil Smillie"
      ],
      "A": [
        "Gary Blissett",
        "Richard Cadette",
        "Marcus Gayle",
        "Dean Holdsworth"
      ]
    }
  },
  "Bolton": {
    "source": "https://www.11v11.com/teams/bolton-wanderers/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "David Felgate",
        "Kevin Rose"
      ],
      "D": [
        "Phil Brown",
        "David Burke",
        "Mark Came",
        "Barry Cowdrill",
        "Dean Crombie",
        "Scott Green",
        "Mark Seagraves",
        "Alan Stubbs"
      ],
      "M": [
        "Paul Comstive",
        "Julian Darby",
        "Neil Fisher",
        "Gary Henshaw",
        "Sammy Lee",
        "Mark Patterson",
        "Andy Roscoe",
        "Nicky Spooner",
        "Stuart Storer",
        "Steve Thompson"
      ],
      "A": [
        "Tony Cunningham",
        "Mike Jeffrey",
        "Tony Philliskirk",
        "David Reeves",
        "Ian Stevens"
      ]
    }
  },
  "Fulham": {
    "source": "https://www.11v11.com/teams/fulham/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "George Batty",
        "Tony Parks"
      ],
      "D": [
        "Jeff Eckhardt",
        "John Finch",
        "Richard Langley",
        "John Marshall",
        "Simon Morgan",
        "Gavin Nebbeling",
        "Mark Newson",
        "Stacey North",
        "Martin Pike"
      ],
      "M": [
        "Graham Baker",
        "Gary Cobb",
        "Martin Ferney",
        "Julian Hails",
        "Mark Kelly",
        "Udo Onwere",
        "Peter Scott",
        "Justin Skinner"
      ],
      "A": [
        "Gary Brazil",
        "Michael Cole",
        "Gordon Davies",
        "Phil Gray",
        "Kelly Haag",
        "Francis Joseph",
        "Steve Milton",
        "Leroy Rosenior"
      ]
    }
  },
  "Bury": {
    "source": "https://www.11v11.com/teams/bury/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Aidan Davison",
        "Gareth Kelly"
      ],
      "D": [
        "Paul Atkin",
        "Charlie Bishop",
        "Pat Bradley",
        "Andy Feeley",
        "Colin Greenall",
        "Andy Hill",
        "Alan Knill",
        "Roger Stanislaus",
        "Peter Valentine"
      ],
      "M": [
        "Kevin Hulme",
        "Mark Kearney",
        "Ronnie Mauge",
        "Phil Parkinson",
        "Mark Patterson",
        "Gareth Price"
      ],
      "A": [
        "Tony Cunningham",
        "David Lee",
        "John McGinlay",
        "Liam Robinson",
        "Mike Sheron"
      ]
    }
  },
  "Leyton Orient": {
    "source": "https://www.11v11.com/teams/leyton-orient/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Paul Heald",
        "Paul Newell"
      ],
      "D": [
        "Keith Day",
        "Kevin Dickenson",
        "Greg Fee",
        "Warren Hackett",
        "Lee Harvey",
        "Terry Howard",
        "John Sitton"
      ],
      "M": [
        "Kenny Achampong",
        "Steve Baker",
        "Chris Bart-Williams",
        "Greg Berry",
        "Wayne Burnett",
        "Danny Carter",
        "Steve Castle",
        "Kevin Hales",
        "Carl Hoddle",
        "Ricky Otto",
        "Geoff Pike",
        "Micky Tomlinson"
      ],
      "A": [
        "Paul Cobb",
        "Mark Cooper",
        "Alan Hull",
        "Kevin Nugent",
        "Andy Sayer",
        "Robert Taylor"
      ]
    }
  },
  "Mansfield": {
    "source": "https://www.11v11.com/teams/mansfield-town/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Andy Beasley",
        "Jason Pearcey"
      ],
      "D": [
        "Wayne Fairclough",
        "Greg Fee",
        "George Foster",
        "Kevin Gray",
        "Malcolm Murray",
        "Steve Prindiville",
        "Mark Smalley",
        "Chris Withe"
      ],
      "M": [
        "Steve Chambers",
        "Steve Charles",
        "Martin Clark",
        "Gary Ford",
        "Ian Hathaway",
        "David Hodges",
        "Mark Kearney",
        "Kevin Kent",
        "Martin Ling",
        "Tony Lowery",
        "Mark Smith",
        "Steve Spooner"
      ],
      "A": [
        "Gary Chapman",
        "Trevor Christie",
        "Graham Leishman",
        "Ian Stringfellow",
        "Steve Wilkinson"
      ]
    }
  },
  "Grimsby": {
    "source": "https://www.11v11.com/teams/grimsby-town/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Paul Reece",
        "Steve Sherwood"
      ],
      "D": [
        "Paul Agnew",
        "Ian Baraclough",
        "Paul Futcher",
        "Ian Knight",
        "Mark Lever",
        "John McDermott",
        "Andy Tillson"
      ],
      "M": [
        "Gary Childs",
        "John Cockerill",
        "Shaun Cunnington",
        "Dave Gilbert",
        "Chris Hargreaves",
        "Kevin Jobling",
        "Mark Smith",
        "Tommy Watson"
      ],
      "A": [
        "Keith Alexander",
        "Garry Birtles",
        "Tony Rees",
        "Neil Woods"
      ]
    }
  },
  "Birmingham": {
    "source": "https://www.11v11.com/teams/birmingham-city/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Martin Thomas"
      ],
      "D": [
        "Kevin Ashley",
        "Ian Clarkson",
        "Greg Downs",
        "Matthew Fox",
        "John Frain",
        "Trevor Matthewson",
        "Gary O'Reilly",
        "Vince Overson"
      ],
      "M": [
        "Duggie Bell",
        "Nigel Gleghorn",
        "Robert Hopkins",
        "Dean Peer",
        "Ian Rodgerson",
        "Mark Rutherford",
        "Paul Tait"
      ],
      "A": [
        "Trevor Aylott",
        "Dennis Bailey",
        "Eamonn Dolan",
        "Sean Francis",
        "John Gayle",
        "Colin Gordon",
        "Richie Moran",
        "Simon Sturridge"
      ]
    }
  },
  "Cambridge": {
    "source": "https://www.11v11.com/teams/cambridge-united/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Steve Berryman",
        "John Vaughan"
      ],
      "D": [
        "Phil Chapple",
        "Liam Daish",
        "Andy Fensome",
        "Jamie Kearns",
        "Alan Kimble",
        "Danny O'Shea",
        "Steve Welsh"
      ],
      "M": [
        "Colin Bailie",
        "Michael Cheetham",
        "Gary Clayton",
        "Mike Cook",
        "Tony Dennis",
        "Chris Leadbitter",
        "Lee Philpott",
        "Richard Wilkins"
      ],
      "A": [
        "Steve Claridge",
        "Dion Dublin",
        "John Taylor"
      ]
    }
  },
  "Huddersfield": {
    "source": "https://www.11v11.com/teams/huddersfield-town/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Steve Hardwick",
        "Lee B Martin"
      ],
      "D": [
        "David Campbell",
        "Simon Charlton",
        "Jon Dyson",
        "Peter Jackson",
        "Dudley Lewis",
        "Graham Mitchell",
        "Ken O'Doherty",
        "Kieran O'Regan",
        "Neil Parsley",
        "Simon Trevitt"
      ],
      "M": [
        "Gary Barnett",
        "Kevin Donovan",
        "Simon Ireland",
        "John Kelly",
        "Peter Maguire",
        "Chris Marsden",
        "Mark Smith"
      ],
      "A": [
        "Keith Edwards",
        "Garry Haylock",
        "Iffy Onuora",
        "Phil Quinlan",
        "Iwan Roberts",
        "Phil Stant"
      ]
    }
  },
  "Crewe": {
    "source": "https://www.11v11.com/teams/crewe-alexandra/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Marlon Beresford",
        "Paul Edwards",
        "Andy Gorton",
        "Dean Greygoose"
      ],
      "D": [
        "Aaron Callaghan",
        "Darren Carr",
        "Chris Curran",
        "Rob Edwards",
        "Mark Gardiner",
        "Rob Jones",
        "David McKearney",
        "Jason Smart"
      ],
      "M": [
        "Maurice Doyle",
        "Andy Gunn",
        "Craig Hignett",
        "Dale Jasper",
        "Neil Lennon",
        "Aidan Murphy",
        "Colin Rose",
        "Ian Scott"
      ],
      "A": [
        "Paul Clayton",
        "Martin Disley",
        "Darren Foreman",
        "Riccardo Gabbiadini",
        "John Moore",
        "Tony Naylor"
      ]
    }
  },
  "Exeter": {
    "source": "https://www.11v11.com/teams/exeter-city/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Kevin Miller"
      ],
      "D": [
        "Jon Brown",
        "Pete Cawley",
        "Richard Dryden",
        "Tony Frankland",
        "Scott Hiley",
        "Tom Kelly",
        "Jim McNichol",
        "Lee Rogers",
        "Shaun Taylor"
      ],
      "M": [
        "Danny Bailey",
        "Paul Batty",
        "Darren Boughey",
        "Mark Cooper",
        "Paul Eshelby",
        "Gary Marshall",
        "Brian McDermott",
        "Steve Neville",
        "Pat O'Toole",
        "Gordon Owen",
        "Clive Whitehead"
      ],
      "A": [
        "Gordon Hobson",
        "Murray Jones",
        "Trevor Morgan",
        "Ben Rowe",
        "Richard Young"
      ]
    }
  },
  "Chester": {
    "source": "https://www.11v11.com/teams/chester-city/tab/players/season/1991/",
    "status": "staged: partial season listing, registration and role verification pending",
    "players": {
      "GK": [
        "Fred Barber",
        "Billy Stewart"
      ],
      "D": [
        "Graham Abel",
        "David Brightwell",
        "Martin Lane",
        "Chris Lightfoot",
        "Sean Lundon",
        "Alan Reeves",
        "Spencer Whelan",
        "Chris Withe"
      ],
      "M": [
        "Graham Barrow",
        "Eddie Bishop",
        "Barry Butler",
        "Brian Croft",
        "Neil Ellis",
        "Neil Morton",
        "Robbie Painter"
      ],
      "A": [
        "Gary Bennett",
        "Keith Bertschin",
        "Carl Dale",
        "David Pugh"
      ]
    }
  }
};
Object.assign(THIRD_DIVISION_CANDIDATES,{
  "Preston": {
    "source": "https://www.11v11.com/teams/preston-north-end/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Simon Farnworth",
        "Alan Kelly"
      ],
      "D": [
        "Greg Fee",
        "Mike Flynn",
        "Steve Greaves",
        "Steve Harper",
        "Adrian Hughes",
        "Matt Jackson",
        "Martin James",
        "Matthew Lambert",
        "Mick Rathbone",
        "Steve Senior",
        "Neil Williams",
        "Jeff Wrightson"
      ],
      "M": [
        "Ian Bogie",
        "Graham Easter",
        "David Eaves",
        "Warren Joyce",
        "Jason Kerfoot",
        "Brian Mooney",
        "Gary Swann",
        "Dave Thompson"
      ],
      "A": [
        "Nigel Greenwood",
        "Ronnie Jepson",
        "Nathan Peel",
        "Graham Shaw",
        "John Thomas"
      ]
    }
  },
  "Reading": {
    "source": "https://www.11v11.com/teams/reading/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Phil Burns",
        "Steve Francis"
      ],
      "D": [
        "Martin Hicks",
        "Linden Jones",
        "Keith McPherson",
        "Steve Morrow",
        "Steve Richardson",
        "Brian Statham",
        "Floyd Streete",
        "Adrian Williams"
      ],
      "M": [
        "Danny Bailey",
        "Garry Brooke",
        "Matthew Edwards",
        "George Friel",
        "Michael Gilkes",
        "Mick Gooding",
        "Keith Knight",
        "Stuart Lovell",
        "Chris Seymour",
        "Mark Smith",
        "Scott Taylor"
      ],
      "A": [
        "Mick Conroy",
        "David Leworthy",
        "Craig Maskell",
        "Steve Moran",
        "Trevor Senior"
      ]
    }
  },
  "Rotherham": {
    "source": "https://www.11v11.com/teams/rotherham-united/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Stuart Ford",
        "Billy Mercer",
        "Kelham O'Hanlon"
      ],
      "D": [
        "Andy Barnsley",
        "Dean Barrick",
        "Stewart Evans",
        "Gerry Forrest",
        "Mark Hodges",
        "Nigel Johnson",
        "Nicky Law",
        "Ally Pickering",
        "Ronnie Robinson",
        "Billy Russell",
        "Martin Scott",
        "Paul Stancliffe",
        "Andy Taylor",
        "Simon Thompson",
        "Julian Watts"
      ],
      "M": [
        "John Buckley",
        "Tony Cullen",
        "Mark Dempsey",
        "Shaun Goodwin",
        "Ian Hathaway",
        "Des Hazel",
        "Leigh Jenkinson",
        "Steve Spooner"
      ],
      "A": [
        "Peter Duffield",
        "Shaun Goater",
        "Jon Howard",
        "John Pearson",
        "Bobbie Williamson"
      ]
    }
  },
  "Shrewsbury": {
    "source": "https://www.11v11.com/teams/shrewsbury-town/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Ken Hughes",
        "Steve Perks"
      ],
      "D": [
        "Mark Blake",
        "Kenny Clements",
        "Richard Green",
        "Mick Heathcote",
        "Graeme Worsley"
      ],
      "M": [
        "Billy Askew",
        "Micky Burton",
        "Russell Coughlin",
        "Paul Gorman",
        "Asa Hartford",
        "Tony Kelly",
        "Tommy Lynch",
        "Neil Lyne",
        "Willie Naughton",
        "Pat O'Toole",
        "Sean Parrish",
        "Darren Ryan",
        "Kevin Summerfield",
        "Mark Taylor",
        "Billy Weir",
        "Paul Wimbleton"
      ],
      "A": [
        "Mickey Brown",
        "Wayne Clarke",
        "Carl Griffiths",
        "John Moore",
        "Gary Shaw"
      ]
    }
  },
  "Southend": {
    "source": "https://www.11v11.com/teams/southend-united/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Paul Sansome"
      ],
      "D": [
        "Pete Cawley",
        "Paul Clark",
        "Andy Edwards",
        "Chris Hyslop",
        "Adam Locke",
        "Chris Powell",
        "Spencer Prior",
        "Pat Scully"
      ],
      "M": [
        "Andy Ansah",
        "Peter Butler",
        "Jason Cook",
        "John Cornwell",
        "Martin Ling",
        "David Martin",
        "Paul Smith",
        "Steve Tilson"
      ],
      "A": [
        "Brett Angell",
        "Ian Benjamin",
        "Paul Moran"
      ]
    }
  },
  "Stoke": {
    "source": "https://www.11v11.com/teams/stoke-city/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Scott Barrett",
        "Peter Fox",
        "Danny Noble"
      ],
      "D": [
        "Noel Blake",
        "Cliff Carr",
        "Ian Cranson",
        "Mark Devlin",
        "Lee Fowler",
        "Tony Gallimore",
        "Paul Rennie",
        "Lee Sandford",
        "Derek Statham",
        "Ian Wright"
      ],
      "M": [
        "Paul Baines",
        "Carl Beeston",
        "John Butler",
        "Tony Henry",
        "Vince Hilaire",
        "Tony Kelly",
        "Mick Kennedy",
        "David Kevan",
        "Brian Rice",
        "Ian Scott",
        "Mickey Thomas",
        "Paul Ware"
      ],
      "A": [
        "Paul Barnes",
        "Wayne Biggins",
        "Dave Bright",
        "Wayne Clarke",
        "Tony Ellis",
        "Gareth Evans",
        "Mark Sale",
        "Billy Whitehurst"
      ]
    }
  },
  "Swansea": {
    "source": "https://www.11v11.com/teams/swansea-city/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Lee Bracey",
        "Mark Kendall"
      ],
      "D": [
        "Chris Coleman",
        "Clive Freeman",
        "Mark Harris",
        "Chris Honor",
        "David Hough",
        "Steve Jenkins",
        "Andy Legg",
        "Paul Miller",
        "Des Trick",
        "Keith Walker",
        "Paul Williams"
      ],
      "M": [
        "Jason Bowen",
        "Russell Coughlin",
        "David D'Auria",
        "Simon Davey",
        "Alan Davies",
        "Tommy Hutchison",
        "David Penney",
        "Paul Raynor",
        "Steve Thornber",
        "Andy Watson"
      ],
      "A": [
        "Paul Chalmers",
        "Terry Connor",
        "Jimmy Gilligan"
      ]
    }
  },
  "Tranmere": {
    "source": "https://www.11v11.com/teams/tranmere-rovers/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Paul Collings",
        "Eric Nixon"
      ],
      "D": [
        "Ged Brannan",
        "Shaun Garnett",
        "Dave Higgins",
        "Mark Hughes",
        "Mark McCarrick",
        "John McGreal",
        "Steve Mungall",
        "Tony Thomas"
      ],
      "M": [
        "Eddie Bishop",
        "Jimmy Harvey",
        "Kenny Irons",
        "Dave Martindale",
        "Neil McNab",
        "John Morrissey"
      ],
      "A": [
        "Steve Cooper",
        "Chris Malkin",
        "Ian Muir",
        "Jim Steel"
      ]
    }
  },
  "Wigan": {
    "source": "https://www.11v11.com/teams/wigan-athletic/tab/players/season/1991/",
    "status": "staged: season listing, opening-day registration and reserve verification pending",
    "players": {
      "GK": [
        "Nigel Adkins",
        "Phil Hughes",
        "Joe Paladino",
        "Tony Pennock"
      ],
      "D": [
        "Steve Appleton",
        "Peter Atherton",
        "Alan Johnson",
        "Phil Jones",
        "Darren Patterson",
        "Allen Tankard"
      ],
      "M": [
        "Darren Boughey",
        "Jimmy Carberry",
        "Bryan Griffiths",
        "Ian Griffiths",
        "Ronnie Hildersley",
        "Kevin Langley",
        "Joe Parkinson",
        "Andy Pilling",
        "Neill Rimmer",
        "Lee Rogerson",
        "Danny Sonner",
        "Ray Woods"
      ],
      "A": [
        "Phil Daley",
        "David Fairclough",
        "Steve Nugent",
        "Don Page",
        "Gary Powell",
        "Gary Worthington"
      ]
    }
  }
});
const FOURTH_DIVISION_CANDIDATES={
  "Aldershot": {
    "source": "https://www.11v11.com/teams/aldershot/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "David Coles",
        "Peter Hucker",
        "Tony Lange",
        "Jon Sheffield"
      ],
      "D": [
        "Kevan Brown",
        "Leigh Cooper",
        "Ricky Cornish",
        "Alex Fisher",
        "John Flower",
        "Tony Hopkins",
        "Tony Joyce",
        "Mark Ogley",
        "Jason Tucker",
        "Mark Whitlock",
        "Steve Wignall"
      ],
      "M": [
        "Steve Beeks",
        "Glenn Burvill",
        "Martin Gray",
        "Charlie Henry",
        "Jamie Murphy",
        "Adrian Randall",
        "Ian Stewart",
        "Brian Talbot",
        "Peter Terry"
      ],
      "A": [
        "Dale Banton",
        "Paul Coombs",
        "Richard Dunwell",
        "Paul Halbert",
        "Dave Puckett",
        "Robbie Reinelt"
      ]
    }
  },
  "Blackpool": {
    "source": "https://www.11v11.com/teams/blackpool/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Fred Barber",
        "Mark Gayle",
        "Steve McIlhargey"
      ],
      "D": [
        "Mark Bradshaw",
        "Gary Briggs",
        "Dave Burgess",
        "Mike Davies",
        "Ian Gore",
        "Paul Groves",
        "Chris Hedworth",
        "Phil Horner",
        "Paul Smalley",
        "Alan Wright",
        "Mark Wright"
      ],
      "M": [
        "David Eyres",
        "Andy Gouck",
        "Gordon Owen",
        "Tony Rodwell",
        "Trevor Sinclair",
        "Mark Taylor"
      ],
      "A": [
        "Dave Bamber",
        "Gary Brook",
        "Andy Garner",
        "Dave Lancaster",
        "Carl Richards",
        "Phil Stant"
      ]
    }
  },
  "Burnley": {
    "source": "https://www.11v11.com/teams/burnley/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Chris Pearce",
        "David Williams"
      ],
      "D": [
        "Ian Bray",
        "Steve Davis",
        "Ray Deakin",
        "Andy Farrell",
        "Paul France",
        "Jason Hardy",
        "Neil Howarth",
        "Ian Measham",
        "Mark Monington",
        "John Pender"
      ],
      "M": [
        "John Deary",
        "Roger Eli",
        "Neil Grewcock",
        "David Hamilton",
        "Joe Jakub",
        "Peter Mumby",
        "Nigel Smith",
        "Danny Sonner",
        "Winston White"
      ],
      "A": [
        "John Francis",
        "Ron Futcher"
      ]
    }
  },
  "Cardiff": {
    "source": "https://www.11v11.com/teams/cardiff-city/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Roger Hansbury",
        "Gavin Ward"
      ],
      "D": [
        "Gareth Abraham",
        "Lee Baddeley",
        "Ray Daniel",
        "Pat Heard",
        "Allan Lewis",
        "Neil Matthews",
        "Jason Perry",
        "Damon Searle",
        "Jamie Unsworth"
      ],
      "M": [
        "Leigh Barnard",
        "Jeff Chandler",
        "Ken De Mange",
        "Chris Fry",
        "Roger Gibbins",
        "Cohen Griffith",
        "Phil Heath",
        "Mark Jones",
        "Kevin MacDonald",
        "Jon Morgan",
        "Ian Rodgerson",
        "Kevin Russell",
        "Mark Taylor"
      ],
      "A": [
        "Nathan Blake",
        "Chris Pike",
        "Lee Stephens",
        "Chris Summers",
        "Cam Toshack"
      ]
    }
  },
  "Carlisle": {
    "source": "https://www.11v11.com/teams/carlisle-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Jason Priestley",
        "Barry Siddall"
      ],
      "D": [
        "Lee Armstrong",
        "Michael Bennett",
        "Ian Dalziel",
        "Darren Edmondson",
        "Rob W Edwards",
        "Paul Fitzpatrick",
        "Mike Graham",
        "John Holliday",
        "Simon Jeffels",
        "Alex Jones",
        "Colin Methven",
        "David Miller"
      ],
      "M": [
        "Eamonn Elliott",
        "Craig Goldsmith",
        "John Halpin",
        "Gordon Owen",
        "Tony Shepherd",
        "Derek Walsh",
        "David Wilkes"
      ],
      "A": [
        "Tony Fyfe",
        "Eric Gates",
        "Jason Lillis",
        "Steve Norris",
        "Paul Proudlock",
        "Richard Sendall",
        "Keith Walwyn"
      ]
    }
  },
  "Chesterfield": {
    "source": "https://www.11v11.com/teams/chesterfield/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Mike Allison",
        "Mick Leonard"
      ],
      "D": [
        "Arthur Albiston",
        "Tony Brien",
        "Sean Dyche",
        "Bryn Gunn",
        "Nigel Hart",
        "Paul McGugan",
        "Lee Rogers",
        "John Ryan",
        "Adrian Shaw"
      ],
      "M": [
        "Charlie Boyd",
        "John Cooke",
        "Scott Cordner",
        "Lee Francis",
        "Paul Godfrey",
        "Jamie Hewitt",
        "Paul Lemon",
        "Calvin Plummer",
        "Andy Rolph",
        "Lee Turnbull",
        "Darren Williams"
      ],
      "A": [
        "Paul Barnes",
        "Chris Benjamin",
        "Dave Caldwell",
        "Dave Lancaster",
        "Steven Williams"
      ]
    }
  },
  "Darlington": {
    "source": "https://www.11v11.com/teams/darlington/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Mark Prudhoe"
      ],
      "D": [
        "Gary Coatsworth",
        "David Corner",
        "Drew Coverdale",
        "Allan Evans",
        "Frank Gray",
        "Sean Gregan",
        "Les McJannet",
        "Kevan Smith",
        "Mick Tait",
        "Michael Trotter",
        "Jimmy Willis"
      ],
      "M": [
        "Mark Burke",
        "Mitch Cook",
        "Paul Emson",
        "Gary Gill",
        "Andy Toman"
      ],
      "A": [
        "John Borthwick",
        "David Cork",
        "Lee Ellison",
        "David Geddis",
        "Phil Linacre",
        "Steve Mardenborough"
      ]
    }
  },
  "Doncaster": {
    "source": "https://www.11v11.com/teams/doncaster-rovers/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Paul Crichton"
      ],
      "D": [
        "Jack Ashurst",
        "Vince Brockie",
        "Colin Douglas",
        "Andy Holmes",
        "Nicky Limber",
        "Paul Mardon",
        "Brendan Ormsby",
        "Neil Parsley",
        "Mark Place",
        "Shane Reddish",
        "Paul Smalley"
      ],
      "M": [
        "Steve Adams",
        "Eddie Gormley",
        "David Harle",
        "Max Nicholson",
        "Kevin Noteman",
        "Mark Rankine",
        "Brian Rowe",
        "John Stiles",
        "Lee Turnbull"
      ],
      "A": [
        "Craig Bennett",
        "Neil Grayson",
        "Simon Holland",
        "Dave Jones",
        "Murray Jones",
        "Grant Morrow",
        "John Muir",
        "Billy Whitehurst"
      ]
    }
  },
  "Gillingham": {
    "source": "https://www.11v11.com/teams/gillingham/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Peter Gleasure",
        "Ron Hillyard",
        "Harvey Lim"
      ],
      "D": [
        "Brian Clarke",
        "Joe Dunne",
        "Paul Hague",
        "Ivan Haines",
        "Micky Harle",
        "Peter Johnson",
        "Alan Kimble",
        "Billy Manuel",
        "David McDonald",
        "Tim O'Shea",
        "Lee Palmer",
        "Alan Walker",
        "Gary West"
      ],
      "M": [
        "Mark Dempsey",
        "Ian Docker",
        "Tony Eeles",
        "Mark O'Connor",
        "Adrian Owers",
        "Mike Trusson"
      ],
      "A": [
        "Peter Beadle",
        "David Crown",
        "Peter Heritage",
        "David Jordan",
        "Steve Lovell"
      ]
    }
  },
  "Halifax": {
    "source": "https://www.11v11.com/teams/halifax-town/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "David Brown",
        "Jonathan Gould",
        "Mick Leonard",
        "Phil Whitehead"
      ],
      "D": [
        "Billy Barr",
        "David Evans",
        "Craig Fleming",
        "Paul Fleming",
        "Paul Futcher",
        "David German",
        "Shaun Gore",
        "Neil Griffiths",
        "Kevin Megson",
        "Shaun Smith"
      ],
      "M": [
        "Brian Butler",
        "Mitch Cook",
        "Graham Cooper",
        "Mark Ellis",
        "Tommy Graham",
        "Tony Gregory",
        "Derek Hall",
        "Ian Hutchinson",
        "Dean Martin",
        "Nick Richardson"
      ],
      "A": [
        "Graham Broadbent",
        "Paul Dobson",
        "Tony Fyfe",
        "Ian Juryeff",
        "Terry McPhillips",
        "Steve Norris"
      ]
    }
  },
  "Hartlepool": {
    "source": "https://www.11v11.com/teams/hartlepool-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Brian Cox",
        "Kevin Poole"
      ],
      "D": [
        "Ian Bennyworth",
        "Andy Davies",
        "Andy Duggan",
        "John MacPhail",
        "Rob McKinnon",
        "Mark Nesbitt",
        "Keith Nobbs",
        "Mick Smith"
      ],
      "M": [
        "Kenny Davies",
        "Neil Heaney",
        "Brian Honour",
        "Don Hutchison",
        "Paul Olsson",
        "John Shotton",
        "Nicky Southall",
        "John Tinkler",
        "Steve Tupling"
      ],
      "A": [
        "Joe Allon",
        "Paul Baker",
        "Paul Dalton",
        "Ian Dunbar",
        "Steve Fletcher",
        "Riccardo Gabbiadini",
        "Alan Lamb",
        "Garry Macdonald"
      ]
    }
  },
  "Hereford": {
    "source": "https://www.11v11.com/teams/hereford-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Tony Elliott",
        "George Wood"
      ],
      "D": [
        "Gary Bowyer",
        "Russell Bradley",
        "Steve Devine",
        "Karl Goddard",
        "Chris Hemming",
        "Mark Jones",
        "Mel Pejic"
      ],
      "M": [
        "Ian Benbow",
        "Richard Jones",
        "Shane Jones",
        "Steve Lowndes",
        "Paul Millar",
        "Jon Narbett",
        "Paul Tester",
        "Nigel Vaughan",
        "Paul Wheeler"
      ],
      "A": [
        "Simon Brain",
        "Paul Burton",
        "Paul Dobson",
        "Colin Gordon",
        "Peter Heritage",
        "Ian Juryeff",
        "Ian Mitchell",
        "Stewart Phillips",
        "Colin Robinson"
      ]
    }
  },
  "Lincoln": {
    "source": "https://www.11v11.com/teams/lincoln-city/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Ian Bowling",
        "Matt Dickins",
        "Mark Wallington"
      ],
      "D": [
        "Grant Brown",
        "Matt Carmichael",
        "David Clarke",
        "Dean Crombie",
        "Darren Davis",
        "Shane Nicholson",
        "David Puttnam",
        "John Schofield",
        "Steve Sims",
        "Paul Smith",
        "Steve Stoutt",
        "Lee Warren",
        "Gary West"
      ],
      "M": [
        "Graham Bressington",
        "Paul Casey",
        "Neil Smith",
        "Paul Ward",
        "David Wilson"
      ],
      "A": [
        "Keith Alexander",
        "Paul Dobson",
        "Jason Lee",
        "Tony Lormor",
        "Gary Powell",
        "Peter Rawcliffe",
        "Keith Scott",
        "Phil Stant"
      ]
    }
  },
  "Maidstone": {
    "source": "https://www.11v11.com/teams/maidstone-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Mark Beeney",
        "Nicky Johns"
      ],
      "D": [
        "Les Berry",
        "Gary Breen",
        "Russell Bromage",
        "Richard Brown",
        "Darren Davis",
        "Billy Gilbert",
        "Mark Golley",
        "Paul Haylock",
        "Darren Oxbrow",
        "Chris Pullan",
        "Jesse Roast",
        "Paul Rumble",
        "Bradley Sandeman"
      ],
      "M": [
        "Gary Cooper",
        "Karl Elsey",
        "David Kevan",
        "Dave Madden",
        "Laurie Osborne",
        "Howard Pritchard",
        "Tony Sorrell",
        "Gary Stebbing",
        "Paul Wimbleton"
      ],
      "A": [
        "Steve Butler",
        "Ken Charlery",
        "Mark Gall",
        "Liburd Henry",
        "Jason Lillis",
        "Gary Moore"
      ]
    }
  },
  "Northampton": {
    "source": "https://www.11v11.com/teams/northampton-town/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Marlon Beresford",
        "Peter Gleasure",
        "Kevin Hitchcock"
      ],
      "D": [
        "Terry Angus",
        "Mickey Bell",
        "Greg Fee",
        "Irvin Gernon",
        "David Johnson",
        "Bradley Sandeman",
        "Pat Scully",
        "Steve Terry",
        "Wayne Williams",
        "Paul Wilson",
        "Darren Wood"
      ],
      "M": [
        "Stuart Beavon",
        "Steve Berry",
        "Steve Brown",
        "Phil Chard",
        "Trevor Quow",
        "David Scope",
        "Adrian Thorpe"
      ],
      "A": [
        "Tony Adcock",
        "Bobby Barnes",
        "Greg Campbell",
        "Darren Collins",
        "Gareth Evans",
        "Kevin Wilkin"
      ]
    }
  },
  "Peterborough": {
    "source": "https://www.11v11.com/teams/peterborough-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Ian Bennett",
        "Paul Bradshaw",
        "Kevin Dearden"
      ],
      "D": [
        "George Berry",
        "Garry Butterworth",
        "Phil Crosby",
        "Paul Hill",
        "Noel Luke",
        "Gerry McElhinney",
        "Keith Oakes",
        "David Robinson",
        "Chris Swailes"
      ],
      "M": [
        "Gary Clayton",
        "Gary Cooper",
        "Peter Costello",
        "Mick Halsall",
        "Mark Hine",
        "Darren Morgan",
        "Neil Pope",
        "Kevin Russell",
        "Worrell Sterling"
      ],
      "A": [
        "Kevin Bremner",
        "Ken Charlery",
        "Paul Culpin",
        "Mike Danzey",
        "Pat Gavin",
        "Steve Osborne",
        "David Riley",
        "David Robinson",
        "Dale Watkins"
      ]
    }
  },
  "Rochdale": {
    "source": "https://www.11v11.com/teams/rochdale/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Kevin Rose",
        "Keith Welch"
      ],
      "D": [
        "Chris Blundell",
        "Tony Brown",
        "Willie Burns",
        "Vinny Chapman",
        "David Cole",
        "Andy Duggan",
        "Wayne Goodison",
        "Jimmy Graham",
        "David Norton",
        "Steve O'Shaughnessy"
      ],
      "M": [
        "Peter Costello",
        "Steve Doyle",
        "Paul Herring",
        "Jon Hill",
        "Micky Holmes",
        "Chris Lee",
        "Phil Lockett",
        "Ian McInerney",
        "Steve Morgan",
        "Peter Ward"
      ],
      "A": [
        "Jason Anders",
        "Tony Colleton",
        "Jason Dawson",
        "Steve Elliott",
        "Mark Hilditch",
        "Andy Milner"
      ]
    }
  },
  "Scarborough": {
    "source": "https://www.11v11.com/teams/scarborough/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Ian Ironside",
        "Barry Richardson"
      ],
      "D": [
        "Mark Ash",
        "Mick Clarke",
        "Lee Hirst",
        "Allan Kamara",
        "David Logan",
        "Adrian Meyer",
        "Paul Mudd",
        "Steve Richards",
        "Chris Short"
      ],
      "M": [
        "Steve Carter",
        "Mitch Cook",
        "Paul Eshelby",
        "Gary Himsworth",
        "Chris Lee",
        "Ray Lee",
        "Mike Matthews",
        "Andy Mockler",
        "John Reed",
        "Phil Wilson"
      ],
      "A": [
        "Gary Brook",
        "Paul Dobson",
        "Darren Foreman",
        "David Holmes",
        "John Macdonald",
        "Tommy Mooney",
        "George Oghani"
      ]
    }
  },
  "Scunthorpe": {
    "source": "https://www.11v11.com/teams/scunthorpe-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Peter Litchfield",
        "Paul Musselwhite"
      ],
      "D": [
        "Graham Alexander",
        "John Bramhall",
        "Neil Cox",
        "Richard Hall",
        "Stuart Hicks",
        "Dave Hill",
        "Glenn Humphries",
        "Joe Joyce",
        "Steve Lister",
        "Paul Longden",
        "Paul Smalley",
        "Andy Stevenson"
      ],
      "M": [
        "Perry Cotton",
        "Dave Cowling",
        "Ian Hamilton",
        "Mark Hine",
        "Gary Marshall",
        "Ian Miller",
        "Kevin Taylor",
        "Paul Ward"
      ],
      "A": [
        "Tony Daws",
        "Andy Flounders",
        "Mark Lillis",
        "Gary Powell"
      ]
    }
  },
  "Stockport": {
    "source": "https://www.11v11.com/teams/stockport-county/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Paul Cooper",
        "David Redfern"
      ],
      "D": [
        "Tony Barras",
        "Malcolm Brown",
        "Steve Bullock",
        "Alan Finley",
        "Jim Gannon",
        "Darren Knowles",
        "Chris Lucketti",
        "Paul Robertson",
        "Andy Thorpe",
        "Lee Todd",
        "Bill Williams",
        "Paul R Williams"
      ],
      "M": [
        "Chris Beaumont",
        "Gary Brabin",
        "David Frain",
        "Andy Kilner",
        "Peter Maguire",
        "Ian McInerney",
        "Mark Payne"
      ],
      "A": [
        "Keith Alexander",
        "Kevin Francis",
        "Jason Lee",
        "Neil Matthews",
        "Paul A Williams"
      ]
    }
  },
  "Torquay": {
    "source": "https://www.11v11.com/teams/torquay-united/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Gareth Howells"
      ],
      "D": [
        "Chris Curran",
        "Matt Elliott",
        "Stewart Evans",
        "Alan Hay",
        "Paul Holmes",
        "Phil Lloyd",
        "Wes Saunders",
        "John Uzzell",
        "Peter Whiston"
      ],
      "M": [
        "Paul Hall",
        "David Hodges",
        "Micky Holmes",
        "Sean Joyce",
        "Mark Loram",
        "Russell Musker",
        "Chris Myers",
        "Paul Smith"
      ],
      "A": [
        "Steve Cookson",
        "Dean Edwards",
        "Andy Rowland",
        "Tommy Tynan"
      ]
    }
  },
  "Walsall": {
    "source": "https://www.11v11.com/teams/walsall/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Fred Barber",
        "Ron Green"
      ],
      "D": [
        "Dave Barnett",
        "Matt Bryant",
        "Chris Hutchings",
        "Chris Marsh",
        "Colin Methven",
        "Kenny Mower",
        "Steve O'Hara",
        "Peter Skipper",
        "Dean Smith",
        "Phil Whitehouse"
      ],
      "M": [
        "Peter Bodak",
        "Tony Grealish",
        "John Kelly",
        "Tony Lowery",
        "Willie Naughton",
        "Charlie Ntamark",
        "Martin Singleton",
        "Chris Thompson"
      ],
      "A": [
        "Mike Cecere",
        "Martin Goldsmith",
        "Colin Gordon",
        "Robbie Jackson",
        "Adrian Littlejohn",
        "Rod McDonald",
        "Ian McParland",
        "Stuart Rimmer"
      ]
    }
  },
  "Wrexham": {
    "source": "https://www.11v11.com/teams/wrexham/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Mark Morris",
        "Vince O'Keefe"
      ],
      "D": [
        "Robbie Barnes",
        "Nigel Beaumont",
        "Brian Carey",
        "Phil Hardy",
        "Joey Jones",
        "Alan Kennedy",
        "Mark Sertori",
        "Andy Thackeray"
      ],
      "M": [
        "Jon Bowden",
        "Graham Cooper",
        "Brian Flynn",
        "Ian Griffiths",
        "Geoff Hunter",
        "Rob Jones",
        "Jim Kelly",
        "Robbie Lunt",
        "Joey Murray",
        "Gareth Owen",
        "Wayne Phillips",
        "Sean Reck"
      ],
      "A": [
        "Chris Armstrong",
        "Dave O'Gorman",
        "Andy Preece",
        "Ashley Ward",
        "Steve Watkin",
        "Gary Worthington"
      ]
    }
  },
  "York": {
    "source": "https://www.11v11.com/teams/york-city/tab/players/season/1991/",
    "status": "staged: season candidates; opening-day registration, identity and reserve checks pending",
    "players": {
      "GK": [
        "Mark Cartwright",
        "Dean Kiely",
        "Chris Marples"
      ],
      "D": [
        "Tony Barratt",
        "Mark Bradshaw",
        "Richard Crossley",
        "Wayne Hall",
        "Nigel Hart",
        "Steve Lister",
        "Lyndon McMillan",
        "Steve Tutill",
        "Ray Warburton",
        "Shaun Weatherhead"
      ],
      "M": [
        "Steve Bushell",
        "Tony Canham",
        "Mike Cook",
        "Graham Cooper",
        "Andy Curtis",
        "Iain Dunn",
        "Gary Himsworth",
        "Gary Howlett",
        "Nigel Pepper",
        "Shaun Reid",
        "Mark Wood"
      ],
      "A": [
        "Ian Blackstone",
        "Neil Grayson",
        "Ian Helliwell",
        "David Longhurst",
        "Glenn Naylor"
      ]
    }
  }
};
// Opening-day exclusions for documented later moves. Season candidate lists remain intact.
const OPENING_DAY_TRANSFERS=[
  {
    "name": "Paul Birch",
    "from": "Aston Villa",
    "to": "Wolves",
    "date": "1991-02-01",
    "source": "https://www.11v11.com/players/paul-birch-38658/"
  },
  {
    "name": "Gary Penrice",
    "from": "Watford",
    "to": "Aston Villa",
    "date": "1991-03",
    "source": "https://watfordlegends.com/interviews/gary-penrice/"
  },
  {
    "name": "Jim Magilton",
    "from": "Liverpool",
    "to": "Oxford",
    "date": "1990-10-02",
    "source": "https://www.lfchistory.net/transfers/by-season/32"
  },
  {
    "name": "Alex Watson",
    "from": "Liverpool",
    "to": "Bournemouth",
    "date": "1991-01-14",
    "source": "https://www.lfchistory.net/transfers/by-season/32"
  },
  {
    "name": "Viv Anderson",
    "from": "Man Utd",
    "to": "Sheffield Wed",
    "date": "1991-01",
    "source": "https://www.mufcinfo.com/manupag/transfers/transfers_pages/1990-1999_manchester_united_transfers.htm"
  },
  {
    "name": "Nigel Callaghan",
    "from": "Aston Villa",
    "to": "Watford",
    "date": "1991-03",
    "source": "https://www.sporting-heroes.net/football/aston-villa-fc/nigel-callaghan-9273/league-appearances_a13366/"
  }
];
OPENING_DAY_TRANSFERS.push(...[
  {
    "name": "Tim Breacker",
    "from": "Luton",
    "to": "West Ham",
    "date": "1990-10-12",
    "source": "https://www.11v11.com/players/tim-breacker-4100/"
  },
  {
    "name": "Iain Dowie",
    "from": "Luton",
    "to": "West Ham",
    "date": "1991-03-22",
    "source": "https://www.sporting-heroes.net/football/luton-town-fc/iain-dowie-7116/league-appearances_a14158/"
  },
  {
    "name": "Chris Wilder",
    "from": "Sheffield Utd",
    "to": "Charlton",
    "date": "1990-10-12",
    "source": "https://www.11v11.com/players/chris-wilder-5060/"
  },
  {
    "name": "Gordon Watson",
    "from": "Charlton",
    "to": "Sheffield Wed",
    "date": "1991-02-20",
    "source": "https://www.11v11.com/players/gordon-watson-4309/"
  },
  {
    "name": "Jon Gittens",
    "from": "Swindon",
    "to": "Southampton",
    "date": "1991-03",
    "source": "https://en.wikipedia.org/wiki/Jon_Gittens"
  },
  {
    "name": "Kevin Francis",
    "from": "Derby",
    "to": "Stockport",
    "date": "1991-02-21",
    "source": "https://www.11v11.com/players/kevin-francis-4203/"
  },
  {
    "name": "Matt Jackson",
    "from": "Luton",
    "to": "Preston",
    "date": "1991-03-27",
    "source": "https://www.11v11.com/players/matt-jackson-1523/"
  },
  {
    "name": "Gavin Peacock",
    "from": "Bournemouth",
    "to": "Newcastle",
    "date": "1990-11-30",
    "source": "https://www.soccerbase.com/players/player.sd?player_id=6198"
  },
  {
    "name": "Richard Jobson",
    "from": "Hull",
    "to": "Oldham",
    "date": "1990-08-30",
    "source": "https://www.11v11.com/players/richard-jobson-1550/"
  },
  {
    "name": "Andy Tillson",
    "from": "Grimsby",
    "to": "QPR",
    "date": "1990-12-21",
    "source": "https://www.11v11.com/players/andy-tillson-4786/"
  },
  {
    "name": "John Pearson",
    "from": "Leeds",
    "to": "Rotherham",
    "date": "1991-03-01",
    "source": "https://www.leeds-fans.org.uk/leeds/players/319.html"
  }
]);
OPENING_DAY_TRANSFERS.push(...[
  {
    "name": "Paul Stancliffe",
    "from": "Sheffield Utd",
    "to": "Rotherham",
    "date": "1990-09",
    "source": "https://wolvescompletehistory.co.uk/stancliffe-paul/"
  },
  {
    "name": "Paul Stancliffe",
    "from": "Sheffield Utd",
    "to": "Wolves",
    "date": "1990-11",
    "source": "https://wolvescompletehistory.co.uk/stancliffe-paul/"
  },
  {
    "name": "Paul Rideout",
    "from": "Southampton",
    "to": "Swindon",
    "date": "1991-03-28",
    "source": "https://www.soccerbase.com/players/player.sd?player_id=6723"
  },
  {
    "name": "Mike Milligan",
    "from": "Everton",
    "to": "Oldham",
    "date": "1991-07-17",
    "source": "https://www.sporting-heroes.net/football/everton-fc/mike-milligan-9030/league-appearances_a16716/"
  },
  {
    "name": "Phil Gray",
    "from": "Tottenham",
    "to": "Fulham",
    "date": "1990-11-08",
    "source": "https://www.11v11.com/players/phil-gray-3928/"
  },
  {
    "name": "John Gayle",
    "from": "Wimbledon",
    "to": "Birmingham",
    "date": "1990-11",
    "source": "https://en.wikipedia.org/wiki/John_Gayle_(footballer)"
  },
  {
    "name": "Wilf Rostron",
    "from": "Sheffield Utd",
    "to": "Brentford",
    "date": "1991-01",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Brentford_F.C._season"
  },
  {
    "name": "Peter Duffield",
    "from": "Sheffield Utd",
    "to": "Rotherham",
    "date": "1991-03-07",
    "source": "https://www.11v11.com/players/peter-duffield-1155/"
  }
]);
// Snapshot convention: 25 August 1990, first league matchday.
const HISTORICAL_OPENING_DATE="1990-08-25";
Object.assign(OPENING_DAY_TRANSFERS.find(t=>t.name==="Jon Gittens"),{date:"1991-03-28",source:"https://www.11v11.com/players/jon-gittens-1324/"});
Object.assign(OPENING_DAY_TRANSFERS.find(t=>t.name==="Matt Jackson"),{source:"https://www.soccerbase.com/players/player.sd?player_id=3856"});
OPENING_DAY_TRANSFERS.push(...[
  {
    "name": "Nick Tanner",
    "from": "Liverpool",
    "to": "Swindon",
    "date": "1990-09-28",
    "source": "https://bristolroversmemorabilia.weebly.com/s-t-and-u.html"
  },
  {
    "name": "Stewart Robson",
    "from": "West Ham",
    "to": "Coventry",
    "date": "1991-03-01",
    "source": "https://www.11v11.com/players/stewart-robson-24329/"
  },
  {
    "name": "Ray Woods",
    "from": "Wigan",
    "to": "Coventry",
    "date": "1991-01-30",
    "source": "https://www.wiganathleticheritage.co.uk/player-profile/480/ray-woods"
  },
  {
    "name": "Peter Nicholas",
    "from": "Chelsea",
    "to": "Watford",
    "date": "1991-03-07",
    "source": "https://bounder.friardale.co.uk/Appearances/Na-Nz.htm"
  }
]);
OPENING_DAY_TRANSFERS.push(...[
  {
    "name": "Kevin Ashley",
    "from": "Birmingham",
    "to": "Wolves",
    "date": "1990-09",
    "source": "https://wolvescompletehistory.co.uk/ashley-kevin/"
  },
  {
    "name": "Simon Morgan",
    "from": "Leicester",
    "to": "Fulham",
    "date": "1990-10-12",
    "source": "https://www.soccerbase.com/players/player.sd?player_id=5585"
  },
  {
    "name": "Alan Paris",
    "from": "Leicester",
    "to": "Notts County",
    "date": "1991-03",
    "source": "https://www.lcfc.com/media-article/Former-Player-Remembers%3A-Alan-Paris"
  },
  {
    "name": "Dave Bamber",
    "from": "Hull",
    "to": "Blackpool",
    "date": "1990-11",
    "source": "https://www.oncloudseven.com/656-dave-bamber/"
  },
  {
    "name": "Mark Beeney",
    "from": "Maidstone",
    "to": "Brighton",
    "date": "1991-03",
    "source": "https://www.ozwhitelufc.net.au/players_profiles/B/BeeneyMR.php"
  },
  {
    "name": "Gary Ford",
    "from": "Port Vale",
    "to": "Mansfield",
    "date": "1991-03",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "name": "Kevin Kent",
    "from": "Mansfield",
    "to": "Port Vale",
    "date": "1991-03",
    "source": "https://en.wikipedia.org/wiki/Gary_Ford"
  },
  {
    "name": "David Penney",
    "from": "Oxford",
    "to": "Swansea",
    "date": "1994-03",
    "source": "https://www.independent.co.uk/sport/football-on-the-move-1431872.html"
  }
]);
// Later arrivals supported by club transfer histories; origin need not appear in candidate lists.
const OPENING_DAY_LATE_ARRIVALS=[
  {
    "team": "Wolves",
    "name": "Mark Blake",
    "date": "1991-01-17",
    "from": "Aston Villa",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Wolverhampton_Wanderers_F.C._season"
  },
  {
    "team": "Wolves",
    "name": "Mark Todd",
    "date": "1991-03",
    "from": "Sheffield Utd",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Wolverhampton_Wanderers_F.C._season"
  },
  {
    "team": "Notts County",
    "name": "Steve Davis",
    "date": "1991-03",
    "from": "Southampton",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Southampton_F.C._season"
  },
  {
    "team": "Grimsby",
    "name": "Ian Baraclough",
    "date": "1991-08-13",
    "from": "Leicester",
    "source": "https://en.wikipedia.org/wiki/1991%E2%80%9392_Leicester_City_F.C._season"
  },
  {
    "team": "Oldham",
    "name": "Derek Brazil",
    "date": "1990-11-20",
    "from": "Man Utd",
    "source": "https://www.historical-lineups.com/wp-content/uploads/2025/01/Teams-4.pdf#page=3"
  },
  {
    "team": "Barnsley",
    "name": "Andy Rammell",
    "date": "1990-09-13",
    "from": "Man Utd",
    "source": "https://www.historical-lineups.com/wp-content/uploads/2025/01/Teams-4.pdf#page=3"
  },
  {
    "team": "Port Vale",
    "name": "Colin Gibson",
    "date": "1990-09-01",
    "from": "Man Utd",
    "source": "https://www.historical-lineups.com/wp-content/uploads/2025/01/Teams-4.pdf#page=3"
  },
  {
    "team": "Hartlepool",
    "name": "John Shotton",
    "date": "1990-09-01",
    "from": "Man Utd",
    "source": "https://www.historical-lineups.com/wp-content/uploads/2025/01/Teams-4.pdf#page=3"
  },
  {
    "team": "Wrexham",
    "name": "Brian Carey",
    "date": "1991-01-17",
    "from": "Man Utd",
    "source": "https://www.historical-lineups.com/wp-content/uploads/2025/01/Teams-4.pdf#page=3"
  },
  {
    "team": "West Ham",
    "name": "Chris Hughton",
    "date": "1990-11",
    "from": "Tottenham",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"
  },
  {
    "team": "Portsmouth",
    "name": "Guy Butters",
    "date": "1990-09-28",
    "from": "Tottenham",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"
  },
  {
    "team": "Reading",
    "name": "Brian Statham",
    "date": "1991-03-28",
    "from": "Tottenham",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"
  },
  {
    "team": "Southampton",
    "name": "Sergey Gotsmanov",
    "date": "1990-09",
    "from": "Brighton",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Southampton_F.C._season"
  },
  {
    "team": "Brentford",
    "name": "Clive Goodyear",
    "date": "1991-03",
    "from": "Wimbledon",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Brentford_F.C._season"
  }
];
OPENING_DAY_LATE_ARRIVALS.push(...[
  {
    "team": "Oxford",
    "name": "Ian Walker",
    "date": "1990-08-31",
    "from": "Tottenham",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"
  },
  {
    "team": "Gillingham",
    "name": "David McDonald",
    "date": "1990-09-27",
    "from": "Tottenham",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"
  },
  {
    "team": "Port Vale",
    "name": "Reuben Agboola",
    "date": "1990-11",
    "from": "Sunderland",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Port Vale",
    "name": "Nicky Platnauer",
    "date": "1991-01",
    "from": "Notts County",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Blackburn",
    "name": "Mark Grew",
    "date": "1990-10",
    "from": "Port Vale",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Hereford",
    "name": "Paul Millar",
    "date": "1990-10",
    "from": "Port Vale",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Gillingham",
    "name": "Gary West",
    "date": "1990-11",
    "from": "Port Vale",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Lincoln",
    "name": "Gary West",
    "date": "1991-01",
    "from": "Port Vale",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Port_Vale_F.C._season"
  },
  {
    "team": "Fulham",
    "name": "Tony Parks",
    "date": "1991-02",
    "from": "Brentford",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Brentford_F.C._season"
  },
  {
    "team": "Brentford",
    "name": "Stuart Cash",
    "date": "1990-09",
    "from": "Nottm Forest",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Brentford_F.C._season"
  },
  {
    "team": "Brentford",
    "name": "Jim Carstairs",
    "date": "1991-02",
    "from": "Arsenal",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Brentford_F.C._season"
  }
]);
// Positive evidence of presence at the opening fixture or documented availability in its report.
// Not a full registration list. Preserve primary roles unless independently verified.
const OPENING_DAY_EVIDENCE={
  "Aston Villa": {
    "source": "https://www.11v11.com/matches/aston-villa-v-southampton-25-august-1990-89740/",
    "names": [
      "Nigel Spink",
      "Derek Mountfield",
      "Kent Nielsen",
      "Chris Price",
      "Stuart Gray",
      "Paul McGrath",
      "Gordon Cowans",
      "David Platt",
      "Tony Cascarino",
      "Tony Daley",
      "Ian Olney"
    ]
  },
  "Southampton": {
    "source": "https://www.11v11.com/matches/aston-villa-v-southampton-25-august-1990-89740/",
    "names": [
      "Tim Flowers",
      "Aleksey Cherednik",
      "Micky Adams",
      "Russell Osman",
      "Kevin Moore",
      "Jimmy Case",
      "Glenn Cockerill",
      "Barry Horne",
      "Matt Le Tissier",
      "Paul Rideout",
      "Rodney Wallace",
      "Alan Shearer"
    ]
  },
  "Chelsea": {
    "source": "https://www.11v11.com/matches/chelsea-v-derby-county-25-august-1990-89741/",
    "names": [
      "Dave Beasant",
      "Gareth Hall",
      "Erland Johnsen",
      "Graeme Le Saux",
      "David Lee",
      "Tony Dorigo",
      "Peter Nicholas",
      "Andy Townsend",
      "Dennis Wise",
      "Kerry Dixon",
      "Kevin Wilson",
      "Kevin McAllister"
    ]
  },
  "Derby": {
    "source": "https://www.11v11.com/matches/chelsea-v-derby-county-25-august-1990-89741/",
    "names": [
      "Peter Shilton",
      "Mel Sage",
      "Michael Forsyth",
      "Mark Wright",
      "Paul Williams",
      "Jonathan Davidson",
      "Gary Micklewhite",
      "Craig Ramage",
      "Geraint Williams",
      "Mick Harford",
      "Dean Saunders",
      "Mark Patterson"
    ]
  },
  "Man Utd": {
    "source": "https://www.11v11.com/matches/manchester-united-v-coventry-city-25-august-1990-89744/",
    "names": [
      "Les Sealey",
      "Mal Donaghy",
      "Denis Irwin",
      "Gary Pallister",
      "Steve Bruce",
      "Clayton Blackmore",
      "Paul Ince",
      "Brian McClair",
      "Mike Phelan",
      "Neil Webb",
      "Mark Hughes"
    ]
  },
  "Coventry": {
    "source": "https://www.11v11.com/matches/manchester-united-v-coventry-city-25-august-1990-89744/",
    "names": [
      "Steve Ogrizović",
      "Brian Borrows",
      "Brian Kilcline",
      "Trevor Peake",
      "Tony Dobson",
      "Paul Edwards",
      "Lloyd McGrath",
      "David Smith",
      "Kevin Drinkell",
      "Kevin Gallacher",
      "David Speedie",
      "Kevin MacDonald",
      "Cyrille Regis"
    ]
  },
  "Tottenham": {
    "source": "https://www.11v11.com/matches/tottenham-hotspur-v-manchester-city-25-august-1990-89748/",
    "names": [
      "Erik Thorstvedt",
      "Guðni Bergsson",
      "Steve Sedgley",
      "Pat van den Hauwe",
      "Gary Mabbutt",
      "Paul Allen",
      "Paul Gascoigne",
      "David Howells",
      "Nayim",
      "Paul Stewart",
      "Gary Lineker",
      "Vinny Samways"
    ]
  },
  "Middlesbrough": {
    "source": "https://www.11v11.com/matches/middlesbrough-v-west-ham-united-25-august-1990-124221/",
    "names": [
      "Stephen Pears",
      "Alan Kernaghan",
      "Colin Cooper",
      "Tony Mowbray",
      "Jimmy Phillips",
      "Robbie Mustoe",
      "Mark Proctor",
      "John Wark",
      "John Hendrie",
      "Ian Baird",
      "Bernie Slaven"
    ]
  },
  "West Ham": {
    "source": "https://www.11v11.com/matches/middlesbrough-v-west-ham-united-25-august-1990-124221/",
    "names": [
      "Luděk Mikloško",
      "Steve Potts",
      "Julian Dicks",
      "Colin Foster",
      "Alvin Martin",
      "Martin Allen",
      "Ian Bishop",
      "Kevin Keen",
      "Stuart Slater",
      "Frank McAvennie",
      "Trevor Morley"
    ]
  },
  "Peterborough": {
    "source": "https://www.theposhtrust.co.uk/matchesplayed/1009/garry-butterworth/19900825-wrexham?order=asc&sort=srt",
    "names": [
      "Kevin Dearden",
      "Noel Luke",
      "Phil Crosby",
      "Mick Halsall",
      "George Berry",
      "Worrell Sterling",
      "Keith Oakes",
      "Kevin Bremner",
      "David Riley",
      "Garry Butterworth",
      "Steve Osborne",
      "Paul Culpin",
      "Paul Bradshaw",
      "Mark Hine"
    ]
  },
  "Wrexham": {
    "source": "https://www.theposhtrust.co.uk/matchesplayed/1009/garry-butterworth/19900825-wrexham?order=asc&sort=srt",
    "names": [
      "Vince O'Keefe",
      "Wayne Phillips",
      "Mark Sertori",
      "Nigel Beaumont",
      "Alan Kennedy",
      "Graham Cooper",
      "Andy Thackeray",
      "Sean Reck",
      "Jon Bowden",
      "Gary Worthington",
      "Andy Preece",
      "Chris Armstrong"
    ]
  },
  "Arsenal": {
    "source": "https://www.11v11.com/matches/wimbledon-v-arsenal-25-august-1990-89749/",
    "names": [
      "David Seaman",
      "Tony Adams",
      "Steve Bould",
      "Lee Dixon",
      "Nigel Winterburn",
      "Paul Davis",
      "Anders Limpar",
      "Paul Merson",
      "David Rocastle",
      "Michael Thomas",
      "Alan Smith",
      "Perry Groves"
    ]
  }
};
Object.assign(OPENING_DAY_EVIDENCE,{
  "Norwich": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Bryan Gunn",
      "John Polston",
      "Mark Bowen",
      "Ian Butterworth",
      "Tim Sherwood",
      "Dale Gordon",
      "Ruel Fox",
      "Ian Crook",
      "Robert Rosario",
      "David Phillips"
    ]
  },
  "Sunderland": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Tony Norman",
      "John Kay",
      "Reuben Agboola",
      "Gary Bennett",
      "John MacPhail",
      "Gary Owers",
      "Paul Bracewell",
      "Gordon Armstrong",
      "Peter Davenport",
      "Marco Gabbiadini",
      "Brian Atkinson",
      "Thomas Hauser"
    ]
  },
  "Sheffield Utd": {
    "source": "https://www.lfchistory.net/games/1743",
    "names": [
      "Simon Tracey",
      "John Pemberton",
      "Paul Stancliffe",
      "Colin Hill",
      "David Barnes",
      "Jamie Hoyland",
      "Bob Booker",
      "Wilf Rostron",
      "Ian Bryson",
      "Tony Agana",
      "Brian Deane",
      "Mark Morris",
      "Paul Wood"
    ]
  },
  "Liverpool": {
    "source": "https://www.lfchistory.net/games/1743",
    "names": [
      "Bruce Grobbelaar",
      "Glenn Hysén",
      "David Burrows",
      "Steve Nicol",
      "Ronnie Whelan",
      "Jan Mølby",
      "Gary Gillespie",
      "Ray Houghton",
      "Ian Rush",
      "John Barnes",
      "Steve McMahon",
      "Ronny Rosenthal",
      "Barry Venison"
    ]
  },
  "Man City": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Tony Coton",
      "Ian Brightwell",
      "Alan Harper",
      "Colin Hendry",
      "Peter Reid",
      "David White",
      "Paul Lake",
      "Niall Quinn",
      "Adrian Heath",
      "Mark Ward",
      "Steve Redmond",
      "Clive Allen"
    ]
  },
  "Wimbledon": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Hans Segers",
      "Roger Joseph",
      "Terry Phelan",
      "Warren Barton",
      "John Scales",
      "Keith Curle",
      "Alan Cork",
      "Paul Miller",
      "John Fashanu",
      "Lawrie Sanchez"
    ]
  },
  "Nottm Forest": {
    "source": "https://thecityground.com/game.php?game_id=19900825",
    "names": [
      "Mark Crossley",
      "Brian Laws",
      "Brett Williams",
      "Des Walker",
      "Steve Chettle",
      "Steve Hodge",
      "Gary Crosby",
      "Garry Parker",
      "Nigel Clough",
      "Nigel Jemson",
      "Franz Carr",
      "Darren Wassall"
    ]
  },
  "QPR": {
    "source": "https://thecityground.com/game.php?game_id=19900825",
    "names": [
      "Tony Roberts",
      "David Bardsley",
      "Alan McDonald",
      "Kenny Sansom",
      "Danny Maddix",
      "Justin Channing",
      "Andy Sinton",
      "Ray Wilkins",
      "Roy Wegerle",
      "Mark Falco",
      "Simon Barker",
      "Les Ferdinand"
    ]
  },
  "Luton": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Alec Chamberlain",
      "Tim Breacker",
      "Julian James",
      "John Dreyer",
      "Lars Elstrup",
      "David Preece",
      "Iain Dowie",
      "Ceri Hughes",
      "Kingsley Black",
      "Jason Rees"
    ]
  },
  "Crystal Palace": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Nigel Martyn",
      "John Humphrey",
      "Richard Shaw",
      "Andy Gray",
      "Eric Young",
      "Andy Thorn",
      "Geoff Thomas",
      "John Salako",
      "Ian Wright"
    ]
  },
  "Everton": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "Neville Southall",
      "Neil McDonald",
      "Andy Hinchcliffe",
      "Martin Keown",
      "Dave Watson",
      "Mike Milligan",
      "Pat Nevin",
      "Stuart McCall",
      "Graeme Sharp",
      "Mike Newell",
      "John Ebbrell",
      "Kevin Sheedy"
    ]
  },
  "Leeds": {
    "source": "https://www.historical-lineups.com/wp-content/uploads/2024/12/Weeks-01-38-1.pdf#page=1",
    "names": [
      "John Lukic",
      "Mel Sterland",
      "Glynn Snodin",
      "David Batty",
      "Chris Fairclough",
      "Chris Whyte",
      "Gordon Strachan",
      "Imre Váradi",
      "Lee Chapman",
      "Gary McAllister",
      "Gary Speed",
      "Chris Kamara"
    ]
  },
  "Leicester": {
    "source": "https://www.foxestalk.co.uk/history/matches/?mid=1013",
    "names": [
      "Carl Muggleton",
      "Gary Mills",
      "Rob Johnson",
      "Ali Mauchlen",
      "Steve Walsh",
      "Alan Paris",
      "Tommy Wright",
      "David Oldfield",
      "Marc North",
      "David Kelly",
      "Tony James",
      "Ricky Hill"
    ]
  },
  "Chesterfield": {
    "source": "https://www.inthemadcrowd.co.uk/ui/Match.aspx?oid=3375",
    "names": [
      "Mick Leonard",
      "Lee Francis",
      "Lee Rogers",
      "Sean Dyche",
      "Tony Brien",
      "Bryn Gunn",
      "Calvin Plummer",
      "Jamie Hewitt",
      "Andy Rolph",
      "John Cooke",
      "Adrian Shaw"
    ]
  },
  "Hartlepool": {
    "source": "https://www.inthemadcrowd.co.uk/ui/Match.aspx?oid=3375",
    "names": [
      "Brian Cox",
      "Paul Olsson",
      "Rob McKinnon",
      "John Tinkler",
      "Mick Smith",
      "Ian Bennyworth",
      "Joe Allon",
      "Steve Tupling",
      "Paul Baker",
      "Steve Fletcher",
      "Paul Dalton",
      "Brian Honour",
      "Alan Lamb"
    ]
  }
});
Object.assign(OPENING_DAY_EVIDENCE,{
  "Ipswich": {
    "source": "https://www.prideofanglia.com/page.php?day=25&level=1&month=8&page=matchReport&sequence=0&year=1990",
    "names": [
      "Craig Forrest",
      "Frank Yallop",
      "Neil Thompson",
      "Micky Stockwell",
      "Brian Gayle",
      "David Linighan",
      "David Lowe",
      "Tony Humes",
      "Ian Redford",
      "Chris Kiwomya",
      "Romeo Zondervan",
      "Jason Dozzell"
    ]
  },
  "Sheffield Wed": {
    "source": "https://www.prideofanglia.com/page.php?day=25&level=1&month=8&page=matchReport&sequence=0&year=1990",
    "names": [
      "Kevin Pressman",
      "Roland Nilsson",
      "Phil King",
      "Carlton Palmer",
      "Peter Shirtliff",
      "Nigel Pearson",
      "Danny Wilson",
      "John Sheridan",
      "David Hirst",
      "Paul A Williams",
      "Nigel Worthington"
    ]
  },
  "Wolves": {
    "source": "https://wolvescompletehistory.co.uk/oldham-athletic-h-1990-91/",
    "names": [
      "Mike Stowell",
      "Brian Roberts",
      "Mark Venus",
      "Gary Bellamy",
      "Rob Hindmarch",
      "Keith Downing",
      "Andy Thompson",
      "Paul Cook",
      "Steve Bull",
      "Andy Mutch",
      "Robbie Dennison",
      "Tom Bennett",
      "John Paskin"
    ]
  },
  "Oldham": {
    "source": "https://wolvescompletehistory.co.uk/oldham-athletic-h-1990-91/",
    "names": [
      "Jon Hallworth",
      "Paul Warhurst",
      "Andy Barlow",
      "Neil Redfearn",
      "Earl Barrett",
      "Andy Holden",
      "Neil Adams",
      "Paul Moulden",
      "Andy Ritchie",
      "Ian Marshall",
      "Willie Donachie",
      "Roger Palmer",
      "Rick Holden"
    ]
  }
});
Object.assign(OPENING_DAY_EVIDENCE,{
  "Newcastle": {
    "source": "https://www.11v11.com/matches/newcastle-united-v-plymouth-argyle-25-august-1990-124222/",
    "names": [
      "John Burridge",
      "Ray Ranson",
      "John Anderson",
      "Bjorn Kristensen",
      "Kevin Scott",
      "Steve Howey",
      "Paul Sweeney",
      "Roy Aitken",
      "Kevin Dillon",
      "Liam O'Brien",
      "Mick Quinn"
    ]
  },
  "Swindon": {
    "source": "https://www.youtube.com/watch?v=IVUqZwAS-p8",
    "names": [
      "Paul Bodin",
      "Duncan Shearer"
    ]
  },
  "Bristol City": {
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Bristol_City_F.C._season",
    "names": [
      "Bob Taylor",
      "Mark Aizlewood",
      "Nicky Morgan"
    ]
  }
});
// Additional opening-day starters independently identified from the shirt-number archive.
const OPENING_DAY_SUPPLEMENT={
  "Norwich": [
    "Paul Blades"
  ],
  "Man City": [
    "Neil Pointon"
  ],
  "Wimbledon": [
    "Carlton Fairweather"
  ],
  "Luton": [
    "Darron McDonough",
    "Dave Beaumont"
  ],
  "Crystal Palace": [
    "Phil Barber",
    "Glyn Hodges"
  ],
  "QPR": [
    "Clive Wilson"
  ]
};
const OPENING_DAY_SUPPLEMENT_SOURCE="https://www.squadnumbers.com/2020/09/24/a-look-back-at-1990-91/";
for(const [team,names] of Object.entries(OPENING_DAY_SUPPLEMENT)){
 const evidence=OPENING_DAY_EVIDENCE[team];
 if(!evidence)throw Error('Missing opening-day evidence: '+team);
 evidence.names=[...new Set([...evidence.names,...names])];
}
// Watford: competitive opening-day evidence only; pre-season appearances do not prove registration.
OPENING_DAY_EVIDENCE.Watford={source:"https://www.watfordfcarchive.co.uk/downloads/seasons/Seasons1990to2000.pdf#page=1",names:["Alan Devonshire","Andy Kennedy"]};
OPENING_DAY_LATE_ARRIVALS.push({team:"Watford",name:"David Byrne",from:"Plymouth",date:"1990-11",source:"https://www.watfordfcarchive.co.uk/downloads/players/%2BBurgess-Chung.pdf#page=9"});
const OPENING_DAY_ADDITIONS={Middlesbrough:{D:["Alan Kernaghan"]},QPR:{M:["Clive Wilson"]}};
Object.assign(OPENING_DAY_LATE_ARRIVALS.find(t=>t.name==="Chris Hughton"),{date:"1990-12-31",source:"https://en.wikipedia.org/wiki/1990%E2%80%9391_Tottenham_Hotspur_F.C._season"});
OPENING_DAY_LATE_ARRIVALS.push(...[
  {
    "team": "Blackburn",
    "name": "Jim Beglin",
    "from": "Leeds",
    "date": "1990-12-01",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Leeds_United_A.F.C._season"
  },
  {
    "team": "Stoke",
    "name": "Vince Hilaire",
    "from": "Leeds",
    "date": "1990-11-01",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Leeds_United_A.F.C._season"
  },
  {
    "team": "Bolton",
    "name": "Sammy Lee",
    "from": "Southampton",
    "date": "1990-10",
    "source": "https://en.wikipedia.org/wiki/1990%E2%80%9391_Southampton_F.C._season"
  }
]);
// Dated roster evidence; not an opening-day appearance or proof of registration.
const FOOTBALLDATABASE_ROSTER_EVIDENCE=[
  {
    "team": "Arsenal",
    "name": "Kwame Ampadu",
    "role": "M",
    "arrival": "1988-07-01",
    "departure": "1990-10-31",
    "source": "https://www.footballdatabase.eu/en/club/team/31-arsenal/1990-1991",
    "confidence": "provisional: dated roster, not registration proof"
  },
  {
    "team": "Coventry",
    "name": "Keith Waugh",
    "role": "GK",
    "arrival": "1989-07-01",
    "departure": "1991-07-01",
    "source": "https://www.footballdatabase.eu/en/club/team/184-coventry/1990-1991",
    "confidence": "provisional: dated roster, not registration proof"
  },
  {
    "team": "Coventry",
    "name": "Martyn Booty",
    "role": "D",
    "arrival": "1989-05-30",
    "departure": "1993-10-07",
    "source": "https://www.footballdatabase.eu/en/club/team/184-coventry/1990-1991",
    "confidence": "provisional: dated roster, not registration proof"
  },
  {
    "team": "Luton",
    "name": "Andy Petterson",
    "role": "GK",
    "arrival": "1989-01-01",
    "departure": "1993-03-01",
    "source": "https://www.footballdatabase.eu/en/club/team/281-luton_town/1990-1991",
    "confidence": "provisional: dated roster, not registration proof"
  }
];
function openingDayCandidate(team,entry){
 if(!entry)return null;
 const excluded=new Set([...OPENING_DAY_TRANSFERS.filter(t=>t.to===team).map(t=>t.name),...OPENING_DAY_LATE_ARRIVALS.filter(t=>t.team===team).map(t=>t.name)]);
 const evidence=OPENING_DAY_EVIDENCE[team];
 const confirmed=new Set(evidence?.names||[]);
 const players=Object.fromEntries(Object.entries(entry.players).map(([role,names])=>[role,[...new Set([...names.filter(name=>!excluded.has(name)||confirmed.has(name)),...(OPENING_DAY_ADDITIONS[team]?.[role]||[])])]]));
 return {...entry,players};
}
function historicalSquad(team,division){
 const entry=openingDayCandidate(team,HISTORICAL_STARTERS[team]);if(!entry)return null;
 const key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const archive=SQUAD_TEMPLATES[team]||[];
 const players=Object.entries(entry.players).flatMap(([role,names])=>names.map(name=>{
  const old=archive.find(p=>key(p.name)===key(name));
  const skill=old?.skill??12;
  return {name,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'historical candidate',historicalSource:entry.source,...(OPENING_DAY_EVIDENCE[team]?.names.includes(name)?{openingDaySource:OPENING_DAY_SUPPLEMENT[team]?.includes(name)?OPENING_DAY_SUPPLEMENT_SOURCE:OPENING_DAY_EVIDENCE[team].source}: {})};
 }));
 players.forEach((p,i)=>p.id=team+':'+i);autoPickXI(players);return players;
}
// Squads from before the 1990/91 research import. New careers no longer use them; they stay for
// the research comparison tools and for any club missing from OPENING_SQUADS.
function legacySquad(team,division){
  const historical=historicalSquad(team,division);if(historical)return historical;
  const seen=new Set(), players=[];
  for(const p of SQUAD_TEMPLATES[team]||[]){
    const key=p.name.trim().toLowerCase();
    if(seen.has(key)||!ROLE_NAMES[p.role]||(p.role==='GK'&&players.filter(q=>q.role==='GK').length>=MAX_KEEPERS))continue;
    seen.add(key);
    players.push({...p,selected:false,source:'recovered',id:team+':'+players.length});
  }
  // Do not invent historical identities. Missing or duplicate slots get labelled fictional reserves.
  const reserve=(role)=>{
    const count=players.filter(p=>p.role===role).length+1, skill=division===1?11:division===2?9:division===3?7:6;
    players.push({name:'Academy '+ROLE_NAMES[role].toLowerCase()+' '+count,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'fictional reserve',id:team+':'+players.length});
  };
  for(const [role,count] of Object.entries(XI_FORMATION))while(players.filter(p=>p.role===role).length<count)reserve(role);
  while(players.filter(p=>p.role==='GK').length<MIN_KEEPERS)reserve('GK');
  while(players.length>20){const i=players.findLastIndex(p=>p.role!=='GK'&&players.filter(q=>q.role===p.role).length>XI_FORMATION[p.role]);if(i<0)break;players.splice(i,1);}
  while(players.length<20){const role=Object.keys(SQUAD_TARGET).find(r=>players.filter(p=>p.role===r).length<SQUAD_TARGET[r])||'M';reserve(role);}
  players.forEach((p,i)=>p.id=team+':'+i);
  autoPickXI(players);
  return players;
}
