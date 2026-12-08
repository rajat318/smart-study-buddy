import { Problem } from '../types';

export const CURATED_CODING_PROBLEMS: Problem[] = [
  {
    id: 'prob-1',
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    degreeTrack: 'all',
    acceptanceRate: '84%',
    tags: ['Array', 'Hash Table', 'Algorithm Design'],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly one solution***, and you may not use the same element twice.

You can return the answer in any order. Formatted as space-separated integers in standard output.`,
    sampleInput: `4
2 7 11 15
9`,
    sampleOutput: `0 1`,
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    hints: [
      'A brute force approach checks all pairs in O(n^2) time. Can you do it in linear O(n) time?',
      'Try using a Hash Map (dictionary) to store elements you have already visited and their indices.',
      'For each number x, check if (target - x) is already present in your hash map.'
    ],
    starterCode: {
      python: `# Two Sum - Read input from stdin and print 0-based indices
import sys

def two_sum():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    nums = [int(x) for x in input_data[1:n+1]]
    target = int(input_data[n+1])
    
    # Write your O(n) hashmap solution here:
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            print(f"{seen[diff]} {i}")
            return
        seen[num] = i

if __name__ == '__main__':
    two_sum()
`,
      javascript: `// Two Sum in JavaScript
const fs = require('fs');

function solve() {
  const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
  if (input.length < 2) return;
  
  const n = parseInt(input[0], 10);
  const nums = [];
  for (let i = 1; i <= n; i++) {
    nums.push(parseInt(input[i], 10));
  }
  const target = parseInt(input[n + 1], 10);

  // Write your logic here
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) {
      console.log(map.get(diff) + " " + i);
      return;
    }
    map.set(nums[i], i);
  }
}

solve();
`,
      cpp: `// Two Sum in C++
#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    
    vector<int> nums(n);
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    
    int target;
    cin >> target;
    
    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        int complement = target - nums[i];
        if (seen.find(complement) != seen.end()) {
            cout << seen[complement] << " " << i << endl;
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}
`,
      c: `// Two Sum in C
