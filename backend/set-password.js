// Sets a login password from the command line, and creates the first admin.
//   npm run set-password -- admin <username> <email>
//   npm run set-password -- teacher <email>
//   npm run set-password -- student <email>
const readline = require('readline');
const { hashPassword, passwordProblem } = require('./passwords');

function ask(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    let answered = false;
    rl.question(question, (answer) => { answered = true; rl.close(); console.log(); resolve(answer); });
    rl.on('close', () => { if (!answered) resolve(''); });
    rl._writeToOutput = () => {}; // keep the typed password off the screen
  });
}

async function main() {
  const [role, name, email] = process.argv.slice(2);
  if (!['admin', 'teacher', 'student'].includes(role) || !name) {
    throw new Error('Usage: npm run set-password -- admin <username> <email> | teacher <email> | student <email>');
  }
  const password = await ask(`New password for ${role} ${name}: `);
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);

  const db = require('./db');
  try {
    const hash = await hashPassword(password);
    const column = role === 'admin' ? 'username' : 'email';
    const [result] = await db.query(`UPDATE ${role} SET password_hash = ? WHERE ${column} = ?`, [hash, name]);
    if (result.affectedRows === 0) {
      if (role !== 'admin') throw new Error(`No ${role} has the email ${name}`);
      if (!email) throw new Error('That admin does not exist yet. Add an email to create it.');
      await db.query('INSERT INTO admin (username, password_hash, email) VALUES (?, ?, ?)', [name, hash, email]);
    }
    console.log('Password saved.');
  } finally {
    await db.end();
  }
}

main().catch((err) => { console.error(err.message); process.exitCode = 1; });
