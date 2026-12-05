import assert from 'node:assert/strict';
import { PROMPT_PRESETS, generateGeminiPrompt, getPresetDefaultSections } from '../js/geminiPrompt.js';
import { parsePlanetaryInput } from '../js/parser.js';
import { calculateShodashvargaMatrix } from '../js/shodashvarga.js';
import { calculateAshtakavarga } from '../js/ashtakavarga.js';
import { calculateDrishti } from '../js/drishti.js';
import { calculateTransits, calculateUpcomingTransits } from '../js/ephemeris.js';
import { analyzeTransits } from '../js/transits.js';

const SAMPLE_TABLE = `
ASC  Gemini     09° 01' 55" Ardra       1
Sun  Pisces     00° 40' 34" Purvabhadra 4
Moon Aries      03° 17' 28" Ashvini     1
Mars Aquarius   12° 23' 13" Satabhisa   2
Merc Aquarius   03° 20' 21" Dhanishta   4
Jupt Libra      20° 32' 06" Vishakha    1 R
Venu Pisces     14° 31' 50" Uttarabhadra 4
Satn Aquarius   11° 38' 43" Satabhisa   2
Rahu Scorpio    03° 25' 58" Anuradha    1 R
Ketu Taurus     03° 25' 58" Krittika    3 R
`;

const planets = parsePlanetaryInput(SAMPLE_TABLE);
const shodashvarga = calculateShodashvargaMatrix(planets);
const ashtakavarga = calculateAshtakavarga(planets);
const drishti = calculateDrishti(planets);

const dasha = {
  balanceText: '6y 2m 10d of Ketu',
  currentRunning: {
    md: 'Jupiter',
    mdSpan: '2020–2036',
    ad: 'Saturn',
    adSpan: '2024–2027',
    pd: 'Mercury',
    startStr: '2026-08-01',
    endStr: '2026-12-15',
    progressPct: 75
  },
  mahadashas: [
    {
      lord: 'Jupiter',
      startStr: '2020-01-01',
      endStr: '2036-01-01',
      actualDurationYears: 16,
      antardashas: [
        {
          lord: 'Jupiter',
          startStr: '2020-01-01',
          endStr: '2022-02-19',
          pratyantars: [
            { lord: 'Jupiter', startStr: '2020-01-01', endStr: '2020-04-15' },
            { lord: 'Saturn', startStr: '2020-04-15', endStr: '2020-08-18' }
          ]
        },
        {
          lord: 'Saturn',
          startStr: '2022-02-19',
          endStr: '2024-09-01',
          pratyantars: [
            { lord: 'Saturn', startStr: '2022-02-19', endStr: '2022-07-12' }
          ]
        }
      ]
    },
    { lord: 'Saturn', startStr: '2036-01-01', endStr: '2055-01-01', actualDurationYears: 19, antardashas: [{ lord: 'Saturn', startStr: '2036-01-01', endStr: '2039-01-04' }] },
    { lord: 'Mercury', startStr: '2055-01-01', endStr: '2072-01-01', actualDurationYears: 17 },
    { lord: 'Ketu', startStr: '2072-01-01', endStr: '2079-01-01', actualDurationYears: 7 }
  ]
};

const yoginiDasha = {
  balanceText: '0y 3m 0d',
  currentRunning: {
    cycle: 1,
    mdName: 'Dhanya',
    mdLord: 'Jupiter',
    mdNature: 'Benefic',
    mdSpan: '2022–2025',
    adName: 'Bhadrika',
    adLord: 'Mercury',
    adNature: 'Benefic',
    adSpan: '2024–2025',
    progressPct: 50,
    classicalReading: 'Pre-baked reading should be omitted in focused mode.'
  }
};

const shadbala = {
  planets: [
    { name: 'Jupiter', totalRupas: 7.2, requiredRupas: 6.5, ratioPercent: 111, rank: 1, verdict: 'Strong' },
    { name: 'Moon', totalRupas: 5.1, requiredRupas: 6.0, ratioPercent: 85, rank: 7, verdict: 'Weak' }
  ]
};

const yogas = [
  { name: 'Gajakesari Yoga', strength: 'Strong', planets: ['Jupiter', 'Moon'], description: 'Jupiter in kendra from Moon.' }
];

const bhavabala = {
  houses: [
    { house: 1, signName: 'Gemini', totalRupas: 7.42, rank: 1 },
    { house: 2, signName: 'Cancer', totalRupas: 6.10, rank: 2 }
  ]
};

const transitSnap = calculateTransits(new Date('2026-12-04'));
const transits = analyzeTransits(planets, transitSnap.planets, ashtakavarga);
const t0 = Date.now();
const upcomingTransits = calculateUpcomingTransits(planets, ashtakavarga, new Date('2026-12-04'), 365);
const elapsedMs = Date.now() - t0;
console.log(`⏱️ calculateUpcomingTransits(365d) ran in ${elapsedMs}ms`);

const baseInput = {
  clientName: 'Test Native',
  birthDate: '1994-03-15',
  birthTime: '12:01',
  birthPlace: 'Bokaro Steel City, Jharkhand, India',
  planets,
  shodashvarga,
  ashtakavarga,
  dasha,
  yoginiDasha,
  yogas,
  transits,
  upcomingTransits,
  drishti,
  shadbala,
  bhavabala
};

