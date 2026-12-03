'use strict';

const loginForm = document.getElementById('loginForm');

const passwordInput = document.getElementById('password');

const togglePassword = document.getElementById('togglePassword');

const loginButton = document.getElementById('loginButton');

const buttonText = document.getElementById('buttonText');

const errorMessage = document.getElementById('errorMessage');

const spinner = document.getElementById('spinner');

const year = document.getElementById('year');


// Année automatique

year.textContent = new Date().getFullYear();


// Afficher ou masquer le mot de passe

togglePassword.addEventListener('click', () => {

    const isHidden = passwordInput.type === 'password';

    passwordInput.type = isHidden ? 'text' : 'password';

    togglePassword.textContent = isHidden
        ? 'Masquer'
        : 'Afficher';

    togglePassword.setAttribute(
        'aria-label',
        isHidden
            ? 'Masquer le mot de passe'
            : 'Afficher le mot de passe'
    );

    togglePassword.setAttribute(
        'aria-pressed',
        String(isHidden)
    );

});


// Afficher une erreur

function showError(message) {

    errorMessage.textContent = message;

    errorMessage.hidden = false;

}


// Masquer les erreurs

function clearError() {

    errorMessage.textContent = '';

    errorMessage.hidden = true;

}


// Gestion du chargement

function setLoading(loading) {

    loginButton.disabled = loading;

    passwordInput.disabled = loading;

    togglePassword.disabled = loading;

    spinner.hidden = !loading;

    buttonText.textContent = loading
        ? 'Connexion en cours...'
        : 'Accéder au portfolio';

    loginForm.setAttribute(
        'aria-busy',
        String(loading)
    );

}


// Effacer les erreurs pendant la saisie

passwordInput.addEventListener('input', clearError);


// Authentification

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    if (loginButton.disabled) {

        return;

    }

    clearError();

    const password = passwordInput.value;

    if (!password) {

        showError('Veuillez saisir votre mot de passe.');

        return;

    }

    if (new TextEncoder().encode(password).length > 72) {

        showError('Mot de passe invalide.');

        return;

    }

    setLoading(true);

    let authenticated = false;

    try {

        const response = await fetch('/api/auth/login', {

            method: 'POST',

            credentials: 'same-origin',

            cache: 'no-store',

            headers: {

                'Content-Type': 'application/json'

            },

            body: JSON.stringify({

                password

            })

        });

        const data = await response.json();

        if (
            response.ok &&
            data.success === true &&
            data.authenticated === true
        ) {

            authenticated = true;

            passwordInput.value = '';

            buttonText.textContent = 'Connexion réussie';

            window.location.replace('/');

            return;

        }

        switch (response.status) {

            case 400:

                showError('Mot de passe invalide.');

                break;

            case 401:

                showError('Mot de passe incorrect.');

                break;

            case 429:

                showError(
                    'Trop de tentatives. Réessayez dans 15 minutes.'
                );

                break;

            default:

                showError(
                    'Une erreur est survenue. Veuillez réessayer.'
                );

        }

    } catch (error) {

        showError(
            'Impossible de contacter le serveur.'
        );

    } finally {

        passwordInput.value = '';

        if (!authenticated) {

            setLoading(false);

            passwordInput.focus();

        }

    }

});