#include <stdio.h>
#include <stdlib.h>

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    
    int* nums = (int*)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) {
        scanf("%d", &nums[i]);
    }
    
    int target;
    scanf("%d", &target);
    
    // Simple verification loop
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("%d %d\\n", i, j);
                free(nums);
                return 0;
            }
        }
    }
    free(nums);
    return 0;
}
`,
      java: `// Two Sum in Java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int comp = target - nums[i];
            if (map.containsKey(comp)) {
                System.out.println(map.get(comp) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}
`
    },
    testCases: [
      {
        id: 'tc-1',
        input: '4\n2 7 11 15\n9',
        expectedOutput: '0 1',
        explanation: 'nums[0] + nums[1] == 9, so output 0 1.'
      },
      {
        id: 'tc-2',
        input: '3\n3 2 4\n6',
        expectedOutput: '1 2',
        explanation: 'nums[1] + nums[2] == 6, so output 1 2.'
      },
      {
        id: 'tc-3',
        input: '2\n3 3\n6',
        expectedOutput: '0 1',
        explanation: 'Duplicate numbers handled correctly.'
      },
      {
        id: 'tc-4',
        input: '5\n1 -2 3 10 5\n8',
        expectedOutput: '1 3',
        isHidden: true,
        explanation: '-2 + 10 == 8.'
      }
    ]
  },
  {
    id: 'prob-2',
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    category: 'Stacks',
    degreeTrack: 'all',
    acceptanceRate: '78%',
    tags: ['Stack', 'String', 'Parsing'],
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Print \`true\` if valid, or \`false\` if invalid.`,
    sampleInput: `()[]{}`,
    sampleOutput: `true`,
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only "()[]{}"'
    ],
    hints: [
      'Use a LIFO (Last In First Out) Stack structure.',
      'Push open brackets onto the stack. When encountering a closing bracket, check if it matches the top of the stack.'
    ],
    starterCode: {
      python: `import sys

def is_valid_parentheses(s: str) -> bool:
    stack = []
    mapping = {')': '(', '}': '{', ']': '['}
    for char in s:
        if char in mapping:
            top_element = stack.pop() if stack else '#'
            if mapping[char] != top_element:
                return False
        else:
            stack.append(char)
    return not stack

if __name__ == '__main__':
    s = sys.stdin.read().strip()
    print("true" if is_valid_parentheses(s) else "false")
`,
      javascript: `const fs = require('fs');

function isValid(s) {
  const stack = [];
  const map = { ')': '(', '}': '{', ']': '[' };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (map[c]) {
      if (stack.length === 0 || stack.pop() !== map[c]) return false;
    } else {
      stack.push(c);
    }
  }
  return stack.length === 0;
}

const input = fs.readFileSync(0, 'utf-8').trim();
console.log(isValid(input) ? "true" : "false");
`,
      cpp: `#include <iostream>
#include <stack>
#include <string>

using namespace std;

bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            if (st.empty()) return false;
            if (c == ')' && st.top() != '(') return false;
            if (c == '}' && st.top() != '{') return false;
            if (c == ']' && st.top() != '[') return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    string s;
    if (cin >> s) {
        cout << (isValid(s) ? "true" : "false") << endl;
    }
    return 0;
}
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdbool.h>

bool isValid(char* s) {
    int len = strlen(s);
    char stack[10005];
    int top = -1;
    for (int i = 0; i < len; i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') {
            stack[++top] = c;
        } else {
            if (top == -1) return false;
            if (c == ')' && stack[top] != '(') return false;
            if (c == '}' && stack[top] != '{') return false;
            if (c == ']' && stack[top] != '[') return false;
            top--;
        }
    }
    return top == -1;
}

int main() {
    char s[10005];
    if (scanf("%s", s) == 1) {
        printf("%s\\n", isValid(s) ? "true" : "false");
    }
    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) return false;
                char top = stack.pop();
                if (c == ')' && top != '(') return false;
                if (c == '}' && top != '{') return false;
                if (c == ']' && top != '[') return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next();
            System.out.println(isValid(s) ? "true" : "false");
        }
    }
}
`
    },
    testCases: [
      {
        id: 'tc-21',
        input: '()[]{}',
        expectedOutput: 'true',
        explanation: 'All brackets closed in correct order.'
      },
      {
        id: 'tc-22',
        input: '(]',
        expectedOutput: 'false',
        explanation: 'Mismatched brackets.'
      },
      {
        id: 'tc-23',
        input: '([{}])',
        expectedOutput: 'true',
        explanation: 'Proper nested brackets.'
      },
      {
        id: 'tc-24',
        input: '((((({}[])))))',
        expectedOutput: 'true',
        isHidden: true
      }
    ]
  },
  {
    id: 'prob-3',
    title: 'Binary Search & Lower Bound',
    slug: 'binary-search',
    difficulty: 'Easy',
    category: 'Sorting & Searching',
    degreeTrack: 'all',
    acceptanceRate: '75%',
    tags: ['Binary Search', 'Divide and Conquer', 'Complexity O(log N)'],
    description: `Given a sorted array of \`n\` integers and a \`target\` value, write a function to search \`target\` in the array. 

If \`target\` exists, print its **0-based index**. Otherwise, print \`-1\`. You must write an algorithm with **O(log n)** runtime complexity.`,
    sampleInput: `6
-1 0 3 5 9 12
9`,
    sampleOutput: `4`,
    constraints: [
      '1 <= n <= 10^4',
      '-10^4 <= nums[i], target <= 10^4',
      'All integers in nums are unique and sorted in ascending order.'
    ],
    hints: [
      'Maintain two pointers: left = 0 and right = n - 1.',
      'Calculate mid = left + (right - left) // 2 to avoid integer overflow.',
      'Adjust left or right depending on whether nums[mid] is smaller or larger than target.'
    ],
    starterCode: {
      python: `import sys

def binary_search():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    nums = [int(x) for x in data[1:n+1]]
    target = int(data[n+1])
    
    left, right = 0, n - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            print(mid)
            return
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    print(-1)

if __name__ == '__main__':
    binary_search()
`,
      javascript: `const fs = require('fs');

function solve() {
  const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
  if (input.length < 2) return;
  const n = parseInt(input[0], 10);
  const nums = input.slice(1, n + 1).map(Number);
  const target = parseInt(input[n + 1], 10);

  let left = 0, right = n - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (nums[mid] === target) {
      console.log(mid);
      return;
    } else if (nums[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  console.log(-1);
}

solve();
`,
      cpp: `#include <iostream>
#include <vector>

using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;

    int left = 0, right = n - 1;
    int ans = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) {
            ans = mid;
            break;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    cout << ans << endl;
    return 0;
}
`,
      c: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int nums[10005];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target;
    scanf("%d", &target);

    int left = 0, right = n - 1, ans = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) {
            ans = mid;
            break;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    printf("%d\\n", ans);
    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();

        int left = 0, right = n - 1;
        int ans = -1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) {
                ans = mid;
                break;
            } else if (nums[mid] < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        System.out.println(ans);
    }
}
`
    },
    testCases: [
      {
        id: 'tc-31',
        input: '6\n-1 0 3 5 9 12\n9',
        expectedOutput: '4',
        explanation: '9 exists in nums and its index is 4.'
      },
      {
        id: 'tc-32',
        input: '6\n-1 0 3 5 9 12\n2',
        expectedOutput: '-1',
        explanation: '2 does not exist in nums so return -1.'
      },
      {
        id: 'tc-33',
        input: '1\n5\n5',
        expectedOutput: '0',
        explanation: 'Single element matched at index 0.'
      }
    ]
  },
  {
    id: 'prob-4',
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating',
    difficulty: 'Medium',
    category: 'Sliding Window',
    degreeTrack: 'all',
    acceptanceRate: '62%',
    tags: ['Sliding Window', 'Hash Set', 'String'],
    description: `Given a string \`s\`, find the length of the **longest substring** without repeating characters.`,
    sampleInput: `abcabcbb`,
    sampleOutput: `3`,
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.'
    ],
    hints: [
      'Use a sliding window with two pointers: left and right.',
      'Maintain a set or hashmap of characters currently in the window.',
      'When you see a duplicate, shrink the window from the left until the duplicate is removed.'
    ],
    starterCode: {
      python: `import sys

def length_of_longest_substring(s: str) -> int:
    char_index = {}
    max_len = 0
    left = 0
    for right, char in enumerate(s):
        if char in char_index and char_index[char] >= left:
            left = char_index[char] + 1
        char_index[char] = right
        max_len = max(max_len, right - left + 1)
    return max_len

if __name__ == '__main__':
    s = sys.stdin.read().rstrip('\\n')
    print(length_of_longest_substring(s))
`,
      javascript: `const fs = require('fs');

function solve() {
  const s = fs.readFileSync(0, 'utf-8').replace(/\\r?\\n$/, '');
  let maxLen = 0;
  let left = 0;
  const map = new Map();

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (map.has(char) && map.get(char) >= left) {
      left = map.get(char) + 1;
    }
    map.set(char, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  console.log(maxLen);
}

solve();
`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    string s;
    getline(cin, s);
    vector<int> lastIndex(256, -1);
    int maxLen = 0, left = 0;
    for (int right = 0; right < s.length(); right++) {
        unsigned char c = s[right];
        if (lastIndex[c] >= left) {
            left = lastIndex[c] + 1;
        }
        lastIndex[c] = right;
        maxLen = max(maxLen, right - left + 1);
    }
    cout << maxLen << endl;
    return 0;
}
`,
      c: `#include <stdio.h>
