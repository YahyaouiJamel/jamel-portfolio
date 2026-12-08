const test = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.AI_MOCK = 'true';

const {
    searchKnowledge
} = require('../services/knowledge.service');

const {
    generateResponse
} = require('../services/ollama.service');

test('IA : recherche WordPress', () => {
    const result = searchKnowledge('WordPress');

    assert.ok(result.includes('RZprod'));
});

test('IA : recherche Responsable IT', () => {
    const result = searchKnowledge('Responsable IT');

    assert.ok(result.includes('ISIE'));
});

test('IA : recherche AngularJS', () => {
    const result = searchKnowledge('AngularJS');

    assert.ok(result.includes('AngularJS'));
});

test('IA : question inconnue', () => {
    const result = JSON.parse(
        searchKnowledge('xyz987654')
    );

    assert.equal(result.information.length, 0);
});

test('IA : contexte JSON valide', () => {
    const result = JSON.parse(
        searchKnowledge('Diplôme informatique')
    );

    assert.ok(result.profile);
    assert.ok(Array.isArray(result.information));
});

test('IA : nombre de résultats limité', () => {
    const result = JSON.parse(
        searchKnowledge('Développement informatique')
    );

    assert.ok(result.information.length <= 4);
});

test('IA : réponse simulée', async () => {
    const response = await generateResponse(
        'Présentez votre parcours',
        searchKnowledge('parcours')
    );

    assert.equal(
        response,
        'Ceci est une réponse de test de l’assistant IA.'
    );
});
test('IA : recherche en anglais', () => {
    const result = searchKnowledge('What are his skills?');

    assert.ok(JSON.parse(result).information.length > 0);
});

test('IA : recherche WordPress en arabe', () => {
    const result = searchKnowledge('ووردبريس');

    assert.ok(result.includes('RZprod'));
});

test('IA : recherche des projets en arabe', () => {
    const result = searchKnowledge('المشاريع');

    assert.ok(JSON.parse(result).information.length > 0);
});

test('IA : contexte limité à 3000 octets', () => {
    const result = searchKnowledge(
        'informatique développement projets compétences formations'
    );

    assert.ok(Buffer.byteLength(result, 'utf8') <= 3000);
});

test('IA : absence de profil dupliqué', () => {
    const result = JSON.parse(
        searchKnowledge('Jamel Yahyaoui')
    );

    assert.ok(
        result.information.every(
            entry => entry.category !== 'profile'
        )
    );
});