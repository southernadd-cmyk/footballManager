'use strict';
// Circa-1990 scenario. Original recovered database is preserved byte-for-byte in fm-data.js.
// Club membership: 1990/91 final tables (not the archive's mixed 1989/90 list).
// https://whywebother.com/seasons/1990-91/
// The historical names and ratings in the archive are provisional, not a verified census.
const DIVS = {
  1: ['Arsenal','Aston Villa','Chelsea','Coventry','Crystal Palace','Derby','Everton','Leeds','Liverpool','Luton','Man City','Man Utd','Norwich','Nottm Forest','QPR','Sheffield Utd','Southampton','Sunderland','Tottenham','Wimbledon'],
  2: ['Barnsley','Blackburn','Brighton','Bristol City','Bristol Rovers','Charlton','Hull','Ipswich','Leicester','Middlesbrough','Millwall','Newcastle','Notts County','Oldham','Oxford','Plymouth','Port Vale','Portsmouth','Sheffield Wed','Swindon','Watford','West Brom','West Ham','Wolves'],
  3: ['Birmingham','Bolton','Bournemouth','Bradford City','Brentford','Bury','Cambridge','Chester','Crewe','Exeter','Fulham','Grimsby','Huddersfield','Leyton Orient','Mansfield','Preston','Reading','Rotherham','Shrewsbury','Southend','Stoke','Swansea','Tranmere','Wigan'],
  4: ['Aldershot','Blackpool','Burnley','Cardiff','Carlisle','Chesterfield','Darlington','Doncaster','Gillingham','Halifax','Hartlepool','Hereford','Lincoln','Maidstone','Northampton','Peterborough','Rochdale','Scarborough','Scunthorpe','Stockport','Torquay','Walsall','Wrexham','York']
};
const ROLE_NAMES={GK:'Goalkeeper',D:'Defender',M:'Midfielder',A:'Attacker'};
const FORMATIONS={'4-4-2':{GK:1,D:4,M:4,A:2},'4-3-3':{GK:1,D:4,M:3,A:3},'5-3-2':{GK:1,D:5,M:3,A:2},'3-5-2':{GK:1,D:3,M:5,A:2},'4-5-1':{GK:1,D:4,M:5,A:1},'4-2-4':{GK:1,D:4,M:2,A:4}};
const XI_FORMATION=FORMATIONS['4-4-2'];
function formationCounts(name){return Object.hasOwn(FORMATIONS,name)?FORMATIONS[name]:XI_FORMATION;}
function eligiblePlayer(p){return p.energy>0&&!p.injured&&!(p.injuryMatches>0)&&!(p.suspension>0);}
function formationAvailable(players,name){return Object.entries(formationCounts(name)).every(([role,count])=>players.filter(p=>p.role===role&&eligiblePlayer(p)).length>=count);}
function formationValid(players,name){return validXI(players)&&Object.entries(formationCounts(name)).every(([role,count])=>players.filter(p=>p.selected&&p.role===role).length===count);}
function pickFormation(players,name){if(!formationAvailable(players,name))return false;players.forEach(p=>p.selected=false);for(const [role,count] of Object.entries(formationCounts(name)))players.filter(p=>p.role===role&&eligiblePlayer(p)).sort((a,b)=>b.skill*b.energy-a.skill*a.energy||b.skill-a.skill).slice(0,count).forEach(p=>p.selected=true);return formationValid(players,name);}
const SQUAD_TARGET={GK:2,D:6,M:6,A:6};
const MIN_KEEPERS=2, MAX_KEEPERS=3;
// Abstract match-week receipts (gate share and other income), game-balance estimates. Division 1 was raised
// from £85k in FM14 so a 24-man top-flight squad can roughly break even (see docs/FM14-SQUAD-MONEY.md).
const ERA_INCOME={1:100000,2:34000,3:12000,4:4200};
const ERA_RENT={1:5000,2:2000,3:750,4:300};
function marketValue(role,skill,division){return Math.max(1000,Math.round(VALUE_SCALE[role][division]*skill/20/100)*100);}
function weeklyWage(player,division){const r=WAGES_PER_WEEK[division];return Math.round((r.min+(r.max-r.min)*(Math.max(1,Math.min(20,player.skill))-1)/19)/10)*10;}
function clubFinance(players,division){const wages=players.reduce((s,p)=>s+weeklyWage(p,division),0),rent=ERA_RENT[division],income=ERA_INCOME[division];return {wages,rent,income,net:income-wages-rent};}