// 1. Marriage preset is focused: D7 & D9 only, no D10/D60/SAV/Shadbala/Yogini
const marriagePrompt = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'marriage' });
assert.ok(marriagePrompt.includes('D7 Saptamsha'), 'Marriage prompt should include D7 Saptamsha');
assert.ok(marriagePrompt.includes('D9 Navamsha'), 'Marriage prompt should include D9 Navamsha');
assert.ok(marriagePrompt.includes('Favorable (16)'), 'Divisional table should include Favorable (16) varga count');
assert.ok(!marriagePrompt.includes('D10 Dashamsha'), 'Marriage prompt should omit D10 Dashamsha');
assert.ok(!marriagePrompt.includes('D60 Shashtiamsha'), 'Marriage prompt should omit D60 Shashtiamsha');
assert.ok(marriagePrompt.includes('SARVASHTAKAVARGA'), 'Marriage prompt should include SAV');
assert.ok(marriagePrompt.includes('SHADBALA'), 'Marriage prompt should include Shadbala');
assert.ok(marriagePrompt.includes('Yogini Dasha'), 'Marriage prompt should include Yogini Dasha');
assert.ok(!marriagePrompt.includes('| Planet | D1 Rashi |'), 'Divisional table should not repeat D1 Rashi');
assert.ok(!marriagePrompt.includes('Jaimini'), 'Should not claim Jaimini data when none is provided');
assert.ok(!marriagePrompt.includes('Please structure your response'), 'Should not prescribe response structure');
assert.ok(!marriagePrompt.includes('Act as a'), 'Should not include loaded persona instructions');

// 2. Spiritual preset includes D20 Vimshamsha and D60 Shashtiamsha
const spiritualPrompt = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'spiritual' });
assert.ok(spiritualPrompt.includes('D20 Vimshamsha'), 'Spiritual prompt should include D20 Vimshamsha');
assert.ok(spiritualPrompt.includes('D60 Shashtiamsha'), 'Spiritual prompt should include D60 Shashtiamsha');

// 3. Health preset includes D30 Trimshamsha and Shadbala
const healthPrompt = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'health' });
assert.ok(healthPrompt.includes('D30 Trimshamsha'), 'Health prompt should include D30 Trimshamsha');
assert.ok(healthPrompt.includes('SHADBALA'), 'Health prompt should include Shadbala');

// 4. Custom preset includes Shadbala by default, and respects section overrides
const customLean = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'custom', customQuestion: 'Will I move abroad?' });
assert.ok(customLean.includes('Will I move abroad?'));
assert.ok(customLean.includes('SHADBALA'));
assert.ok(!customLean.includes('DETECTED YOGAS'));

const customWithOverrides = generateGeminiPrompt({
  ...baseInput,
  selectedPresetId: 'custom',
  customQuestion: 'Will I move abroad?',
  sections: { ...getPresetDefaultSections('custom'), sav: false, shadbala: false }
});
assert.ok(!customWithOverrides.includes('SARVASHTAKAVARGA'));
assert.ok(!customWithOverrides.includes('SHADBALA'));

// 5. Focused mode omits pre-baked Yogini classical quote; comprehensive mode includes all sections
const dashaFocused = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'dasha', promptMode: 'focused' });
assert.ok(dashaFocused.includes('Yogini Dasha'));
assert.ok(!dashaFocused.includes('Pre-baked reading should be omitted'), 'Focused mode should omit pre-baked Yogini quote');

const generalFocused = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'general', promptMode: 'focused' });
assert.ok(!generalFocused.includes('DETECTED YOGAS'), 'Focused general prompt should omit DETECTED YOGAS by default');
assert.ok(generalFocused.includes('PARASHARI ASPECTS'), 'Focused general prompt should include Drishti by default');
assert.ok(!generalFocused.includes('**House Lords:**'), 'Should not include derived House Lords');
assert.ok(!generalFocused.includes('**Conjunctions:**'), 'Should not include derived Conjunctions');
assert.ok(generalFocused.includes('**Birth Details:** 1994-03-15 | 12:01 | Bokaro Steel City, Jharkhand, India'), 'Should include DOB, TOB, POB');
assert.ok(generalFocused.includes('**Mahadashas & Antardashas:**'), 'Should include all Mahadashas and Antardashas');
assert.ok(generalFocused.includes('**Pratyantardashas (Jupiter MD):**'), 'Should include Pratyantardashas for active MD');
assert.ok(generalFocused.includes('## BHAVABALA'), 'Should include BHAVABALA house strengths');
assert.ok(generalFocused.includes('### Upcoming 12 Months Gochar (Sign Ingresses & Stations)'), 'Should include 12-month Gochar section');
assert.ok(generalFocused.includes('**Jupiter:**'), 'Should include Jupiter 12-month Gochar');

const compPrompt = generateGeminiPrompt({ ...baseInput, selectedPresetId: 'general', promptMode: 'comprehensive' });
assert.ok(compPrompt.includes('D20 Vimshamsha'));
assert.ok(compPrompt.includes('D30 Trimshamsha'));
assert.ok(compPrompt.includes('SHADBALA'));
assert.ok(compPrompt.includes('DETECTED YOGAS'));
assert.ok(!compPrompt.includes('Pre-baked reading should be omitted'), 'Comprehensive mode should also omit pre-baked Yogini predictions');
assert.ok(!compPrompt.includes('Jupiter in kendra from Moon.'), 'Yoga descriptions/predictions should be omitted');

// 6. All presets render cleanly
for (const p of PROMPT_PRESETS) {
  const out = generateGeminiPrompt({ ...baseInput, selectedPresetId: p.id, customQuestion: 'Test' });
  assert.ok(out.length > 200, `Preset ${p.id} produced valid output`);
}

console.log('✅ All Gemini Prompt tests passed!');
