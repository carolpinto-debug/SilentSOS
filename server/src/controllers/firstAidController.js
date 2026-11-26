const db = require('../db/database');
const { HttpError } = require('../middleware/errorHandler');
const { TextIndex } = require('../utils/textSearch');

// Built once at startup from the seeded first_aid table (label + keywords).
// See utils/textSearch.js for how the TF-IDF + cosine ranking works.
let symptomIndex = null;
function getSymptomIndex() {
  if (!symptomIndex) {
    const rows = db.prepare('SELECT condition_key, label, keywords FROM first_aid').all();
    const docs = rows.map((r) => ({ id: r.condition_key, text: `${r.label} ${r.keywords}` }));
    symptomIndex = new TextIndex(docs);
  }
  return symptomIndex;
}

function serialize(row) {
  return {
    conditionKey: row.condition_key,
    label: row.label,
    steps: JSON.parse(row.steps || '[]'),
    warnings: JSON.parse(row.warnings || '[]'),
  };
}

function listConditions(req, res) {
  const rows = db.prepare('SELECT condition_key, label FROM first_aid ORDER BY id ASC').all();
  res.json({ conditions: rows.map((r) => ({ key: r.condition_key, label: r.label })) });
}

function getFirstAid(req, res) {
  const row = db
    .prepare('SELECT * FROM first_aid WHERE condition_key = ?')
    .get(req.params.conditionKey);
  if (!row) {
    throw new HttpError(404, 'No first-aid content for that condition.');
  }
  res.json({ firstAid: serialize(row) });
}

/**
 * Free-text symptom matcher: "she's clutching her chest and sweating" -> a
 * ranked list of first-aid conditions with a match score and the actual
 * matched terms, so a person (or a bystander) who doesn't know the right
 * label yet can still get to the right guidance. See utils/textSearch.js.
 */
function searchConditions(req, res) {
  const query = (req.query.q || req.body?.query || '').toString();
  const k = Math.min(parseInt(req.query.k || req.body?.k, 10) || 3, 10);

  if (!query.trim()) {
    throw new HttpError(400, 'Provide a description via ?q= or { "query": "..." }.');
  }

  const index = getSymptomIndex();
  const ranked = index.search(query, k);
  const byKey = new Map(
    db.prepare('SELECT * FROM first_aid').all().map((r) => [r.condition_key, r])
  );

  // These are retrieval scores, not probabilities. The conservative thresholds
  // are rule-based abstention guards, not a clinically calibrated probability.
  const best = ranked[0];
  const second = ranked[1];
  const margin = best ? best.score - (second?.score || 0) : 0;
  const confidentEnough = !!best && best.score >= 0.12 && (best.score >= 0.22 || margin >= 0.035);
  const results = ranked
    .filter((r) => r.score > 0 && confidentEnough)
    .map((r) => {
      const row = byKey.get(r.id);
      return {
        conditionKey: r.id,
        label: row ? row.label : r.id,
        score: r.score,
        matchedTerms: r.matchedTerms,
        steps: row ? JSON.parse(row.steps || '[]') : [],
      };
    });

  res.json({
    query, results,
    retrieval: {
      method: 'tfidf-keyword-synonym',
      confidence: confidentEnough ? (best.score >= 0.22 && margin >= 0.035 ? 'strong-match' : 'possible-match') : 'low-confidence',
      scoreIsProbability: false,
      abstained: !confidentEnough,
      guidance: confidentEnough
        ? 'This is information retrieval, not a diagnosis. Call local emergency services for severe, sudden, or life-threatening symptoms.'
        : 'No reliable match was found. Do not rely on a guessed result; contact emergency services or a qualified clinician for urgent symptoms.',
    },
  });
}

module.exports = { listConditions, getFirstAid, searchConditions, serialize };