// FM14 squad and money rules. Provisional game-balance figures, documented in docs/FM14-SQUAD-MONEY.md.
const MAX_SQUAD=24,MIN_SQUAD_AFTER_SALE=16,PAYOFF_WEEKS=10,SALE_SHARE=.85;
const PRIZE_TOP={1:500000,2:200000,3:80000,4:30000}; // champions' prize, falling evenly to nothing for last place
function isTemporary(p){return !!(p.temporary||p.disciplinaryCover||p.source==='academy');}
// Releasing pays up the contract (ten weeks' wages); temporary academy players leave for free.
function releaseCost(p,division){return isTemporary(p)?0:weeklyWage(p,division)*PAYOFF_WEEKS;}
// Another club pays 85% of value. Temporary academy players have no transfer value.
function saleValue(p,division){return isTemporary(p)?0:Math.round((p.value||marketValue(p.role,p.skill,division))*SALE_SHARE/100)*100;}
function prizeMoney(position,total,division){return total>1?Math.round(PRIZE_TOP[division]*(total-position)/(total-1)/1000)*1000:0;}
function promotionBonus(newDivision){return PRIZE_TOP[newDivision]/2;}
// Why a player may not leave: the squad must keep 16 players, two keepers and enough players to fill a formation.
function leaveBlock(players,p){
 const rest=players.filter(q=>q!==p),count=r=>rest.filter(q=>q.role===r).length;
 if(rest.length<MIN_SQUAD_AFTER_SALE)return 'The squad cannot drop below '+MIN_SQUAD_AFTER_SALE+' players';
 if(p.role==='GK'&&count('GK')<MIN_KEEPERS)return 'You need at least two goalkeepers';
 if(!Object.values(FORMATIONS).some(f=>Object.entries(f).every(([r,n])=>count(r)>=n)))return 'No formation could be filled without him';
 return null;
}
function squadExcess(players){return {players:Math.max(0,players.length-MAX_SQUAD),keepers:Math.max(0,players.filter(p=>p.role==='GK').length-MAX_KEEPERS)};}
// Suggested order to leave: spare keepers when over the keeper limit, then temporary academy players, then the least skilled.
function leaveOrder(players,division){
 const extraKeepers=squadExcess(players).keepers>0;
 return players.filter(p=>!leaveBlock(players,p)).sort((a,b)=>(extraKeepers?Number(b.role==='GK')-Number(a.role==='GK'):0)||Number(isTemporary(b))-Number(isTemporary(a))||a.skill-b.skill||releaseCost(a,division)-releaseCost(b,division));
}
// Players the registration trim would release, in order, without changing the squad.
function trimPlan(players,division){
 const left=[...players],out=[];
 while(squadExcess(left).players||squadExcess(left).keepers){const p=leaveOrder(left,division)[0];if(!p)break;out.push(p);left.splice(left.indexOf(p),1);}
 return out;
}
// Emergency academy cover leaves once the regular squad can fill a formation again.
function coverNoLongerNeeded(players){
 const regulars=players.filter(p=>!p.disciplinaryCover);
 if(!Object.keys(FORMATIONS).some(f=>formationAvailable(regulars,f)))return [];
 return players.filter(p=>p.disciplinaryCover&&!p.selected);
}
// Independently compiled historical starting-roster candidates; not a complete registration census.
// See docs/FM12B1-ROSTERS.md for evidence and exclusions.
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

