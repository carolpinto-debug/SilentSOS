/**
 * A small, dependency-free information-retrieval engine: TF-IDF term
 * weighting + cosine similarity ranking. Lets a person type a free-text
 * description of what's happening ("he's clutching his chest and sweating")
 * and get back the first-aid conditions that best match, with the actual
 * matched terms shown - instead of forcing them to already know the right
 * label to tap.
 *
 * This mirrors the classic scikit-learn TfidfVectorizer + cosine_similarity
 * approach, reimplemented in plain JS so the whole app stays a single
 * Node/React stack with no Python runtime dependency.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'and', 'or', 'but', 'if', 'of', 'at', 'by', 'for', 'with', 'about',
  'to', 'from', 'in', 'on', 'not', 'no', 'so', 'has', 'have', 'had',
  'he', 'she', 'it', 'they', 'them', 'his', 'her', 'their', 'i', 'my',
  'me', 'you', 'your', 'this', 'that', 'these', 'those', 'am',
]);

// A small query-expansion dictionary: appends related terms for common
// informal phrasing before vectorizing, so wording variance doesn't break
// retrieval as easily. Loosely modeled on classic IR query expansion.
const SYNONYMS = {
  heart: 'cardiac', attack: 'cardiac', clutching: 'cardiac chest',
  fit: 'seizure', fits: 'seizure', shaking: 'seizure convulsion', convulsing: 'seizure',
  cant: 'cannot', breathe: 'breathing', wheeze: 'wheezing asthma', wheezing: 'asthma breathing',
  faint: 'unconscious fainting', fainted: 'unconscious', passedout: 'unconscious', collapsed: 'unconscious',
  sugar: 'diabetic glucose', shaky: 'diabetic seizure',
  sting: 'allergy allergic anaphylaxis', swelling: 'allergy anaphylaxis', hives: 'allergy anaphylaxis',
  burnt: 'burns', scalded: 'burns', scald: 'burns',
  bleeding: 'bleed wound cut', cut: 'bleed wound', gash: 'bleed wound',
  choke: 'choking', chocking: 'choking',
  fracture: 'fracture broken bone', broken: 'fracture', snap: 'fracture', numbness: 'stroke',
  slurred: 'stroke speech', drooping: 'stroke face',
};

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !STOP_WORDS.has(t));
}

function expand(text) {
  const tokens = tokenize(text);
  const extra = [];
  for (const t of tokens) {
    if (SYNONYMS[t]) extra.push(SYNONYMS[t]);
  }
  return `${text} ${extra.join(' ')}`;
}

class TextIndex {
  /**
   * @param {Array<{id: string, text: string}>} docs - id + searchable text
   */
  constructor(docs) {
    this.docIds = docs.map((d) => d.id);
    const tokenizedDocs = docs.map((d) => tokenize(expand(d.text)));

    // Build vocabulary + document frequency
    const df = new Map();
    for (const tokens of tokenizedDocs) {
      for (const term of new Set(tokens)) {
        df.set(term, (df.get(term) || 0) + 1);
      }
    }
    this.vocabulary = [...df.keys()];
    this.vocabIndex = new Map(this.vocabulary.map((term, i) => [term, i]));

    const N = docs.length;
    this.idf = new Map();
    for (const [term, freq] of df.entries()) {
      // smoothed idf, always positive
      this.idf.set(term, Math.log((1 + N) / (1 + freq)) + 1);
    }

    this.docVectors = tokenizedDocs.map((tokens) => this._vectorize(tokens));
    this.docTermSets = tokenizedDocs.map((tokens) => new Set(tokens));
  }

  _vectorize(tokens) {
    const termCounts = new Map();
    for (const t of tokens) {
      termCounts.set(t, (termCounts.get(t) || 0) + 1);
    }
    const vec = new Map();
    for (const [term, count] of termCounts.entries()) {
      const idf = this.idf.get(term);
      if (idf === undefined) continue; // out-of-vocabulary term
      // sublinear TF scaling (1 + log(count)), matching sklearn's sublinear_tf
      const tf = 1 + Math.log(count);
      vec.set(term, tf * idf);
    }
    // L2 normalize
    let norm = 0;
    for (const v of vec.values()) norm += v * v;
    norm = Math.sqrt(norm) || 1;
    for (const [term, v] of vec.entries()) vec.set(term, v / norm);
    return vec;
  }

  static cosine(vecA, vecB) {
    const [small, large] = vecA.size < vecB.size ? [vecA, vecB] : [vecB, vecA];
    let dot = 0;
    for (const [term, val] of small.entries()) {
      const other = large.get(term);
      if (other !== undefined) dot += val * other;
    }
    return dot; // both vectors are already L2-normalized
  }

  /**
   * @returns {Array<{id, score, matchedTerms}>} ranked, best first
   */
  search(query, k = 3) {
    if (!query || !query.trim()) return [];
    const qTokens = tokenize(expand(query));
    if (qTokens.length === 0) return [];
    const qVec = this._vectorize(qTokens);
    const qTermSet = new Set(qTokens.filter((t) => this.vocabIndex.has(t)));

    const scored = this.docIds.map((id, i) => {
      const score = TextIndex.cosine(qVec, this.docVectors[i]);
      const matchedTerms = [...qTermSet].filter((t) => this.docTermSets[i].has(t)).sort();
      return { id, score: Math.round(score * 10000) / 10000, matchedTerms };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, k);
  }
}

module.exports = { TextIndex, tokenize, expand, SYNONYMS };
