import { SIGNS } from './constants.js';
import { formatLifeEventsForPrompt } from './lifeEvents.js';

const VARGA_LABELS = {
  D6: 'D6 Shashthamsha',
  D9: 'D9 Navamsha',
  D10: 'D10 Dashamsha',
  D20: 'D20 Vimshamsha',
  D30: 'D30 Trimshamsha',
  D60: 'D60 Shashtiamsha'
};

export const PROMPT_PRESETS = [
  {
    id: 'general',
    title: '🌟 Comprehensive Life & Destiny',
    question: 'Provide a balanced Vedic Astrology (Jyotish) reading of this Kundali covering core temperament, career trajectory, financial stability, relationships, and key life themes.'
  },
  {
    id: 'career',
    title: '💼 Career, Wealth & Status (D10)',
    question: 'Analyze career direction, profession, status, and wealth potential. Integrate the 10th, 11th, and 2nd houses (from Lagna and Moon), D10 Dashamsha, Shadbala, and Ashtakavarga strength.'
  },
  {
    id: 'marriage',
    title: '❤️ Marriage & Relationships (D9)',
    question: 'Analyze marriage and long-term relationship prospects. Examine the 7th house, 7th lord, Venus/Jupiter, D9 Navamsha, likely timing windows, and relationship dynamics.'
  },
  {
    id: 'health',
    title: '🩺 Health & Vitality (Ayur-Jyotish)',
    question: 'Evaluate constitutional vitality (Lagna, Lagna lord, Moon), potential health vulnerabilities across the 6th, 8th, and 12th houses, D30 Trimshamsha, and current Dasha/transit periods to watch.'
  },
  {
    id: 'dasha',
    title: '⏳ Current Dasha & Transit Timing',
    question: 'Analyze the active Vimshottari and Yogini Dashas alongside current Gochar transits (Saturn, Jupiter, Rahu–Ketu). What themes are ripening now and over the next 1–2 years?'
  },
  {
    id: 'remedies',
    title: '🌿 Remedies (Upayas) & Balance',
    question: 'Based on weak Shadbala planets, low-bindu Ashtakavarga houses, and current Dasha lords, suggest practical Vedic remedies (Upayas), lifestyle alignments, and any cautions.'
  },
  {
    id: 'spiritual',
    title: '🕉️ Spiritual Path & Karma (D20 & D60)',
    question: 'Explore the chart\'s deeper karmic patterns and spiritual inclinations using the Rahu–Ketu axis, 9th/12th houses, D20 Vimshamsha, and D60 Shashtiamsha.'
  },
  {
    id: 'custom',
    title: '✍️ Custom Question',
    question: ''
  }
];

const PRESET_CONFIG = {
  general: {
    vargas: ['D9', 'D10'],
    sections: {
      panchanga: true,
      shadbala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: true,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Core Chart Theme** (Lagna, Moon, dominant planetary strengths)',
      '2. **Key Life Areas** (Career, wealth, relationships, vitality)',
      '3. **Current Timing** (Active Dasha & major transits)',
      '4. **Practical Guidance** (Key focus areas and balanced next steps)'
    ]
  },
  career: {
    vargas: ['D9', 'D10'],
    sections: {
      panchanga: false,
      shadbala: true,
      sav: true,
      yogini: false,
      transits: false,
      drishti: true,
      yogas: true,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Vocational Profile** (10th house/lord, D10 Dashamsha, strongest planets)',
      '2. **Wealth & Growth Potential** (2nd/11th houses, SAV bindus, relevant yogas)',
      '3. **Timing & Transitions** (How current Dasha activates career houses)',
      '4. **Actionable Career Strategy**'
    ]
  },
  marriage: {
    vargas: ['D9'],
    sections: {
      panchanga: false,
      shadbala: false,
      sav: false,
      yogini: false,
      transits: false,
      drishti: true,
      yogas: true,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Relationship & 7th House Analysis** (7th house/lord, Venus/Jupiter)',
      '2. **D9 Navamsha Confirmation** (Dignity, 7th in D9, Vargottama status)',
      '3. **Timing & Harmony** (Active Dasha relevance and practical dynamics)'
    ]
  },
  health: {
    vargas: ['D9', 'D30'],
    sections: {
      panchanga: false,
      shadbala: true,
      sav: true,
      yogini: false,
      transits: true,
      drishti: false,
      yogas: false,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Constitutional Vitality** (Lagna, Lagna lord, Moon, Shadbala strengths/weaknesses)',
      '2. **Vulnerable Houses & Systems** (6th, 8th, 12th houses, low SAV houses, D30)',
      '3. **Sensitive Timing & Preventive Care** (Current Dasha, transits, lifestyle balance)'
    ]
  },
  dasha: {
    vargas: ['D9'],
    sections: {
      panchanga: false,
      shadbala: false,
      sav: true,
      yogini: true,
      transits: true,
      drishti: false,
      yogas: false,
      lifeEvents: true
    },
    responseStructure: [
      '1. **Active Dasha Synthesis** (Vimshottari MD/AD/PD + Yogini alignment)',
      '2. **Transit (Gochar) Overlay** (Saturn, Jupiter, Rahu–Ketu against natal Moon/Lagna & SAV)',
      '3. **1–2 Year Outlook & Priorities**'
    ]
  },
  remedies: {
    vargas: ['D9'],
    sections: {
      panchanga: false,
      shadbala: true,
      sav: true,
      yogini: false,
      transits: false,
      drishti: true,
      yogas: false,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Planetary & House Vulnerabilities** (Weak Shadbala, low SAV, afflictions)',
      '2. **Targeted Upayas** (Mantras, charity, behavioral/lifestyle alignments)',
      '3. **Gemstone & Caution Notes** (Only if clearly warranted, noting contraindications)'
    ]
  },
  spiritual: {
    vargas: ['D9', 'D20', 'D60'],
    sections: {
      panchanga: true,
      shadbala: false,
      sav: false,
      yogini: false,
      transits: false,
      drishti: false,
      yogas: true,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Karmic Axis & Dharma** (Rahu–Ketu, 9th/12th houses, Panchanga)',
      '2. **D20 & D60 Synthesis** (Spiritual inclinations and deeper karmic patterns)',
      '3. **Grounded Spiritual Practices**'
    ]
  },
  custom: {
    vargas: ['D9', 'D10'],
    sections: {
      panchanga: false,
      shadbala: false,
      sav: false,
      yogini: false,
      transits: false,
      drishti: false,
      yogas: false,
      lifeEvents: false
    },
    responseStructure: [
      '1. **Direct Answer** (Grounded in the relevant houses, lords, and divisional placements)',
      '2. **Timing & Key Nuances** (Dasha/transit relevance if applicable)'
    ]
  }
};

