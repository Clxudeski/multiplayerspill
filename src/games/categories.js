'use strict';

const { pick } = require('../util');

// Kategorier brukt i Siste svar vinner.
const CATEGORIES = [
  'Dyr',
  'Land',
  'Mat',
  'Ting du finner på skolen',
  'Land i Europa',
  'Land utenfor Europa',
  'Norske byer og tettsteder',
  'Frukt og grønnsaker',
  'Ting du finner i et klasserom',
  'Ting du finner på et kjøkken',
  'Yrker',
  'Sporter',
  'Fotballag',
  'Klesplagg',
  'Ting som er røde',
  'Ting som er blå',
  'Matretter',
  'Godteri og snacks',
  'Kjente artister eller band',
  'Bilmerker',
  'Fag på skolen',
  'Instrumenter',
  'Kroppsdeler',
  'Ting du tar med på hyttetur',
  'Apper og nettsider',
  'Dataspill',
  'Filmer eller serier',
  'Fugler',
  'Ting som lager lyd',
  'Ord som rimer på «sol»',
  'Ting du finner i havet',
  'Superhelter og skurker',
  'Ord på engelsk som brukes på norsk',
  'Drikker',
  'Verktøy',
  'Hobbyer',
  'Ting i et badeværelse',
  'Hovedsteder',
];

function pickCategory(used) {
  const available = CATEGORIES.filter((c) => !used.has(c));
  const category = pick(available.length ? available : CATEGORIES);
  used.add(category);
  return category;
}

module.exports = { CATEGORIES, pickCategory };
