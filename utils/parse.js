const rawText = require('../data/questionsData.js');

let cached = null;

function parse() {
  if (cached) return cached;

  const singleQuestions = [];
  const multiQuestions = [];
  const judgeQuestions = [];

  const lines = rawText.trim().split('\n');
  let id = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const q = parseLine(trimmed, ++id);
    if (!q) continue;

    if (q.type === 'single') singleQuestions.push(q);
    else if (q.type === 'multi') multiQuestions.push(q);
    else if (q.type === 'judge') judgeQuestions.push(q);
  }

  cached = { singleQuestions, multiQuestions, judgeQuestions };
  return cached;
}

function parseLine(line, id) {
  const typeMatch = line.match(/^【(.+?)】/);
  if (!typeMatch) return null;

  const typeStr = typeMatch[1];
  let type;
  if (typeStr === '单选题') type = 'single';
  else if (typeStr === '多选题') type = 'multi';
  else if (typeStr === '判断题') type = 'judge';
  else return null;

  const content = line.substring(typeMatch[0].length);
  const parts = content.split('|');

  const question = parts[0];
  let options = {};
  let answer = '';
  let analysis = '';

  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('选项：')) {
      const optStr = part.substring(3);
      const pairs = optStr.split(',');
      for (const pair of pairs) {
        const colonIdx = pair.indexOf(':');
        if (colonIdx > 0) {
          options[pair.substring(0, colonIdx).trim()] = pair.substring(colonIdx + 1).trim();
        }
      }
    } else if (part.startsWith('答案：')) {
      answer = part.substring(3).trim();
    } else if (part.startsWith('解析：')) {
      analysis = part.substring(3).trim();
    }
  }

  return { id, type, question, options, answer, analysis };
}

function getQuestionById(id) {
  const { singleQuestions, multiQuestions, judgeQuestions } = parse();
  const all = [...singleQuestions, ...multiQuestions, ...judgeQuestions];
  return all.find(q => q.id === id) || null;
}

function getQuestionsByType(type) {
  const { singleQuestions, multiQuestions, judgeQuestions } = parse();
  if (type === 'single') return singleQuestions;
  if (type === 'multi') return multiQuestions;
  if (type === 'judge') return judgeQuestions;
  return [...singleQuestions, ...multiQuestions, ...judgeQuestions];
}

module.exports = { parse, getQuestionById, getQuestionsByType };
