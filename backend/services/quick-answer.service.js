const data = require('../knowledge/profile.json');

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getQuickAnswer(question) {
  const q = normalize(question);
  const p = data.profile;

  switch (q) {
    case 'bonjour':
    case 'salut':
      return `Bonjour ! Je suis l'assistant IA de ${p.name}. Comment puis-je vous renseigner sur son parcours professionnel ?`;

    case 'presentez le profil professionnel de jamel':
      return `${p.name} est ${p.title}. ${p.summary} Il réside à ${p.location}.`;

    case 'quelles sont ses experiences professionnelles':
      return data.experiences.map(e =>
        `${e.period} — ${e.position} chez ${e.company}.\n${e.missions.join(', ')}.`
      ).join('\n\n');

    case 'quelles sont ses competences techniques':
      return [
        `Front-end : ${data.skills.frontend.join(', ')}`,
        `Back-end : ${data.skills.backend.join(', ')}`,
        `CMS : ${data.skills.cms.join(', ')}`,
        `Bases de données : ${data.skills.databases.join(', ')}`,
        `DevOps : ${data.skills.devops.join(', ')}`,
        `Informatique : ${data.skills.it.join(', ')}`,
        `Sécurité : ${data.skills.security.join(', ')}`
      ].join('\n\n');

    case 'quels sont ses diplomes et formations':
      return [
        ...data.education.map(e =>
          `${e.period} — ${e.degree}, ${e.institution}.`
        ),
        ...data.professionalTraining.map(e =>
          `${e.period} — ${e.title}, ${e.institution}.`
        )
      ].join('\n\n');

    case 'quelles certifications possede t il':
      return `Ses certifications proviennent des organismes suivants : ${data.certificationProviders.join(', ')}. Consultez la rubrique Certifications pour plus de détails.`;

    case 'quels projets a t il realises':
      return data.projects.map(e =>
        `${e.year} — ${e.name}.\nTechnologies : ${e.technologies.join(', ')}.`
      ).join('\n\n');

    case 'quelles langues parle t il':
      return data.languages.map(e =>
        `${e.language} : ${e.level}`
      ).join('\n');

    case 'est il disponible pour un emploi':
      return `${p.name} est actuellement ${p.availability.toLowerCase()}. Il réside à ${p.location}.`;

    default:
      return null;
  }
}

module.exports = { getQuickAnswer };