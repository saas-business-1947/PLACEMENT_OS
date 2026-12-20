/**
 * Free sample chapters, shown in the on-site reader.
 *
 * The full books are delivered only as PDFs after payment, from the private
 * "books" bucket. Never put full book text in this file: everything here is
 * shipped to every visitor's browser.
 */

export interface FullBookEdition {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  version: string;
  totalChapters: number;
  wordCount: string;
  chapters: {
    chapterNumber: string;
    chapterTitle: string;
    content: string;
  }[];
  printableCheatSheet: string;
}

export const FULL_EBOOK_CONTENTS: Record<string, FullBookEdition> = {
  'aptitude-pack': {
    id: 'aptitude-pack',
    title: 'Mass-Recruiter Aptitude Pack',
    subtitle: 'Free sample chapter',
    author: 'PlacementOS',
    version: 'Sample',
    totalChapters: 1,
    wordCount: 'Sample chapter',
    chapters: [
      {
        chapterNumber: 'Sample',
        chapterTitle: 'Percentages',
        content: `Percentages sit underneath profit and loss, discounts, interest and data interpretation, so they are the best first topic.

THE METHOD
1. Percentage change = (new value - old value) / old value x 100. Always divide by the starting value.
2. Two changes one after the other, a% then b%: net change = a + b + (a x b) / 100. Use a minus sign for a decrease.
3. If a price goes up by r%, spending stays the same only if quantity goes down by r / (100 + r) x 100 %.

SOLVED QUESTIONS

Q1. A price rises from Rs 400 to Rs 460. What is the percentage increase?
Increase = 60. 60 / 400 x 100 = 15%.

Q2. A salary of Rs 25,000 is raised by 10% and then by 20%. What is the new salary?
Net change = 10 + 20 + (10 x 20) / 100 = 32%. New salary = 25,000 x 1.32 = Rs 33,000.

Q3. The price of sugar goes up by 25%. By what percentage must a family cut its sugar use to keep spending the same?
25 / 125 x 100 = 20%.

Q4. 40% of a number is 120. What is the number?
120 / 0.40 = 300.

Q5. A student needs 35% to pass. She scores 150 marks and fails by 25 marks. What are the maximum marks?
Pass mark = 150 + 25 = 175. 175 = 35% of the maximum, so maximum = 175 / 0.35 = 500.

Q6. A town of 50,000 people grows by 10% a year. What is the population after 2 years?
50,000 x 1.1 x 1.1 = 60,500.

Q7. A number is decreased by 20% and then increased by 20%. What is the net change?
-20 + 20 + (-20 x 20) / 100 = -4%. A 4% decrease, not zero.

Q8. In an election between two candidates, the winner gets 58% of the votes and wins by 4,800 votes. How many votes were cast?
The loser gets 42%, so the gap is 16%. 16% of the total = 4,800, so the total = 4,800 / 0.16 = 30,000.

TIMING TIP
Learn these by heart so you never divide during the test: 1/2 = 50%, 1/3 = 33.33%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16.67%, 1/8 = 12.5%, 1/10 = 10%, 1/12 = 8.33%, 1/20 = 5%.`,
      },
    ],
    printableCheatSheet: `PERCENTAGES
Change % = (new - old) / old x 100
Two changes a%, b%: a + b + ab/100
Price up r%, cut use by r/(100+r) x 100 % to keep spending the same
1/8 = 12.5%  1/6 = 16.67%  1/12 = 8.33%`,
  },

  'coding-round-pack': {
    id: 'coding-round-pack',
    title: 'Coding Round Pack',
    subtitle: 'Free sample chapter',
    author: 'PlacementOS',
    version: 'Sample',
    totalChapters: 1,
    wordCount: 'Sample chapter',
    chapters: [
      {
        chapterNumber: 'Sample',
        chapterTitle: 'Two pointers',
        content: `Two pointers is the pattern behind many "find a pair" and "work in place" questions. Instead of checking every pair, which is slow, keep one index at each end and move the one that brings you closer to the answer.

PROBLEM: PAIR WITH A GIVEN SUM
Given a sorted array and a target, find two numbers that add up to the target.

The idea
Start with i at the first element and j at the last. If arr[i] + arr[j] is too small, move i right to get a bigger sum. If it is too big, move j left. Each step throws away one element, so the loop runs at most n times: O(n) time, O(1) extra space.

Python
def find_pair(arr, target):
    i, j = 0, len(arr) - 1
    while i < j:
        s = arr[i] + arr[j]
        if s == target:
            return arr[i], arr[j]
        if s < target:
            i += 1
        else:
            j -= 1
    return None

C
int find_pair(int a[], int n, int target, int *x, int *y) {
    int i = 0, j = n - 1;
    while (i < j) {
        long long s = (long long)a[i] + a[j];
        if (s == target) { *x = a[i]; *y = a[j]; return 1; }
        if (s < target) i++; else j--;
    }
    return 0;
}

Java
static int[] findPair(int[] a, int target) {
    int i = 0, j = a.length - 1;
    while (i < j) {
        long s = (long) a[i] + a[j];
        if (s == target) return new int[] { a[i], a[j] };
        if (s < target) i++; else j--;
    }
    return null;
}

MISTAKES THAT FAIL HIDDEN TEST CASES
1. Using i <= j: the same element gets used twice.
2. Forgetting that the array must be sorted. If it is not, sort it first, or use a hash set instead.
3. Integer overflow: two large ints can add up past the int limit. Add them as long, as in the C and Java code above.
4. Not handling an empty array or a single element. The loop above returns "no pair" for both.`,
      },
    ],
    printableCheatSheet: `TWO POINTERS
Sorted array + pair/target -> i at start, j at end
Sum too small -> i++ ; too big -> j--
Loop while i < j (not <=)
Add as long to avoid overflow
Time O(n), space O(1)`,
  },

  'interview-answers-pack': {
    id: 'interview-answers-pack',
    title: 'Interview Answers Pack',
    subtitle: 'Free sample chapter',
    author: 'PlacementOS',
    version: 'Sample',
    totalChapters: 1,
    wordCount: 'Sample chapter',
    chapters: [
      {
        chapterNumber: 'Sample',
        chapterTitle: 'Tell me about yourself',
        content: `This is usually the first question, and it sets the tone for the rest of the interview. The interviewer is checking three things: can you speak clearly for about a minute, do you know what is on your own resume, and why do you want this job.

THE STRUCTURE: PRESENT, PAST, FUTURE
Present: who you are now, in one or two sentences.
Past: two or three things you have done that fit the role, with one specific detail each.
Future: why this role is your next step.
Keep it to 60 to 90 seconds. Leave out your hometown, hobbies and family unless they connect to the job.

WORKED EXAMPLE (a made-up fresher, to show the structure)
"I'm a final-year computer science student at a college in Chennai, and I enjoy building small web applications.
In my third year I built an attendance tracker for my department using React and Firebase. About 200 students used it during the semester, and I learned a lot about fixing bugs that real users find. I also did a six-week internship at a local software firm, where I wrote test cases for their billing module.
I'm looking for a role where I can keep building software that people actually use, and that's why this developer role interested me."

WHY IT WORKS
It is short, every sentence is about work, and the numbers (200 students, six weeks) make it believable. Replace each detail with your own; never claim something you can't talk about for two minutes, because the next question will be about it.

COMMON MISTAKES
1. Reading your resume line by line.
2. Starting with "My name is..." when they already have your resume in front of them.
3. A memorised script that sounds memorised. Know the three parts, not the exact words.`,
      },
    ],
    printableCheatSheet: `TELL ME ABOUT YOURSELF
Present -> Past -> Future, 60 to 90 seconds
2 or 3 specific things you've done, each with one number or detail
End with why this role is your next step
Skip hometown, hobbies, family unless they connect to the job`,
  },
};
