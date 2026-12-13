const test = require('node:test');
const assert = require('node:assert/strict');

// Attendance Percentage Formula Verification Test
function calculateAttendancePercentage(present, total) {
  if (!total || total <= 0) return 0;
  return parseFloat(((present / total) * 100).toFixed(1));
}

function isLowAttendance(percentage, threshold = 75) {
  return percentage < threshold;
}

test('Attendance calculation formula correctness', () => {
  assert.equal(calculateAttendancePercentage(34, 40), 85.0);
  assert.equal(calculateAttendancePercentage(30, 40), 75.0);
  assert.equal(calculateAttendancePercentage(24, 40), 60.0);
  assert.equal(calculateAttendancePercentage(0, 40), 0.0);
  assert.equal(calculateAttendancePercentage(10, 0), 0.0);
});

test('Low attendance threshold detector', () => {
  assert.equal(isLowAttendance(74.9), true);
  assert.equal(isLowAttendance(75.0), false);
  assert.equal(isLowAttendance(85.0), false);
  assert.equal(isLowAttendance(60.0, 75), true);
});
