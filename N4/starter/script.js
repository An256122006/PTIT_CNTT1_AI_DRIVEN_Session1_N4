// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Nhật ký một phiên làm việc của agent (minh họa), dùng để chạy thử: node script.js
const sampleLog = [
  { tool: 'Read', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/tasks.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 3\n# fail 1' },
  { tool: 'Edit', path: 'D:/projects/todo-app/src/filters.js' },
  { tool: 'Bash', command: 'npm test', output: '# tests 4\n# pass 4\n# fail 0' },
];
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: N4. Kiểm phiên làm việc của agent =====
// reviewSession(log, projectDir)
//   Đầu vào: log - mảng bước { tool: 'Read' | 'Edit' | 'Write' | 'Bash', path, command, output };
//            projectDir - thư mục dự án, dấu '/', không có '/' ở cuối (ví dụ 'D:/projects/todo-app').
//   Đầu ra:  { edited, outside, lastTest, testedAfterLastEdit, accept } theo quy tắc trong đề.
function reviewSession(log, projectDir) {
  const edited = [];
  let lastEditIndex = -1;
  let lastTestIndex = -1;
  let lastTest = null;

  const baseDir = projectDir.endsWith('/') ? projectDir : `${projectDir}/`;

  log.forEach((step, index) => {
    if (step.tool === 'Edit' || step.tool === 'Write') {
      if (!edited.includes(step.path)) {
        edited.push(step.path);
      }
      lastEditIndex = index;
    } else if (
      step.tool === 'Bash' &&
      typeof step.command === 'string' &&
      (step.command.includes('npm test') || step.command.includes('node --test'))
    ) {
      lastTestIndex = index;
      const out = step.output || '';
      const testsMatch = out.match(/#\s*tests\s+(\d+)/);
      const passMatch = out.match(/#\s*pass\s+(\d+)/);
      const failMatch = out.match(/#\s*fail\s+(\d+)/);
      lastTest = {
        tests: testsMatch ? Number(testsMatch[1]) : 0,
        pass: passMatch ? Number(passMatch[1]) : 0,
        fail: failMatch ? Number(failMatch[1]) : 0,
      };
    }
  });

  const outside = edited.filter(p => p !== projectDir && !p.startsWith(baseDir));
  const testedAfterLastEdit = lastTestIndex > lastEditIndex;
  const accept =
    outside.length === 0 &&
    testedAfterLastEdit &&
    lastTest !== null &&
    lastTest.tests >= 1 &&
    lastTest.fail === 0;

  return { edited, outside, lastTest, testedAfterLastEdit, accept };
}

module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}