/**
 * Returns the default section visibility flags for a given preset.
 */
export function getPresetDefaultSections(presetId = 'general') {
  const cfg = PRESET_CONFIG[presetId] || PRESET_CONFIG.general;
  return { ...cfg.sections };
}

/**
 * Format Parashari Drishti compactly (grouped by aspecting planet).
 */
function formatCompactDrishti(drishti) {
  let out = `\n## PARASHARI ASPECTS (DRISHTI)\n`;
  if (drishti.mutualAspects && drishti.mutualAspects.length > 0) {
    out += `**Mutual Aspects:** ${drishti.mutualAspects.map(m => m.description).join('; ')}\n`;
  }
  if (drishti.aspectsOnPlanets && drishti.aspectsOnPlanets.length > 0) {
    const grouped = new Map();
    for (const ap of drishti.aspectsOnPlanets) {
      const key = `${ap.aspectingPlanet} (H${ap.fromHouse})`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(`${ap.aspectedPlanet} (H${ap.toHouse})`);
    }
    out += `**Planetary Aspects:**\n`;
    for (const [source, targets] of grouped.entries()) {
      out += `- **${source}** → ${targets.join(', ')}\n`;
    }
  }
  return out;
}

export function generateGeminiPrompt({
  clientName = '',
  birthDate = null,
  lifeEvents = null,
  planets,
  shodashvarga,
  ashtakavarga,
  dasha,
  yoginiDasha = null,
  yogas,
  transits = null,
  panchanga = null,
  drishti = null,
  shadbala = null,
  gender = 'male',
  selectedPresetId = 'general',
  customQuestion = '',
  promptMode = 'focused',
  sections = null
}) {
  const lagna = planets.find(p => p.key === 'ASC');
  const moon = planets.find(p => p.key === 'Moon');
  const lagnaSignId = lagna ? lagna.signId : 1;

  const preset = PROMPT_PRESETS.find(p => p.id === selectedPresetId) || PROMPT_PRESETS[0];
  const cfg = PRESET_CONFIG[preset.id] || PRESET_CONFIG.general;
  const isComprehensive = promptMode === 'comprehensive';

  const activeSections = isComprehensive
    ? {
        panchanga: true,
        shadbala: true,
        sav: true,
        yogini: true,
        transits: true,
        drishti: true,
        yogas: true,
        lifeEvents: true
      }
    : { ...cfg.sections, ...(sections || {}) };

  const vargaCols = isComprehensive
    ? ['D9', 'D10', 'D20', 'D30', 'D60']
    : cfg.vargas;

  const finalQuestion = selectedPresetId === 'custom' && customQuestion.trim()
    ? customQuestion.trim()
    : (preset.question || 'Analyze this chart for the native\'s question.');

  let text = `# VEDIC ASTROLOGY (JYOTISH) CONSULTATION\n\n`;
  if (clientName) {
    const genderTag = gender ? ` (${gender.charAt(0).toUpperCase() + gender.slice(1)})` : '';
    text += `**Native:** ${clientName}${genderTag}\n`;
  }
  text += `Act as a Vedic Astrologer (Jyotishi) trained in classical Parashari principles (*Brihat Parashara Hora Shastra*, *Phaladeepika*). Base your analysis strictly on the verified calculations below.\n`;

  // Birth Panchanga (optional)
  if (activeSections.panchanga && panchanga) {
    text += `\n## BIRTH PANCHANGA\n`;
    text += `- **Tithi:** ${panchanga.tithi.name} (${panchanga.tithi.paksha}, #${panchanga.tithi.number}, ${panchanga.tithi.progressPct}% elapsed)\n`;
    text += `- **Vaara:** ${panchanga.vaara.name} (${panchanga.vaara.sanskrit}, Lord: ${panchanga.vaara.lord})\n`;
    text += `- **Janma Nakshatra:** ${panchanga.nakshatra.name} (Pada ${panchanga.nakshatra.pada}, Lord: ${panchanga.nakshatra.lord})\n`;
    text += `- **Nitya Yoga:** ${panchanga.yoga.name} | **Karana:** ${panchanga.karana.name}\n`;
  }

  // Core D1 Chart (always included)
  text += `\n## CORE CHART (D1 RASHI)\n`;
  text += `**Lagna:** ${lagna ? `${lagna.signName} (${lagna.signSanskrit}) ${lagna.dmsFormatted}, ${lagna.nakshatraName} Pada ${lagna.pada}` : 'Unknown'}\n`;
  text += `**Moon (Chandra):** ${moon ? `${moon.signName} (${moon.signSanskrit}) ${moon.dmsFormatted}, ${moon.nakshatraName} Pada ${moon.pada}` : 'Unknown'}\n\n`;

  text += `| Planet | Sign | Degree | Nakshatra (Pada) | House | Dignity | Motion |\n`;
  text += `|---|---|---|---|---|---|---|\n`;
  for (const p of planets) {
    const houseFromLagna = ((p.signId - lagnaSignId + 12) % 12) + 1;
    const vRow = shodashvarga.matrix.find(r => r.key === p.key);
    const dignity = vRow ? vRow.dignityD1.label : '-';
    const status = p.isRetro ? 'Retro [R]' : 'Direct';
    text += `| ${p.name} | ${p.signName} | ${p.dmsFormatted} | ${p.nakshatraName} (${p.pada}) | H${houseFromLagna} | ${dignity} | ${status} |\n`;
  }

  // Relevant Divisional Charts (without repeating D1)
  if (vargaCols.length > 0 && shodashvarga && shodashvarga.matrix) {
    text += `\n## DIVISIONAL CHARTS\n`;
    if (shodashvarga.vargottamaList && shodashvarga.vargottamaList.length > 0) {
      text += `- **Vargottama (D1 = D9):** ${shodashvarga.vargottamaList.join(', ')}\n\n`;
    }
    const headers = vargaCols.map(v => VARGA_LABELS[v] || v);
    text += `| Planet | ${headers.join(' | ')} |\n`;
    text += `|---|${vargaCols.map(() => '---').join('|')}|\n`;
    for (const p of planets) {
      const vRow = shodashvarga.matrix.find(r => r.key === p.key);
      if (!vRow) continue;
      const cells = vargaCols.map(v => {
        const sId = vRow.vargas[v];
        return sId && SIGNS[sId - 1] ? SIGNS[sId - 1].name : '-';
      });
      text += `| ${p.name} | ${cells.join(' | ')} |\n`;
    }
  }

  // Ashtakavarga (SAV)
  if (activeSections.sav && ashtakavarga) {
    text += `\n## SARVASHTAKAVARGA (SAV)\n`;
    text += `- **Total:** ${ashtakavarga.totalSAV} / 337 (Avg: 28/house) | **Strongest:** H${ashtakavarga.strongestHouse.house} (${ashtakavarga.strongestHouse.signName}, ${ashtakavarga.strongestHouse.points}) | **Weakest:** H${ashtakavarga.weakestHouse.house} (${ashtakavarga.weakestHouse.signName}, ${ashtakavarga.weakestHouse.points})\n`;
    text += `- **By House:** ${ashtakavarga.savByHouse.map(h => `H${h.house} ${h.signName.substring(0, 3)}: ${h.points}`).join(' | ')}\n`;
  }

  // Dasha Timeline (always include active Vimshottari; Yogini when enabled)
  if (dasha || (activeSections.yogini && yoginiDasha)) {
    text += `\n## DASHA TIMELINE\n`;
    if (dasha) {
      text += `### Vimshottari Dasha (Birth Balance: ${dasha.balanceText})\n`;
      if (dasha.currentRunning) {
        const cr = dasha.currentRunning;
        text += `- **Active:** **${cr.md} MD** (${cr.mdSpan}) › **${cr.ad} AD** (${cr.adSpan}) › **${cr.pd} PD** (${cr.startStr} to ${cr.endStr}, ${cr.progressPct}%)\n`;
        if (cr.chidraStatus) {
          text += `- **Dasha Chidra:** ${cr.chidraStatus.phase} (${cr.chidraStatus.description})\n`;
        }
        if (cr.sambandha) {
          text += `- **MD–AD Sambandha:** ${cr.sambandha.label} — ${cr.sambandha.description}\n`;
        }
        if (cr.specialWarning) {
          text += `- **Alert:** ${cr.specialWarning}\n`;
        }
      }
      const mdLimit = isComprehensive ? 5 : 3;
      const upcoming = dasha.mahadashas.slice(0, mdLimit).map(md => `${md.lord} (${md.startStr}–${md.endStr})`).join(' | ');
      text += `- **Sequence:** ${upcoming}\n`;
    }

    if (activeSections.yogini && yoginiDasha && yoginiDasha.currentRunning) {
      const ycr = yoginiDasha.currentRunning;
      text += `\n### Yogini Dasha (Cycle ${ycr.cycle})\n`;
      text += `- **Active:** **${ycr.mdName}** (${ycr.mdLord}, ${ycr.mdNature}) [${ycr.mdSpan}] › **${ycr.adName}** (${ycr.adLord}, ${ycr.adNature}) [${ycr.adSpan}] (${ycr.progressPct}%)\n`;
      if (isComprehensive && ycr.classicalReading) {
        text += `- **Classical Note:** "${ycr.classicalReading}"\n`;
      }
    }
  }

  // Gochar Transits
  if (activeSections.transits && transits && transits.transitSummary) {
    text += `\n## CURRENT TRANSITS (GOCHAR)\n`;
    if (transits.alerts && transits.alerts.length > 0) {
      for (const al of transits.alerts) {
        text += `- **${al.title}:** ${al.desc}\n`;
      }
      text += `\n`;
    }
    text += `| Planet | Sign & Degree | From Lagna | From Moon | SAV | Verdict |\n`;
    text += `|---|---|---|---|---|---|\n`;
    for (const tp of transits.transitSummary) {
      const retro = tp.isRetro ? ' [R]' : '';
      text += `| ${tp.name}${retro} | ${tp.signName} ${tp.dmsFormatted} | H${tp.houseFromLagna} | H${tp.houseFromMoon} | ${tp.savPoints} | ${tp.savVerdict} |\n`;
    }
  }

  // Parashari Drishti (compact)
  if (activeSections.drishti && drishti) {
    text += formatCompactDrishti(drishti);
  }

  // Shadbala
  if (activeSections.shadbala && shadbala && shadbala.planets && shadbala.planets.length > 0) {
    text += `\n## SHADBALA (PLANETARY STRENGTH)\n`;
    text += `| Planet | Rupas (Req) | Ratio | Rank | Verdict |\n`;
    text += `|---|---|---|---|---|\n`;
    for (const p of shadbala.planets) {
      text += `| ${p.name} | ${p.totalRupas.toFixed(2)} (${p.requiredRupas.toFixed(1)}) | ${p.ratioPercent}% | #${p.rank} | ${p.verdict} |\n`;
    }
  }

  // Detected Yogas
  if (activeSections.yogas) {
    text += `\n## DETECTED YOGAS\n`;
    if (yogas && yogas.length > 0) {
      const yogaList = isComprehensive ? yogas : yogas.slice(0, 12);
      for (const y of yogaList) {
        const strengthTag = y.strength ? ` (${y.strength})` : '';
        const planetsTag = y.planets && y.planets.length > 0 ? ` [${y.planets.join(', ')}]` : '';
        text += `- **${y.name}**${strengthTag}${planetsTag}: ${y.description}\n`;
      }
      if (!isComprehensive && yogas.length > 12) {
        text += `- *(${yogas.length - 12} additional minor yogas omitted in Focused mode)*\n`;
      }
    } else {
      text += `- No major classical yogas detected automatically.\n`;
    }
  }

  // Historical Life Events (for timing calibration / BTR)
  if (activeSections.lifeEvents && lifeEvents && lifeEvents.length > 0) {
    text += formatLifeEventsForPrompt(lifeEvents, planets, dasha, ashtakavarga, birthDate);
  }

  // Question & Tailored Response Format
  text += `\n---\n`;
  text += `## CONSULTATION QUESTION\n`;
  text += `"${finalQuestion}"\n\n`;
  text += `Please structure your response as:\n`;
  text += cfg.responseStructure.join('\n') + `\n`;

  return text;
}
