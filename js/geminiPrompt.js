import { SIGNS, SHODASHVARGA_DEFS } from './constants.js';
import { getDignity } from './shodashvarga.js';
import { formatLifeEventsForPrompt } from './lifeEvents.js';

const VARGA_LABELS = {
  D2: 'D2 Hora',
  D3: 'D3 Drekkana',
  D4: 'D4 Chaturthamsha',
  D7: 'D7 Saptamsha',
  D9: 'D9 Navamsha',
  D10: 'D10 Dashamsha',
  D12: 'D12 Dwadashamsha',
  D16: 'D16 Shodashamsha',
  D20: 'D20 Vimshamsha',
  D24: 'D24 Chaturvimshamsha',
  D30: 'D30 Trimshamsha',
  D60: 'D60 Shashtiamsha'
};

const FAVORABLE_DIGNITIES = new Set([
  'Exalted (Uchcha)',
  'Moolatrikona',
  'Own Sign (Swakshetra)',
  'Friend (Mitra)'
]);

export const PROMPT_PRESETS = [
  {
    id: 'general',
    title: '🌟 Comprehensive Life & Destiny',
    question: 'Give a clear, grounded reading of this chart: core personality and temperament, major life strengths and recurring challenges, career and financial trajectory, key relationship dynamics, and what the current period highlights.'
  },
  {
    id: 'career',
    title: '💼 Career, Wealth & Status (D10)',
    question: 'What kind of work, leadership style, and career paths best suit this chart? Evaluate earning capacity, long-term financial stability, recognition/status, and any notable career inflection points ahead.'
  },
  {
    id: 'marriage',
    title: '❤️ Marriage & Relationships (D9)',
    question: 'What does this chart indicate about marriage and long-term partnership? Cover relationship patterns, likely timing windows, spouse temperament and compatibility dynamics, and what supports lasting marital harmony.'
  },
  {
    id: 'health',
    title: '🩺 Health & Vitality (Ayur-Jyotish)',
    question: 'What are the core constitutional strengths and physical or mental health vulnerabilities in this chart? Highlight any sensitive periods ahead and practical lifestyle habits that support long-term vitality.'
  },
  {
    id: 'dasha',
    title: '⏳ Current Dasha & Transit Timing',
    question: 'What major themes, opportunities, and tests are unfolding in the current Dasha and transit periods over the next 1–2 years, and how should I best navigate them?'
  },
  {
    id: 'remedies',
    title: '🌿 Remedies (Upayas) & Balance',
    question: 'Where does this chart show structural strain or imbalance, and what practical, grounded remedies (Upayas), daily habits, or cautions would be most appropriate—and why?'
  },
  {
    id: 'spiritual',
    title: '🕉️ Spiritual Path & Karma (D20 & D60)',
    question: 'What are the deeper karmic themes, inner lessons, and spiritual inclinations shown in this chart, and what practices or mindset best support inner growth?'
  },
  {
    id: 'custom',
    title: '✍️ Custom Question',
    question: ''
  }
];