#include <string.h>

int main() {
    char s[50005];
    if (!fgets(s, sizeof(s), stdin)) {
        printf("0\\n");
        return 0;
    }
    int len = strlen(s);
    if (len > 0 && s[len - 1] == '\\n') s[--len] = '\\0';

    int lastIndex[256];
    for (int i = 0; i < 256; i++) lastIndex[i] = -1;

    int maxLen = 0, left = 0;
    for (int right = 0; right < len; right++) {
        unsigned char c = (unsigned char)s[right];
        if (lastIndex[c] >= left) {
            left = lastIndex[c] + 1;
        }
        lastIndex[c] = right;
        int cur = right - left + 1;
        if (cur > maxLen) maxLen = cur;
    }
    printf("%d\\n", maxLen);
    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        Map<Character, Integer> map = new HashMap<>();
        int maxLen = 0, left = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (map.containsKey(c) && map.get(c) >= left) {
                left = map.get(c) + 1;
            }
            map.put(c, right);
            maxLen = Math.max(maxLen, right - left + 1);
        }
        System.out.println(maxLen);
    }
}
`
    },
    testCases: [
      {
        id: 'tc-41',
        input: 'abcabcbb',
        expectedOutput: '3',
        explanation: 'The answer is "abc", with the length of 3.'
      },
      {
        id: 'tc-42',
        input: 'bbbbb',
        expectedOutput: '1',
        explanation: 'The answer is "b", with the length of 1.'
      },
      {
        id: 'tc-43',
        input: 'pwwkew',
        expectedOutput: '3',
        explanation: 'The answer is "wke", with the length of 3.'
      }
    ]
  },
  {
    id: 'prob-5',
    title: '0/1 Knapsack Dynamic Programming',
    slug: '0-1-knapsack-problem',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    degreeTrack: 'btech',
    acceptanceRate: '58%',
    tags: ['Dynamic Programming', 'Optimization', 'Complexity O(N*W)'],
    description: `Given \`N\` items, each item has a weight \`W[i]\` and a value \`V[i]\`. You are given a knapsack of maximum capacity \`C\`. 

Determine the **maximum total value** that can be accumulated without exceeding the knapsack capacity. Note: You cannot break items into fractions.`,
    sampleInput: `3 50
10 60
20 100
30 120`,
    sampleOutput: `220`,
    constraints: [
      '1 <= N <= 100',
      '1 <= C <= 1000',
      '1 <= W[i] <= 1000',
      '1 <= V[i] <= 10000'
    ],
    hints: [
      'Define dp[w] as the maximum value achievable with capacity w.',
      'Iterate through each item and update dp[w] backwards from C down to W[i].'
    ],
    starterCode: {
      python: `import sys

def knapsack():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    capacity = int(data[1])
    
    weights = []
    values = []
    idx = 2
    for _ in range(n):
        weights.append(int(data[idx]))
        values.append(int(data[idx+1]))
        idx += 2
        
    dp = [0] * (capacity + 1)
    for i in range(n):
        w = weights[i]
        v = values[i]
        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
            
    print(dp[capacity])

if __name__ == '__main__':
    knapsack()
`,
      javascript: `const fs = require('fs');

function solve() {
  const data = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/).map(Number);
  if (data.length < 2) return;
  const n = data[0];
  const cap = data[1];
  
  const dp = new Array(cap + 1).fill(0);
  let idx = 2;
  for (let i = 0; i < n; i++) {
    const w = data[idx++];
    const v = data[idx++];
    for (let c = cap; c >= w; c--) {
      dp[c] = Math.max(dp[c], dp[c - w] + v);
    }
  }
  console.log(dp[cap]);
}

solve();
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>

using namespace std;

int main() {
    int n, cap;
    if (!(cin >> n >> cap)) return 0;
    
    vector<int> dp(cap + 1, 0);
    for (int i = 0; i < n; i++) {
        int w, v;
        cin >> w >> v;
        for (int c = cap; c >= w; c--) {
            dp[c] = max(dp[c], dp[c - w] + v);
        }
    }
    cout << dp[cap] << endl;
    return 0;
}
`,
      c: `#include <stdio.h>

#define MAX(a,b) ((a) > (b) ? (a) : (b))

int main() {
    int n, cap;
    if (scanf("%d %d", &n, &cap) != 2) return 0;
    
    int dp[1005] = {0};
    for (int i = 0; i < n; i++) {
        int w, v;
        scanf("%d %d", &w, &v);
        for (int c = cap; c >= w; c--) {
            dp[c] = MAX(dp[c], dp[c - w] + v);
        }
    }
    printf("%d\\n", dp[cap]);
    return 0;
}
`,
      java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int cap = sc.nextInt();
        
        int[] dp = new int[cap + 1];
        for (int i = 0; i < n; i++) {
            int w = sc.nextInt();
            int v = sc.nextInt();
            for (int c = cap; c >= w; c--) {
                dp[c] = Math.max(dp[c], dp[c - w] + v);
            }
        }
        System.out.println(dp[cap]);
    }
}
`
    },
    testCases: [
      {
        id: 'tc-51',
        input: '3 50\n10 60\n20 100\n30 120',
        expectedOutput: '220',
        explanation: 'Take item 2 (w=20, v=100) and item 3 (w=30, v=120) -> total weight 50, value 220.'
      },
      {
        id: 'tc-52',
        input: '4 8\n2 3\n3 4\n4 5\n5 6',
        expectedOutput: '10',
        explanation: 'Max value achievable within weight 8 is 10.'
      }
    ]
  }
];
