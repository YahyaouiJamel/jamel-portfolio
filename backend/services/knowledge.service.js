const profile = require('../knowledge/profile.json');

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

const stopWords = new Set([
  'quel', 'quelle', 'quels', 'quelles',
  'est', 'sont', 'dans', 'avec', 'pour',
  'les', 'des', 'une', 'son', 'ses',
  'sur', 'vous', 'moi', 'peux',
  'what', 'which', 'does', 'the',
  'his', 'has', 'have', 'about',
  'with', 'can', 'tell', 'and',
  'ماذا', 'ماهي', 'كيف', 'عند', 'على',
  'التي', 'الذي', 'لديه', 'عنده'
]);

const aliases = {
  experience: ['experiences', 'experience', 'work', 'career', 'خبرة', 'الخبرة', 'الخبرات'],
  formation: ['formations', 'training', 'education', 'تكوين', 'التكوين', 'الدراسة'],
  diplome: ['diplomes', 'degree', 'degrees', 'شهادة', 'الشهادة', 'الشهادات'],
  competences: ['competence', 'skills', 'skill', 'مهارات', 'المهارات'],
  projets: ['projet', 'project', 'projects', 'مشروع', 'مشاريع', 'المشاريع'],
  langues: ['langue', 'language', 'languages', 'لغة', 'لغات', 'اللغات'],
  stages: ['stage', 'internship', 'internships', 'تربص', 'تربصات', 'التربصات'],
  certifications: ['certification', 'certificate', 'certificates'],
  wordpress: ['wordpress', 'ووردبريس'],
  informatique: ['computing', 'computer', 'إعلامية', 'الإعلامية'],
  developpeur: ['developer', 'developper', 'مطور', 'مبرمج'],
  contact: ['email', 'linkedin', 'github', 'تواصل', 'التواصل']
};

const sections = Object.entries(profile)
  .filter(([category]) => category !== 'profile')
  .flatMap(([category, value]) => {
    const entries = Array.isArray(value) ? value : [value];

    return entries.map(entry => ({
      category,
      content: JSON.stringify(entry)
    }));
  });

function searchKnowledge(question) {
  const words = new Set(
    normalize(question)
      .split(/[^\p{L}\p{N}]+/u)
      .filter(word =>
        word.length >= 3 && !stopWords.has(word)
      )
  );

  for (const [key, values] of Object.entries(aliases)) {
    if (
      words.has(key) ||
      values.some(value => words.has(normalize(value)))
    ) {
      words.add(key);
    }
  }

  const relevant = sections
    .map(section => {
      const content = normalize(section.content);
      const category = normalize(section.category);

      let score = 0;

      for (const word of words) {
        if (content.includes(word)) score += 2;
        if (category.includes(word)) score += 1;
      }

      return { ...section, score };
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

const context = {
  profile: profile.profile,
  information: []
};

const MAX_CONTEXT_BYTES = 3000;

for (const { category, content } of relevant) {
  const entry = {
    category,
    data: JSON.parse(content)
  };

  context.information.push(entry);

  if (
    Buffer.byteLength(JSON.stringify(context), 'utf8')
    > MAX_CONTEXT_BYTES
  ) {
    context.information.pop();
  }
}

const result = JSON.stringify(context);

if (Buffer.byteLength(result, 'utf8') > MAX_CONTEXT_BYTES) {
  throw new Error('Contexte IA trop volumineux.');
}

return result;
}

module.exports = {
  searchKnowledge
};