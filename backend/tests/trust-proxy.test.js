const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');


// ==========================================
// CONFIGURATION DU PROXY
// ==========================================

const TRUST_PROXY_IP = '172.30.50.2';

const app = express();

app.set('trust proxy', TRUST_PROXY_IP);


// ==========================================
// SIMULATION DES REQUETES EXPRESS
// ==========================================

function createRequest(remoteAddress, headers = {}) {

    const req = Object.create(app.request);

    req.app = app;

    req.socket = {
        remoteAddress,
        encrypted: false
    };

    req.connection = req.socket;

    req.headers = headers;

    return req;

}


// ==========================================
// TEST 1 : PROXY CADDY AUTORISE
// ==========================================

test('Caddy : adresse proxy approuvee', () => {

    const trust = app.get('trust proxy fn');

    assert.equal(
        trust('172.30.50.2', 0),
        true
    );

});


// ==========================================
// TEST 2 : PROXY INCONNU REFUSE
// ==========================================

test('Proxy inconnu : non approuve', () => {

    const trust = app.get('trust proxy fn');

    assert.equal(
        trust('172.30.50.99', 0),
        false
    );

});


// ==========================================
// TEST 3 : FALSIFICATION HTTPS
// ==========================================

test('Client direct : faux HTTPS ignore', () => {

    const req = createRequest(
        '172.30.50.99',
        {
            'x-forwarded-proto': 'https'
        }
    );

    assert.equal(req.protocol, 'http');

    assert.equal(req.secure, false);

});


// ==========================================
// TEST 4 : HTTPS VIA CADDY
// ==========================================

test('Caddy : HTTPS reconnu', () => {

    const req = createRequest(
        TRUST_PROXY_IP,
        {
            'x-forwarded-proto': 'https'
        }
    );

    assert.equal(req.protocol, 'https');

    assert.equal(req.secure, true);

});


// ==========================================
// TEST 5 : FALSIFICATION ADRESSE IP
// ==========================================

test('Client direct : fausse IP ignoree', () => {

    const req = createRequest(
        '172.30.50.99',
        {
            'x-forwarded-for': '203.0.113.10'
        }
    );

    assert.equal(
        req.ip,
        '172.30.50.99'
    );

});


// ==========================================
// TEST 6 : ADRESSE IP VIA CADDY
// ==========================================

test('Caddy : adresse client reconnue', () => {

    const req = createRequest(
        TRUST_PROXY_IP,
        {
            'x-forwarded-for': '203.0.113.10'
        }
    );

    assert.equal(
        req.ip,
        '203.0.113.10'
    );

});


// ==========================================
// TEST 7 : FALSIFICATION DU HOST
// ==========================================

test('Client direct : faux host ignore', () => {

    const req = createRequest(
        '172.30.50.99',
        {
            host: 'localhost',
            'x-forwarded-host': 'fake.example'
        }
    );

    assert.equal(
        req.hostname,
        'localhost'
    );

});


// ==========================================
// TEST 8 : HTTP VIA CADDY
// ==========================================

test('Caddy : HTTP reste non securise', () => {

    const req = createRequest(
        TRUST_PROXY_IP,
        {
            'x-forwarded-proto': 'http'
        }
    );

    assert.equal(req.secure, false);

});


// ==========================================
// TEST 9 : LOOPBACK NON APPROUVE
// ==========================================

test('Loopback : faux HTTPS ignore', () => {

    const req = createRequest(
        '127.0.0.1',
        {
            'x-forwarded-proto': 'https'
        }
    );

    assert.equal(req.secure, false);

});


// ==========================================
// TEST 10 : IPV4 MAPPEE EN IPV6
// ==========================================

test('Caddy : IPv4 mappee en IPv6 reconnue', () => {

    const trust = app.get('trust proxy fn');

    assert.equal(
        trust('::ffff:172.30.50.2', 0),
        true
    );

});