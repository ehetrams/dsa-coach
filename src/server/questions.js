// Each question targets ONE misconception (tag). Wrong answers are saved with that tag, not just a score.
export const TAGS = {
  off_by_one: 'Off-by-one: loop bound is one step too far or too short',
  bs_bounds: 'Binary search: wrong loop condition or mid±1 update',
  big_o_nested: 'Complexity: misreads nested / dependent loops',
  base_case: 'Recursion: missing or unreachable base case',
};
export const TOPICS = { arrays: 'off_by_one', binary_search: 'bs_bounds', complexity: 'big_o_nested', recursion: 'base_case' };
export const TOPIC_NAMES = { arrays: 'Arrays & loops', binary_search: 'Binary search', complexity: 'Time complexity', recursion: 'Recursion' };

export const QUESTIONS = [
  { id: 'a1', topic: 'arrays', tag: 'off_by_one', text: 'arr = [1, 2, 3]. What does sum end up as?',
    code: 'let sum = 0;\nfor (let i = 0; i <= arr.length; i++) sum += arr[i];',
    options: ['6', 'NaN (arr[3] is undefined)', 'It throws an index error', '3'], answer: 1,
    explain: 'i reaches 3 because of <=. arr[3] is undefined in JS, so sum becomes NaN. Valid indexes are 0..length-1, so use i < arr.length.' },
  { id: 'a2', topic: 'arrays', tag: 'off_by_one', text: 'You reverse arr (length n) in place by swapping arr[i] and arr[n-1-i]. Where should the loop stop?',
    code: 'for (let i = 0; i ???; i++) swap(arr, i, n - 1 - i);',
    options: ['i < n', 'i < n / 2', 'i <= n', 'i < n - 1'], answer: 1,
    explain: 'Each swap fixes two positions. Going to n swaps every pair twice and undoes the reversal. Stop at the middle: i < n / 2.' },
  { id: 'b1', topic: 'binary_search', tag: 'bs_bounds', text: 'arr = [5], target = 5. What does this return?',
    code: 'let lo = 0, hi = arr.length - 1;\nwhile (lo < hi) {\n  const mid = (lo + hi) >> 1;\n  if (arr[mid] === target) return mid;\n  if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;\n}\nreturn -1;',
    options: ['0', '-1', 'It crashes', 'It loops forever'], answer: 1,
    explain: 'lo = hi = 0, so lo < hi is false and the loop never runs. With both ends inclusive you need lo <= hi, otherwise the last remaining element is never checked.' },
  { id: 'b2', topic: 'binary_search', tag: 'bs_bounds', text: 'arr[mid] < target and the range is inclusive [lo, hi]. What is the correct update?',
    code: 'if (arr[mid] < target) lo = ???;',
    options: ['mid', 'mid - 1', 'mid + 1', 'lo + 1'], answer: 2,
    explain: 'mid is already ruled out, so move past it: lo = mid + 1. lo = mid can loop forever; mid - 1 moves the wrong way.' },
  { id: 'c1', topic: 'complexity', tag: 'big_o_nested', text: 'What is the time complexity?',
    code: 'for (let i = 0; i < n; i++)\n  for (let j = 0; j < n; j++)\n    count++;',
    options: ['O(n)', 'O(n^2)', 'O(2n)', 'O(log n)'], answer: 1,
    explain: 'The inner loop runs n times for each of the n outer iterations: n * n = O(n^2). Nested loops multiply, they do not add.' },
  { id: 'c2', topic: 'complexity', tag: 'big_o_nested', text: 'What is the time complexity?',
    code: 'for (let i = 0; i < n; i++)\n  for (let j = 0; j < i; j++)\n    count++;',
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'], answer: 2,
    explain: 'Total = 0+1+...+(n-1) = n(n-1)/2. Dropping the constant 1/2 and lower terms leaves O(n^2). A dependent inner bound does not make it linear.' },
  { id: 'r1', topic: 'recursion', tag: 'base_case', text: 'What happens when you call f(3)?',
    code: 'function f(n) {\n  return n * f(n - 1);\n}',
    options: ['6', 'Stack overflow (never stops)', '0', '3'], answer: 1,
    explain: 'There is no base case, so f keeps calling itself with 2, 1, 0, -1, ... until the call stack overflows. Every recursion needs a stopping condition.' },
  { id: 'r2', topic: 'recursion', tag: 'base_case', text: 'What happens when you call sum(5)?',
    code: 'function sum(n) {\n  if (n === 0) return 0;\n  return n + sum(n - 2);\n}',
    options: ['9', '15', 'Stack overflow (skips the base case)', '0'], answer: 2,
    explain: 'n goes 5, 3, 1, -1, ... and never equals 0, so the base case is unreachable. The step must be able to land exactly on the base case.' },
];
