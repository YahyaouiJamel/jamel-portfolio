const bcrypt = require('bcrypt');
const readline = require('node:readline/promises');
const crypto = require('node:crypto');

async function generatePassword() {

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {

        const password = await rl.question(
            'Saisissez votre mot de passe : '
        );

        if (password.length < 12) {

            console.log(
                'Erreur : utilisez au moins 12 caractères.'
            );

            return;

        }

        if (Buffer.byteLength(password, 'utf8') > 72) {

            console.log(
                'Erreur : le mot de passe dépasse 72 octets.'
            );

            return;

        }

        const saltRounds = 12;

        const hash = await bcrypt.hash(
            password,
            saltRounds
        );

        const sessionSecret = crypto
            .randomBytes(64)
            .toString('hex');

        console.log('\n================================');
        console.log(' VARIABLES DE SECURITE');
        console.log('================================\n');

        console.log(`PASSWORD_HASH='${hash}'`);

        console.log(`SESSION_SECRET=${sessionSecret}`);

        console.log('\n================================');

    } catch (error) {

        console.error('Erreur de génération :', error.message);

    } finally {

        rl.close();

    }

}

generatePassword();