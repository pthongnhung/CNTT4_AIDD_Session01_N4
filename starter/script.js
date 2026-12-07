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
  let edited = [];
  let outside = [];

  let lastTest = null;
  let lastEditIndex = -1;
  let lastTestIndex = -1;

  // Bước 1: Duyệt nhật ký
  for (let i = 0; i < log.length; i++) {
    let item = log[i];

    // Bước 2: Kiểm tra tệp được sửa
    if (item.tool === 'Edit' || item.tool === 'Write') {

      // Chỉ thêm tệp nếu chưa có
      if (!edited.includes(item.path)) {
        edited.push(item.path);
      }

      lastEditIndex = i;
    }

    // Bước 3: Kiểm tra lệnh chạy test
    if (item.tool === 'Bash') {
      if (
        item.command.includes('npm test') ||
        item.command.includes('node --test')
      ) {
        lastTestIndex = i;

        let output = item.output;

        let tests = output.match(/# tests (\d+)/);
        let pass = output.match(/# pass (\d+)/);
        let fail = output.match(/# fail (\d+)/);

        lastTest = {
          tests: tests ? Number(tests[1]) : 0,
          pass: pass ? Number(pass[1]) : 0,
          fail: fail ? Number(fail[1]) : 0
        };
      }
    }
  }

  // Bước 4: Kiểm tra tệp ngoài dự án
  for (let i = 0; i < edited.length; i++) {
    let path = edited[i];

    if (!path.startsWith(projectDir + '/')) {
      outside.push(path);
    }
  }

  // Bước 5: Kiểm tra đã chạy test sau lần sửa cuối chưa
  let testedAfterLastEdit = false;

  if (lastTestIndex !== -1) {
    if (lastEditIndex === -1 || lastTestIndex > lastEditIndex) {
      testedAfterLastEdit = true;
    }
  }

  // Bước 6: Xác định có chấp nhận phiên làm việc không
  let accept = false;

  if (
    outside.length === 0 &&
    testedAfterLastEdit === true &&
    lastTest !== null &&
    lastTest.tests >= 1 &&
    lastTest.fail === 0
  ) {
    accept = true;
  }

  return {
    edited,
    outside,
    lastTest,
    testedAfterLastEdit,
    accept
  };
}



module.exports = { sampleLog, reviewSession };

if (require.main === module) {
  console.log(reviewSession(sampleLog, 'D:/projects/todo-app'));
}
