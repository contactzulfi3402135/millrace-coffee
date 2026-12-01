// "Help me pick" — three questions, one honest recommendation.
// Scoring is deliberately simple: decaf short-circuits, then brew method
// and flavour add points. If nothing scores, we say so and give the closest.

var PICKER = (function () {

  function recommend(coffees, answers) {
    // answers: { brew: 'espresso'|'filter'|'press', flavour: 'fruity'|'chocnut'|'earthy'|'any', caffeine: 'regular'|'decaf' }
    if (answers.caffeine === 'decaf') {
      for (var i = 0; i < coffees.length; i++) if (coffees[i].caffeine === 'decaf') {
        return { coffee: coffees[i], exact: true, why: 'You asked for decaf, and this is the only decaf we roast — lucky for both of us, it is a good one.' };
      }
    }
    var best = null, bestScore = -1, scored = [];
    coffees.forEach(function (c) {
      if (c.caffeine === 'decaf') return;
      var s = 0;
      if (c.brew.indexOf(answers.brew) !== -1) s += 3;
      if (answers.flavour === 'fruity' && c.flavour.indexOf('fruity') !== -1) s += 2;
      if (answers.flavour === 'chocnut' && (c.flavour.indexOf('chocolate') !== -1 || c.flavour.indexOf('nutty') !== -1)) s += 2;
      if (answers.flavour === 'earthy' && c.flavour.indexOf('earthy') !== -1) s += 3;
      if (answers.flavour === 'any') s += 1;
      scored.push({ c: c, s: s });
      if (s > bestScore) { bestScore = s; best = c; }
    });
    if (!best) return null;
    var why, exact = bestScore >= 3;
    if (answers.flavour === 'earthy' && best.flavour.indexOf('earthy') === -1) {
      why = 'Honest answer: only the Sumatra goes earthy, and it is not at its best in a ' + brewName(answers.brew) + '. Closest good match is this.';
      exact = false;
    } else if (bestScore <= 1) {
      why = 'That combination is a bit outside what we roast, so this is the closest honest match.';
    } else if (answers.flavour === 'fruity') {
      why = 'You brew ' + brewName(answers.brew) + ' and like it fruity — this is the bag we would hand you at the counter.';
    } else if (answers.flavour === 'chocnut') {
      why = 'Chocolate-and-nuts direction, brewed as ' + brewName(answers.brew) + '. This one lands right there.';
    } else if (answers.flavour === 'earthy') {
      why = 'Dark and earthy, and it holds up in a ' + brewName(answers.brew) + '. This is the one.';
    } else {
      why = 'No strong flavour preference, so we went with what brews best as ' + brewName(answers.brew) + ' at this roast level.';
    }
    return { coffee: best, exact: exact, why: why };
  }

  function brewName(b) {
    return b === 'espresso' ? 'espresso' : b === 'press' ? 'a french press' : 'filter / pour-over';
  }

  return { recommend: recommend, brewName: brewName };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = PICKER;
