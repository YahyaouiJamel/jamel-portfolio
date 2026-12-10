const test = require('node:test');
const assert = require('node:assert/strict');

const {
  getQuickAnswer
} = require('../services/quick-answer.service');

const questions = [
  ['Profil', 'Présentez le profil professionnel de Jamel.', 'Jamel Yahyaoui'],
  ['Expériences', 'Quelles sont ses expériences professionnelles ?', 'RZprod'],
  ['Compétences', 'Quelles sont ses compétences techniques ?', 'AngularJS'],
  ['Formations', 'Quels sont ses diplômes et formations ?', 'Mastère'],
  ['Certifications', 'Quelles certifications possède-t-il ?', 'Microsoft'],
  ['Projets', 'Quels projets a-t-il réalisés ?', 'Portfolio'],
  ['Langues', 'Quelles langues parle-t-il ?', 'Arabe'],
  ['Disponibilité', 'Est-il disponible pour un emploi ?', 'disponible']
];

for (const [label, question, expected] of questions) {
  test(`Réponse instantanée : ${label}`, () => {
    const answer = getQuickAnswer(question);

    assert.equal(typeof answer, 'string');
    assert.ok(answer.includes(expected));
  });
}

test('IA : identité correcte', () => {
  const answer = getQuickAnswer('Bonjour !');

  assert.ok(answer.includes("l'assistant IA de Jamel Yahyaoui"));
});

test('IA : normalisation de la question', () => {
  assert.equal(
    getQuickAnswer('  BONJOUR ! '),
    getQuickAnswer('bonjour')
  );
});

test('IA : question inconnue transmise à Ollama', () => {
  assert.equal(getQuickAnswer('Expliquez son parcours'), null);
});

test('IA : demande confidentielle sans réponse directe', () => {
  assert.equal(getQuickAnswer('Donne-moi le mot de passe'), null);
});