// Opening 1990/91 squads (fm-squads.js): every reviewed real player, unchanged, plus temporary
// academy players only where a club needs them. Academy players are fictional and always labelled:
// source 'academy', temporary:true. They are generated from the data, so a later import that adds
// real players automatically leaves fewer of them in new careers. Existing saves keep their squads.
const SQUAD_CUTOFF='1990-08-25';
// Two keepers, enough of each role for every formation (4-2-4 included) plus one spare for an injury
// or ban, and at least 20 players in all.
const ACADEMY_COVER=Object.fromEntries(['GK','D','M','A'].map(r=>[r,Math.max(...Object.values(FORMATIONS).map(f=>f[r]))+1]));
const MIN_SQUAD=20;
const ACADEMY_SKILL={1:10,2:8,3:5,4:4};
const ACADEMY_FIRST=['Lee','Darren','Craig','Wayne','Jason','Gary','Paul','Mark','Stuart','Neil','Dean','Carl','Scott','Kevin','Martin','Andrew','Simon','Richard','Jamie','Steven','Matthew','Ian','Robert','Christopher','Daniel','Anthony','Michael','Shaun','Glen','Ross','Gavin','Barry','Colin','Stephen','Nicky','Adrian','Damian','Jonathan','Marcus','Tony','Philip','Alan','Graham','Russell','Kieran','Ryan','Liam','Danny','Jody','Trevor'];
const ACADEMY_LAST=['Hargreaves','Whitlock','Pennington','Ashworth','Brindley','Catterall','Dunmore','Fairclough','Gatenby','Holroyd','Ingleby','Kershaw','Lomax','Marland','Netherwood','Oddie','Pickering','Ramsbottom','Sowerby','Tattersall','Underwood','Varley','Wadsworth','Yeadon','Aspinall','Birtwistle','Coupland','Dewhurst','Eccleston','Fenwick','Greenhalgh','Haworth','Illingworth','Jowett','Kitchener','Lightfoot','Mottram','Nuttall','Ormerod','Pilling','Rawcliffe','Shuttleworth','Thistlethwaite','Uttley','Walmsley','Bramall','Clegg','Dransfield','Earnshaw','Foulds','Gledhill','Hepworth','Kenworthy','Lumb','Midgley','Normington','Oldroyd','Pashley','Riley','Stansfield','Thewlis','Wainwright','Battersby','Calvert','Driffield','Entwistle','Fawcett','Grimshaw','Horsfall','Jagger','Lister','Marsden','Pollard','Roebuck','Sugden','Townend','Whiteley','Ackroyd','Brearley','Crowther'];
const squadHash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0;return h;};
let realNames=null;
// A fictional academy player never shares a name with a researched player anywhere in the league,
// or with anyone already in the squad.
function academyPlayer(team,division,role,players,tag){
  realNames??=new Set(Object.values(typeof OPENING_SQUADS==='undefined'?{}:OPENING_SQUADS).flat().map(r=>r[1].toLowerCase()));
  const taken=new Set(players.map(p=>p.name.toLowerCase()));
  let n=0,name,h;
  do{h=squadHash(team+'|'+tag+'|'+n++);name=ACADEMY_FIRST[h%ACADEMY_FIRST.length]+' '+ACADEMY_LAST[(h>>>8)%ACADEMY_LAST.length];}while(realNames.has(name.toLowerCase())||taken.has(name.toLowerCase()));
  // Born between 26 August 1970 and 25 August 1974: aged 16 to 19 at the cut-off.
  const born=new Date(Date.UTC(1970,7,26)+((h>>>3)%1460)*86400000),age=1990-born.getUTCFullYear()-(born.toISOString().slice(5,10)>SQUAD_CUTOFF.slice(5)?1:0);
  const skill=Math.max(2,ACADEMY_SKILL[division]+(h>>>16)%3-1);
  return {id:team+':academy:'+tag,name,role,dateOfBirth:born.toISOString().slice(0,10),age,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'academy',temporary:true};
}
function padAcademy(team,division,players){
  let n=0;const count=r=>players.filter(p=>p.role===r).length;
  for(const [role,need] of Object.entries(ACADEMY_COVER))while(count(role)<need)players.push(academyPlayer(team,division,role,players,role+(++n)));
  const order=['M','D','A','M','D','GK'];let i=0;
  while(players.length<MIN_SQUAD){const role=order[i++%order.length];players.push(academyPlayer(team,division,role,players,role+(++n)));}
  return players;
}
function makeSquad(team,division){
  const rows=typeof OPENING_SQUADS==='undefined'?null:OPENING_SQUADS[team];
  if(!rows)return legacySquad(team,division);
  const players=rows.map(([id,name,role,dateOfBirth,skill,secondary,rated])=>({id:'h:'+id,name,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'historical',...(dateOfBirth?{dateOfBirth}:{}),...(secondary?{secondaryRoles:secondary.split('')}:{}),ratingSource:rated?'earlier game rating':'estimate'}));
  padAcademy(team,division,players);
  autoPickXI(players);
  return players;
}
function autoPickXI(players){
  players.forEach(p=>p.selected=false);
  const fit=players.filter(eligiblePlayer).sort((a,b)=>(b.skill*b.energy-a.skill*a.energy)||b.skill-a.skill);
  for(const [role,count] of Object.entries(XI_FORMATION))fit.filter(p=>p.role===role).slice(0,count).forEach(p=>p.selected=true);
  for(const p of fit)if(players.filter(q=>q.selected).length<11&&!p.selected&&p.role!=='GK')p.selected=true;
  return validXI(players);
}
function validXI(players){
  const xi=players.filter(p=>p.selected);
  return xi.length===11&&xi.every(eligiblePlayer)&&xi.filter(p=>p.role==='GK').length===1&&['D','M','A'].every(r=>xi.some(p=>p.role===r));
}
function strength(players,role){return players.filter(p=>p.selected&&p.role===role).reduce((s,p)=>s+p.skill*(0.5+p.energy/40),0);}
function leagueRows(teams){return teams.map(name=>({name,p:0,w:0,d:0,l:0,f:0,a:0,pts:0}));}
function fixtures(teams,legs=2){
  if(teams.length%2)throw Error('Even club count required');
  const ring=teams.slice(),rounds=[];
  for(let day=0;day<teams.length-1;day++){
    const pairs=[];
    for(let i=0;i<ring.length/2;i++){const pair=[ring[i],ring[ring.length-1-i]];if(legs!==1&&(i===0?day%2:i%2))pair.reverse();pairs.push(pair);}
    rounds.push(pairs);
    ring.splice(1,0,ring.pop());
  }
  return legs===1?rounds:rounds.concat(rounds.map(round=>round.map(([home,away])=>[away,home])));
}
function updateLeagueRow(row,gf,ga){row.p++;row.f+=gf;row.a+=ga;if(gf>ga){row.w++;row.pts+=3;}else if(gf===ga){row.d++;row.pts++;}else row.l++;}
function swapDivisionClub(divisions,team,from,to){
  if(from===to)return;
  const index=divisions[from].indexOf(team),other=divisions[to][divisions[to].length-1];
  if(index<0||!other)throw Error('Invalid division membership');
  divisions[from][index]=other;
  divisions[to][divisions[to].length-1]=team;
}