const PRESET_CONFIG = {
  general: {
    vargas: ['D2', 'D4', 'D7', 'D9', 'D10', 'D12'],
    sections: {
      panchanga: true,
      shadbala: true,
      bhavabala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  career: {
    vargas: ['D2', 'D9', 'D10'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  marriage: {
    vargas: ['D7', 'D9'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  health: {
    vargas: ['D9', 'D30'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  dasha: {
    vargas: ['D9', 'D10'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: false,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: true
    }
  },
  remedies: {
    vargas: ['D9', 'D30'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: true,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  spiritual: {
    vargas: ['D9', 'D20', 'D60'],
    sections: {
      panchanga: true,
      shadbala: true,
      bhavabala: false,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
  },
  custom: {
    vargas: ['D9', 'D10'],
    sections: {
      panchanga: false,
      shadbala: true,
      bhavabala: false,
      sav: true,
      yogini: true,
      transits: true,
      drishti: true,
      yogas: false,
      lifeEvents: false
    }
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
  birthTime = '',
  birthPlace = '',
  lifeEvents = null,
  planets,
  shodashvarga,
  ashtakavarga,
  dasha,
  yoginiDasha = null,
  yogas,
  transits = null,
  upcomingTransits = null,
  panchanga = null,
  drishti = null,
  shadbala = null,
  bhavabala = null,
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
        bhavabala: true,
        sav: true,
        yogini: true,
        transits: true,
        drishti: true,
        yogas: true,
        lifeEvents: true
      }
    : { ...cfg.sections, ...(sections || {}) };

  const vargaCols = isComprehensive
    ? ['D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D30', 'D60']
    : cfg.vargas;

  const finalQuestion = selectedPresetId === 'custom' && customQuestion.trim()
    ? customQuestion.trim()
    : (preset.question || 'Analyze this chart.');

  let text = `# VEDIC ASTROLOGY (JYOTISH) CHART DATA\n\n`;
  if (clientName) {
    const genderTag = gender ? ` (${gender.charAt(0).toUpperCase() + gender.slice(1)})` : '';
    text += `**Native:** ${clientName}${genderTag}\n`;
  }
  const birthMeta = [birthDate, birthTime, birthPlace].map(v => (v || '').toString().trim()).filter(Boolean);
  if (birthMeta.length > 0) {
    text += `**Birth Details:** ${birthMeta.join(' | ')}\n`;
  }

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
    text += `| Planet | ${headers.join(' | ')} | Favorable (16) |\n`;
    text += `|---|${vargaCols.map(() => '---').join('|')}|---|\n`;
    for (const p of planets) {
      const vRow = shodashvarga.matrix.find(r => r.key === p.key);
      if (!vRow) continue;
      const cells = vargaCols.map(v => {
        const sId = vRow.vargas[v];
        return sId && SIGNS[sId - 1] ? SIGNS[sId - 1].name : '-';
      });
      let favCount = '-';
      if (p.key !== 'ASC') {
        let count = 0;
        for (const def of SHODASHVARGA_DEFS) {
          const sId = vRow.vargas[def.code];
          if (sId && FAVORABLE_DIGNITIES.has(getDignity(p.key, sId).label)) {
            count++;
          }
        }
        favCount = `${count}/16`;
      }
      text += `| ${p.name} | ${cells.join(' | ')} | ${favCount} |\n`;
    }
  }

  // Ashtakavarga (SAV) - pure numerical distribution
  if (activeSections.sav && ashtakavarga) {
    text += `\n## SARVASHTAKAVARGA (SAV)\n`;
    text += `- **Total:** ${ashtakavarga.totalSAV} / 337\n`;
    text += `- **By House:** ${ashtakavarga.savByHouse.map(h => `H${h.house} ${h.signName.substring(0, 3)}: ${h.points}`).join(' | ')}\n`;
  }

  // Dasha Timeline (purely periods & rulers)
  if (dasha || (activeSections.yogini && yoginiDasha)) {
    text += `\n## DASHA TIMELINE\n`;
    if (dasha) {
      text += `### Vimshottari Dasha (Birth Balance: ${dasha.balanceText})\n`;
      if (dasha.currentRunning) {
        const cr = dasha.currentRunning;
        text += `- **Active:** **${cr.md} MD** (${cr.mdSpan}) › **${cr.ad} AD** (${cr.adSpan}) › **${cr.pd} PD** (${cr.startStr} to ${cr.endStr}, ${cr.progressPct}%)\n`;
        if (cr.chidraStatus) {
          text += `- **Dasha Chidra:** ${cr.chidraStatus.phase}\n`;
        }
      }
      const hasNestedAntars = dasha.mahadashas && dasha.mahadashas.some(md => md.antardashas && md.antardashas.length > 0);
      if (hasNestedAntars) {
        text += `- **Mahadashas & Antardashas:**\n`;
        for (const md of dasha.mahadashas) {
          const ads = (md.antardashas || []).filter(ad => !ad.isPreNatal);
          if (ads.length === 0) continue;
          const adStr = ads.map(ad => `${ad.lord} (${ad.startStr}–${ad.endStr})`).join(' | ');
          text += `  - **${md.lord} MD (${md.startStr}–${md.endStr}):** ${adStr}\n`;
        }
        const cr = dasha.currentRunning;
        const activeMd = cr
          ? (dasha.mahadashas.find(md => `${md.startStr} → ${md.endStr}` === cr.mdSpan) || dasha.mahadashas.find(md => md.lord === cr.md))
          : dasha.mahadashas[0];
        if (activeMd && activeMd.antardashas) {
          const adsWithPds = activeMd.antardashas.filter(ad => !ad.isPreNatal && ad.pratyantars && ad.pratyantars.length > 0);
          if (adsWithPds.length > 0) {
            text += `- **Pratyantardashas (${activeMd.lord} MD):**\n`;
            for (const ad of adsWithPds) {
              const pds = ad.pratyantars.filter(pd => !pd.isPreNatal);
              if (pds.length === 0) continue;
              const pdStr = pds.map(pd => `${pd.lord} (${pd.startStr}–${pd.endStr})`).join(' | ');
              text += `  - **${ad.lord} AD:** ${pdStr}\n`;
            }
          }
        }
      } else {
        const mdLimit = isComprehensive ? 5 : 3;
        const upcoming = dasha.mahadashas.slice(0, mdLimit).map(md => `${md.lord} (${md.startStr}–${md.endStr})`).join(' | ');
        text += `- **Sequence:** ${upcoming}\n`;
      }
    }

    if (activeSections.yogini && yoginiDasha && yoginiDasha.currentRunning) {
      const ycr = yoginiDasha.currentRunning;
      text += `\n### Yogini Dasha (Cycle ${ycr.cycle})\n`;
      text += `- **Active:** **${ycr.mdName}** (Lord: ${ycr.mdLord}) [${ycr.mdSpan}] › **${ycr.adName}** (Lord: ${ycr.adLord}) [${ycr.adSpan}] (${ycr.progressPct}%)\n`;
    }
  }

  // Gochar Transits (purely positional + SAV bindus)
  if (activeSections.transits && transits && transits.transitSummary) {
    text += `\n## CURRENT TRANSITS (GOCHAR)\n`;
    text += `| Planet | Sign & Degree | From Lagna | From Moon | SAV Bindus |\n`;
    text += `|---|---|---|---|---|\n`;
    for (const tp of transits.transitSummary) {
      const retro = tp.isRetro ? ' [R]' : '';
      text += `| ${tp.name}${retro} | ${tp.signName} ${tp.dmsFormatted} | H${tp.houseFromLagna} | H${tp.houseFromMoon} | ${tp.savPoints} |\n`;
    }
    if (upcomingTransits && upcomingTransits.length > 0) {
      const fmtPt = (e, includeDate = false) => {
        const savStr = e.savPoints !== null && e.savPoints !== undefined ? `, SAV ${e.savPoints}` : '';
        const base = `${e.signName} (H${e.houseFromLagna}/M${e.houseFromMoon}${savStr})`;
        return includeDate ? `${base} on ${e.date}` : base;
      };
      text += `\n### Upcoming 12 Months Gochar (Sign Ingresses & Stations)\n`;
      for (const ut of upcomingTransits) {
        const parts = [fmtPt(ut.initial, false), ...ut.ingresses.map(ing => fmtPt(ing, true))];
        const stationStr = ut.stations && ut.stations.length > 0
          ? ` | Stations: ${ut.stations.map(s => `[${s.motion}] ${s.date}`).join(', ')}`
          : '';
        text += `- **${ut.name}:** ${parts.join(' → ')}${stationStr}\n`;
      }
    }
  }

  // Parashari Drishti (compact)
  if (activeSections.drishti && drishti) {
    text += formatCompactDrishti(drishti);
  }

  // Shadbala (purely numerical strength ratios & ranks)
  if (activeSections.shadbala && shadbala && shadbala.planets && shadbala.planets.length > 0) {
    text += `\n## SHADBALA\n`;
    text += `| Planet | Total Rupas | Req Rupas | Ratio | Rank |\n`;
    text += `|---|---|---|---|---|\n`;
    for (const p of shadbala.planets) {
      text += `| ${p.name} | ${p.totalRupas.toFixed(2)} | ${p.requiredRupas.toFixed(1)} | ${p.ratioPercent}% | #${p.rank} |\n`;
    }
  }

  // Bhavabala (purely numerical house strengths & ranks)
  if (activeSections.bhavabala && bhavabala && bhavabala.houses && bhavabala.houses.length > 0) {
    text += `\n## BHAVABALA\n`;
    text += bhavabala.houses
      .map(h => `H${h.house} ${h.signName.substring(0, 3)}: ${h.totalRupas.toFixed(2)}R (#${h.rank})`)
      .join(' | ') + `\n`;
  }

  // Detected Yogas (structural names & planets only)
  if (activeSections.yogas) {
    text += `\n## DETECTED YOGAS\n`;
    if (yogas && yogas.length > 0) {
      const yogaList = isComprehensive ? yogas : yogas.slice(0, 12);
      for (const y of yogaList) {
        const planetsTag = y.planets && y.planets.length > 0 ? ` [${y.planets.join(', ')}]` : '';
        text += `- **${y.name}**${planetsTag}\n`;
      }
      if (!isComprehensive && yogas.length > 12) {
        text += `- *(${yogas.length - 12} additional formations omitted in Focused mode)*\n`;
      }
    } else {
      text += `- None detected.\n`;
    }
  }

  // Historical Life Events (optional)
  if (activeSections.lifeEvents && lifeEvents && lifeEvents.length > 0) {
    text += formatLifeEventsForPrompt(lifeEvents, planets, dasha, ashtakavarga, birthDate);
  }

  // Question only
  text += `\n---\n`;
  text += `## QUESTION\n`;
  text += `"${finalQuestion}"\n`;

  return text;
}
