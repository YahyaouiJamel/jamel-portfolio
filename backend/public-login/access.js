async function connectRecruiter() {

    const status = document.getElementById('status');
    const loader = document.getElementById('loader');

    const token = window.location.hash.slice(1);

    // Suppression immédiate du token dans l'adresse
    window.history.replaceState(null, '', '/r');

    try {

        if (!/^(?:[A-Za-z0-9_-]{22}|[A-Za-z0-9_-]{43})$/.test(token)) {
            throw new Error('Lien d’invitation invalide.');
        }

        const response = await fetch('/api/recruiter/auth/login', {

            method: 'POST',

            credentials: 'same-origin',

            cache: 'no-store',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({ token })

        });

        if (!response.ok) {

            if (response.status === 429) {
                throw new Error(
                    'Trop de tentatives. Réessayez plus tard.'
                );
            }

            if (response.status >= 500) {
                throw new Error(
                    'Service temporairement indisponible.'
                );
            }

            throw new Error('Lien invalide ou révoqué.');

        }

        status.textContent = 'Accès autorisé. Redirection...';

        window.location.replace('/');

    } catch (error) {

        loader.hidden = true;

        status.textContent = error.message;

        status.classList.add('error');

    }

}

connectRecruiter();