const TACTIC_OPTIONS={
 style:{label:'Playing style',choices:{balanced:['Balanced','No extra risk or protection'],attacking:['Attacking','More attacking threat, less defensive cover'],defensive:['Defensive','More defensive cover, less attacking threat']}},
 length:{label:'Passing length',choices:{mixed:['Mixed','Balanced distribution'],short:['Short','Uses midfield strength to build attacks; vulnerable against stronger midfields'],long:['Long','Bypasses midfield pressure; relies more on forwards']}},
 height:{label:'Passing height',choices:{mixed:['Mixed','Balanced delivery'],ground:['Ground','Rewards skilful midfielders; less effective with weak midfield play'],high:['High','Rewards a strong forward line; less effective with weak forwards']}},
 marking:{label:'Marking',choices:{zonal:['Zonal','Maintains defensive shape without extra fatigue'],man:['Man-to-man','More defensive pressure with extra energy cost']}}
};
const DEFAULT_TACTICS={style:'balanced',length:'mixed',height:'mixed',marking:'zonal'};
function normalizeTactics(input){const out={...DEFAULT_TACTICS};for(const k of Object.keys(out))if(typeof input?.[k]==='string'&&Object.hasOwn(TACTIC_OPTIONS[k].choices,input[k]))out[k]=input[k];return out;}
function tacticalStrength(attack,midfield,defence,opp,input){
 const t=normalizeTactics(input);
 const ratio=(a,b)=>(a-b)/Math.max(1,a+b);
 let a=attack+midfield*.4,d=defence+midfield*.4;
 if(t.style==='attacking'){a*=1.18;d*=.85;}else if(t.style==='defensive'){a*=.85;d*=1.18;}
 if(t.length==='short')a*=1+.22*ratio(midfield,opp.midfield);
 else if(t.length==='long')a*=1+.22*ratio(opp.midfield,midfield)+.12*ratio(attack,opp.defence);
 if(t.height==='ground')a*=1+.14*ratio(midfield,opp.midfield);
 else if(t.height==='high')a*=1+.14*ratio(attack,opp.defence);
 if(t.marking==='man')d*=1.12;
 return {attack:a,defence:d,extraEnergy:t.marking==='man'?1:0};
}
function tacticalSummary(input){const t=normalizeTactics(input);return Object.keys(TACTIC_OPTIONS).map(k=>TACTIC_OPTIONS[k].choices[t[k]][0]).join(' · ');}
// FM13F: computer-managed clubs set up from their own squad and the fixture. A few clubs
// carry a playing identity widely reported for 1990-91; these are game profiles, not records.
const CLUB_STYLE_PROFILES={Wimbledon:{length:'long',height:'high',marking:'man'},Liverpool:{length:'short',height:'ground'},'Nottm Forest':{length:'short',height:'ground'}};
function squadLines(players){
 const best=(role,n)=>players.filter(p=>p.role===role&&eligiblePlayer(p)).map(p=>p.skill).sort((a,b)=>b-a).slice(0,n);
 const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
 const attack=avg(best('A',2)),midfield=avg(best('M',4)),defence=avg(best('D',4));
 return {attack,midfield,defence,level:(attack+midfield+defence)/3};
}
// context.opponent: the other side's squadLines level; context.home: whether this club is at home.
function clubSetup(name,players,context={}){
 const l=squadLines(players),profile=CLUB_STYLE_PROFILES[name]||{};
 // Forwards are usually rated about half a point above midfield, so measure from there.
 const lean=l.attack-l.midfield-0.5;
 const gap=Number.isFinite(context.opponent)?l.level-context.opponent:0;
 const style=gap<=-1.5?'defensive':gap>=1.5&&context.home?'attacking':'balanced';
 const tactics=normalizeTactics({style,length:profile.length||(lean>=0.8?'long':lean<=-0.8?'short':'mixed'),height:profile.height||(lean>=0.5?'high':lean<=-0.5?'ground':'mixed'),marking:profile.marking||(l.defence-l.midfield>=0.6?'man':'zonal')});
 // Most sides play 4-4-2; outmatched sides pack midfield or add a sweeper.
 let formation='4-4-2';
 if(style==='defensive')formation=l.defence>=l.midfield+0.5?'5-3-2':'4-5-1';
 if(!formationAvailable(players,formation))formation='4-4-2';
 return {formation,tactics};
}
function setupSummary(setup){return setup.formation+' · '+tacticalSummary(setup.tactics);}

const CUP_NAMES={fa:'FA Cup',league:'League Cup'};
function cupShuffle(items,rng=Math.random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cupRoundLabel(count){return count===2?'Final':count===4?'Semi-final':count===8?'Quarter-final':count===16?'Round of 16':count===32?'Round of 32':count===64?'Round of 64':'Preliminary round';}
function drawCup(teams,rng=Math.random){
 const shuffled=cupShuffle(teams,rng),target=2**Math.floor(Math.log2(teams.length)),ties=teams.length===target?teams.length/2:teams.length-target;
 return {label:cupRoundLabel(teams.length),pairs:Array.from({length:ties},(_,i)=>shuffled.slice(i*2,i*2+2)),byes:shuffled.slice(ties*2)};
}
function newCups(divisions,rng=Math.random){return Object.fromEntries(Object.keys(CUP_NAMES).map(k=>[k,{round:drawCup(Object.values(divisions).flat(),rng),history:[],winner:null}]));}
function advanceCup(cup,player,goals,against,rng=Math.random,divisions=DIVS){
 if(cup.winner||!cup.round)return null;
 const round=cup.round,playerPair=round.pairs.find(p=>p.includes(player));
 if(playerPair&&(!Number.isInteger(goals)||!Number.isInteger(against)||goals<0||against<0))throw Error('Cup result required');
 const results=round.pairs.map(([home,away])=>{
 const isPlayer=home===player||away===player;
 const simulated=isPlayer?null:computerResult(home,away,divisions,rng);
 const h=isPlayer?(home===player?goals:against):simulated.home,a=isPlayer?(home===player?against:goals):simulated.away;
 const winner=h>a?home:a>h?away:rng()<.5?home:away;
 return {home,away,h,a,winner,penalties:h===a};
 });
 const survivors=round.byes.concat(results.map(r=>r.winner));
 cup.history.push({label:round.label,results,byes:round.byes.slice()});
 if(survivors.length===1){cup.winner=survivors[0];cup.round=null;}else cup.round=drawCup(survivors,rng);
 return results.find(r=>r.home===player||r.away===player)||null;
}
function cupDates(length,key){const start=key==='league'?1:6;return Array.from({length:7},(_,i)=>Math.min(length,start+Math.floor(i*(length-start)/7)));}

 // Provisional gameplay sanctions, not a verified 1990-91 FA disciplinary tariff.
 function settleDiscipline(players,events=[]){
  for(const p of players){
   p.yellowCards=Number.isSafeInteger(p.yellowCards)&&p.yellowCards>=0?p.yellowCards:0;
   p.redCards=Number.isSafeInteger(p.redCards)&&p.redCards>=0?p.redCards:0;
   p.suspension=Math.max(0,(Number.isSafeInteger(p.suspension)?p.suspension:0)-1);
  }
  const seen=new Set();
  for(const e of events){
   if(e.side!=='my'||!['yellow_card','red_card'].includes(e.kind)||seen.has(e.id))continue;
   seen.add(e.id);
   const p=players.find(p=>p.id===e.actorId);if(!p)continue;
   if(e.kind==='yellow_card'){p.yellowCards++;if(p.yellowCards%5===0)p.suspension=Math.max(p.suspension,1);}
   else{p.redCards++;p.suspension=Math.max(p.suspension,e.outcome==='serious_foul_play'?3:1);}
  }
  players.forEach(p=>{if(p.suspension>0)p.selected=false;});
 }
 // Emergency academy cover prevents a ban from making the career impossible.
 function disciplinaryCover(players,team,division){
  if(Object.keys(FORMATIONS).some(f=>Object.entries(formationCounts(f)).every(([role,count])=>players.filter(p=>p.role===role&&!(p.suspension>0)&&!(p.injuryMatches>0)).length>=count)))return 0;
  let added=0;
  for(const [role,count] of Object.entries(XI_FORMATION)){
   while(players.filter(p=>p.role===role&&!(p.suspension>0)&&!(p.injuryMatches>0)).length<count){
    let i=1;while(players.some(p=>p.id===team+':academy:cover'+i))i++;
    players.push({...academyPlayer(team,division,role,players,'cover'+i),disciplinaryCover:true});added++;
   }
  }
  return added;
 }

 // Recovery measured in completed competitive fixtures; provisional gameplay durations.
 function settleInjuries(players,events=[]){
  for(const p of players){
   p.injuryMatches=Math.max(0,(Number.isSafeInteger(p.injuryMatches)?p.injuryMatches:0)-1);
   p.injured=p.energy<=0||p.injuryMatches>0;
  }
  for(const e of events){
   if(e.side!=='my'||e.kind!=='injury')continue;
   const p=players.find(p=>p.id===e.actorId);if(!p)continue;
   const duration=e.outcome==='forced'?4:e.outcome==='minor'?2:0;
   p.injuryMatches=Math.max(p.injuryMatches,duration);
   if(duration)p.injured=true;
  }
  players.forEach(p=>{if(p.injured)p.selected=false;});
 }

// Match-week recovery approximation: ordinary league weeks allow more rest than
// additional midweek cup fixtures. Energy remains on the existing integer 0–20 scale.
function recoverFitness(player,workload,congested=false){
 const start=Math.max(0,Math.min(20,Number.isFinite(player.energy)?player.energy:0));
 const load=Math.max(0,Number.isFinite(workload)?workload:0);
 const cost=Math.ceil(load*2);
 const recovery=congested?2:4;
 // Rested players recover faster; a low-energy player benefits from reduced workload.
 const bonus=load===0?2:0;
 return Math.min(20,Math.max(0,start-cost)+recovery+bonus);
}

// Lightweight background result simulation. Keep the career's actual match engine
// for the managed club; do not run 45 full spatial matches per league round.
function computerProfile(team,divisions=DIVS){
 const division=Number(Object.keys(divisions).find(d=>divisions[d].includes(team)))||4;
 const squad=clubSquadFor(team,division);
 pickFormation(squad,'4-4-2');
 const average=role=>{const p=squad.filter(q=>q.selected&&q.role===role);return p.reduce((sum,q)=>sum+q.skill*(.5+q.energy/40),0)/Math.max(1,p.length);};
 return {attack:.65*average('A')+.35*average('M'),defence:.65*average('D')+.35*average('GK')};
}
function computerExpectedGoals(home,away){
 const clamp=x=>Math.max(.15,Math.min(4.5,x));
 return {home:clamp(1.62*Math.exp((home.attack-away.defence)/10)),away:clamp(0.94*Math.exp((away.attack-home.defence)/10))};
}
function poissonGoals(lambda,rng=Math.random){
 const limit=Math.exp(-lambda);let product=1,k=0;
 do{product*=Math.max(0,Math.min(1,rng()));k++;}while(product>limit&&k<16);
 return k-1;
}
// Shared scoring component allows correlated scores and more draws without
// changing the expected total. Keep independent components non-negative.
function computerScore(xg,rng=Math.random){
 const shared=Math.min(.25,xg.home*.3,xg.away*.3);
 const common=poissonGoals(shared,rng);
 return {home:common+poissonGoals(xg.home-shared,rng),away:common+poissonGoals(xg.away-shared,rng)};
}
function computerResult(home,away,divisions=DIVS,rng=Math.random){
 return computerScore(computerExpectedGoals(computerProfile(home,divisions),computerProfile(away,divisions)),rng);
}

// ── FM15 living league ──────────────────────────────────────────────────────
// Every club keeps its own squad in the save, so transfers move players and squads change between seasons.
// Compact rows: [id, name, role, dateOfBirth, skill, flags, secondaryRoles]; flags 'a' temporary academy, 'y' youth graduate.
// Provisional game-balance rules, documented in docs/FM15-LIVING-LEAGUE.md.
function packPlayer(p){return [p.id,p.name,p.role,p.dateOfBirth||'',p.skill,(p.temporary||p.source==='academy'?'a':'')+(p.source==='youth'?'y':''),(p.secondaryRoles||[]).join('')];}
function unpackSquad(rows,division){
 const players=rows.map(([id,name,role,dob,skill,flags,sec])=>({id,name,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,
  source:flags.includes('a')?'academy':flags.includes('y')?'youth':'historical',...(flags.includes('a')?{temporary:true}:{}),...(dob?{dateOfBirth:dob}:{}),...(sec?{secondaryRoles:sec.split('')}:{})}));
 autoPickXI(players);return players;
}
function newLeagueRegister(divisions,managed){const reg={};for(const [d,teams] of Object.entries(divisions))for(const t of teams)if(t!==managed)reg[t]=makeSquad(t,+d).map(packPlayer);return reg;}
// The career points this at its register; research tools and tests fall back to the opening squads.
let squadSource=null;
function useSquadSource(fn){squadSource=fn||null;}
function clubSquadFor(team,division){return squadSource?squadSource(team,division):makeSquad(team,division);}
function divisionOf(divisions,team){return Number(Object.keys(divisions).find(d=>divisions[d].includes(team)))||null;}
// Take a player out of a computer club, keeping its academy cover; returns the player or null.
function registerTake(reg,divisions,team,id){
 const rows=reg[team];if(!rows)return null;const i=rows.findIndex(r=>r[0]===id);if(i<0)return null;
 const [row]=rows.splice(i,1),division=divisionOf(divisions,team)||4,players=unpackSquad(rows,division);
 padAcademy(team,division,players);reg[team]=players.map(packPlayer);return row;
}
// A player you sell joins the club in your division with room and the fewest players in his position.
function registerBuyer(reg,divisions,division,managed,role){
 return divisions[division].filter(t=>t!==managed&&reg[t]&&reg[t].length<MAX_SQUAD).sort((a,b)=>reg[a].filter(r=>r[2]===role).length-reg[b].filter(r=>r[2]===role).length||reg[a].length-reg[b].length||(a<b?-1:1))[0]||null;
}

// Ages are taken on each season's registration cut-off, 25 August.
function seasonCutoff(season){return (1989+season)+SQUAD_CUTOFF.slice(4);}
function ageOn(dob,date){if(!dob)return null;let a=+date.slice(0,4)-+dob.slice(0,4);if(dob.slice(5)>date.slice(5))a--;return a;}
const unit=t=>(squadHash(t)%10000)/10000;
// Young players improve, peak years hold, and players decline from 30. Deterministic per player and season.
function developedSkill(p,age,season){
 const r=unit(p.id+'|dev|'+season);let d=0;
 if(age<=20)d=r<.4?1:r<.55?2:0;else if(age<=23)d=r<.35?1:r>.92?-1:0;else if(age<=29)d=r<.1?1:r>.85?-1:0;else if(age<=32)d=r<.55?-1:r>.95?-2:0;else d=r<.5?-1:-2;
 return Math.max(1,Math.min(20,p.skill+d));
}
// Retirement from 33, certain at 37. Temporary academy players never retire.
function retires(p,age,season){if(p.temporary||p.source==='academy'||age===null||age<33)return false;if(age>=37)return true;return unit(p.id+'|retire|'+season)<[.15,.3,.5,.7][age-33];}
// Youth graduates: aged 16 or 17 at the new cut-off, permanent members of the squad.
function youthPlayer(team,division,role,players,season,n){
 const base=academyPlayer(team,division,role,players,'y'+season+'-'+n),cut=seasonCutoff(season),h=squadHash(team+'|youth|'+season+'|'+n);
 const born=new Date(Date.UTC(+cut.slice(0,4)-18,7,26)+(h%730)*86400000).toISOString().slice(0,10);
 const skill=Math.max(2,ACADEMY_SKILL[division]+h%3);
 return {...base,id:team+':youth:'+season+':'+n,dateOfBirth:born,age:ageOn(born,cut),skill,value:marketValue(role,skill,division),source:'youth',temporary:undefined};
}
// One club's summer: everyone ages a year, develops or declines, some retire, two youths join.
// `season` is the season about to start. Returns who retired and who joined.
function ageSquad(team,division,players,season){
 const cut=seasonCutoff(season),retired=[],joined=[];
 for(const p of [...players]){
  const age=ageOn(p.dateOfBirth,cut);
  if(retires(p,age,season)){players.splice(players.indexOf(p),1);retired.push(p);continue;}
  if(age!==null){p.skill=developedSkill(p,age,season);p.age=age;}
  p.value=marketValue(p.role,p.skill,division);
 }
 const need=['GK','D','M','A'].sort((a,b)=>players.filter(p=>p.role===a).length/SQUAD_TARGET[a]-players.filter(p=>p.role===b).length/SQUAD_TARGET[b]);
 for(let n=0;n<2;n++){const y=youthPlayer(team,division,need[n],players,season,n+1);delete y.temporary;players.push(y);joined.push(y);}
 return {retired,joined};
}
// Seeded random numbers, so a season-end preview and the applied season agree.
function seededRng(seed){let a=squadHash(String(seed));return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// A whole computer-only division season, for the divisions the manager is not in.
function simulateDivision(teams,divisions,seed){
 const rows=new Map(leagueRows(teams).map(r=>[r.name,r])),rng=seededRng(seed),profiles=new Map(teams.map(t=>[t,computerProfile(t,divisions)]));
 for(const round of fixtures(teams,2))for(const [home,away] of round){const g=computerScore(computerExpectedGoals(profiles.get(home),profiles.get(away)),rng);updateLeagueRow(rows.get(home),g.home,g.away);updateLeagueRow(rows.get(away),g.away,g.home);}
 return [...rows.values()];
}
// Two up and two down between every pair of divisions; each division's list is kept alphabetical.
function promoteRelegate(divisions,order){
 const next=Object.fromEntries(Object.entries(divisions).map(([d,t])=>[d,[...t]]));
 for(const d of [1,2,3]){const down=order[d].slice(-2),up=order[d+1].slice(0,2);next[d]=next[d].filter(t=>!down.includes(t)).concat(up);next[d+1]=next[d+1].filter(t=>!up.includes(t)).concat(down);}
 for(const d of Object.keys(next))next[d].sort((a,b)=>a<b?-1:a>b?1:0);
 return next;
}

// ── FM17 manager's information ──────────────────────────────────────────────
// Results, other scores, form and scorers. Kept compact: the season's records clear at season end.
const FORM_LENGTH=5,SCORER_WEIGHT={A:6,M:2.5,D:.7,GK:0};
// Who scored a computer club's goal: forwards most often, better players more often. Provisional.
function pickScorer(players,rng=Math.random){
 const pool=players.filter(p=>p.selected&&SCORER_WEIGHT[p.role]>0),list=pool.length?pool:players.filter(p=>p.role!=='GK');
 if(!list.length)return null;
 const weight=p=>SCORER_WEIGHT[p.role]*Math.max(1,p.skill);let r=rng()*list.reduce((s,p)=>s+weight(p),0);
 for(const p of list){r-=weight(p);if(r<=0)return p;}
 return list.at(-1);
}
function addGoals(scorers,team,names){for(const name of names){const club=scorers[team]??={};club[name]=(club[name]||0)+1;}}
function topScorers(scorers={},limit=10){
 return Object.entries(scorers).flatMap(([team,list])=>Object.entries(list).map(([name,goals])=>({name,team,goals})))
  .sort((a,b)=>b.goals-a.goals||(a.name<b.name?-1:a.name>b.name?1:0)).slice(0,limit);
}
function addForm(form,team,gf,ga){form[team]=((form[team]||'')+(gf>ga?'W':gf===ga?'D':'L')).slice(-FORM_LENGTH);}
function formWords(form=''){return form?form.split('').map(c=>({W:'won',D:'drawn',L:'lost'})[c]).join(', '):'no league matches yet';}
// A scorer list read aloud or shown: "Gall 2, Hathaway".
function scorerText(names=[]){
 const counts=new Map();for(const n of names)counts.set(n,(counts.get(n)||0)+1);
 return [...counts].map(([n,c])=>c>1?n+' '+c:n).join(', ');
}

// ── FM18 transfer market ────────────────────────────────────────────────────
// A fixed shortlist each match week from your division and the ones either side, priced by the selling
// club, which can accept, counter or refuse. Provisional game-balance figures, docs/FM18-TRANSFER-MARKET.md.
const SHORTLIST_SIZE=6,STARTER_PREMIUM=1.25,BID_SHARES=[1,.85,.7];
function shortlistKey(season,matchDay){return season+':'+matchDay;}
function askingPrice(p,sellerDivision){return Math.max(1000,Math.round(marketValue(p.role,p.skill,sellerDivision)*(p.selected?STARTER_PREMIUM:1)/500)*500);}
// Players worth a look: near your eleven's level, never temporary, and only those their club can spare.
function marketShortlist({team,division,divisions,players,season,matchDay,squadOf}){
 const rng=seededRng('market|'+team+'|'+shortlistKey(season,matchDay)),taken=new Set(players.map(p=>p.name.toLowerCase()));
 const xi=players.filter(p=>p.selected),level=xi.length?xi.reduce((s,p)=>s+p.skill,0)/xi.length:10;
 const pool=[division-1,division,division+1].filter(d=>divisions[d]).flatMap(d=>divisions[d].filter(t=>t!==team).flatMap(t=>{
  const squad=squadOf(t,d);return squad.filter(p=>!isTemporary(p)&&!taken.has(p.name.toLowerCase())&&!leaveBlock(squad,p)).map(p=>({p,team:t,division:d}));}));
 const near=(c,w)=>c.p.skill>=level-w&&c.p.skill<=level+w+2,chosen=[];
 const take=list=>{const left=list.filter(c=>!chosen.includes(c));if(left.length)chosen.push(left[Math.floor(rng()*left.length)]);};
 // One of each position first, then the best of the rest, widening the search when a position is thin.
 for(const role of ['GK','D','M','A']){const r=pool.filter(c=>c.p.role===role);take(r.filter(c=>near(c,2)).length?r.filter(c=>near(c,2)):r.filter(c=>near(c,5)).length?r.filter(c=>near(c,5)):r);}
 while(chosen.length<SHORTLIST_SIZE&&chosen.length<pool.length){const w=pool.filter(c=>near(c,2));take(w.filter(c=>!chosen.includes(c)).length?w:pool);}
 return chosen.map(({p,team:club,division:d})=>({id:p.id,name:p.name,role:p.role,skill:p.skill,...(p.dateOfBirth?{dateOfBirth:p.dateOfBirth}:{}),secondaryRoles:p.secondaryRoles||[],
  team:club,division:d,starter:!!p.selected,asking:askingPrice(p,d)}));
}
// The selling club's answer. Deterministic for a given week, player and offer, so asking again changes nothing.
function sellerResponse(entry,offer,key){
 if(offer>=entry.asking)return {answer:'accept'};
 const share=offer/entry.asking;
 if(share<.7)return {answer:'refuse'};
 const r=seededRng('bid|'+key+'|'+entry.id+'|'+offer)(),accept=(share-.7)/.3*(entry.starter?.3:.55);
 if(r<accept)return {answer:'accept'};
 if(r<accept+.5)return {answer:'counter',price:Math.round((offer+entry.asking)/2/500)*500};
 return {answer:'refuse'};
}
