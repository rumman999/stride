// In-memory fixtures for the frontend-only demo build (DEMO_STATIC=1).
// Nothing here talks to a server; these values stand in for Convex query results.
// Demo accounts match the login page's credentials.json (password: "pass").

const NOW = Date.UTC(2026, 10, 20, 9, 0, 0);
const DAY = 24 * 60 * 60 * 1000;

type Row = { _id: string; [k: string]: unknown };

export const users: Row[] = [
  {
    _id: 'user_admin',
    name: 'Demo Admin',
    email: 'admin@uiu.bd',
    role: 'admin',
    avatarUrl: null,
    aboutMd: 'Runs the platform.',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_t1',
    name: 'Dr. Ayesha Karim',
    email: 'sidratul@uiu.bd',
    role: 'teacher',
    avatarUrl: null,
    aboutMd: 'Teaches programming fundamentals.',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_t2',
    name: 'Tanvin Hasan',
    email: 'tanvin@uiu.bd',
    role: 'teacher',
    avatarUrl: null,
    aboutMd: 'Data structures and algorithms.',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_s1',
    name: 'Rafi Ahmed',
    email: 'ffaisal23@uiu.bd',
    role: 'student',
    avatarUrl: null,
    aboutMd: '',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_s2',
    name: 'Nila Chowdhury',
    email: 'rhasan21@uiu.bd',
    role: 'student',
    avatarUrl: null,
    aboutMd: '',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_s3',
    name: 'Imran Siddiqui',
    email: 'student3@demo.local',
    role: 'student',
    avatarUrl: null,
    aboutMd: '',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'user_s4',
    name: 'Sara Mahmud',
    email: 'student4@demo.local',
    role: 'student',
    avatarUrl: null,
    aboutMd: '',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const DEMO_PASSWORD = 'pass';

export const sections: Row[] = [
  {
    _id: 'sec_101',
    name: 'CSE 101 - Introduction to Programming',
    aboutMd: 'C fundamentals, control flow and functions.',
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'sec_215',
    name: 'CSE 215 - Data Structures',
    aboutMd: 'Arrays, linked lists, stacks, queues, trees.',
    createdAt: NOW,
    updatedAt: NOW,
  },
];

const sectionTeachers = [
  { sectionId: 'sec_101', teacherId: 'user_t1' },
  { sectionId: 'sec_215', teacherId: 'user_t2' },
];
const sectionStudents = [
  { sectionId: 'sec_101', studentId: 'user_s1' },
  { sectionId: 'sec_101', studentId: 'user_s2' },
  { sectionId: 'sec_101', studentId: 'user_s3' },
  { sectionId: 'sec_215', studentId: 'user_s1' },
  { sectionId: 'sec_215', studentId: 'user_s4' },
];

export const activities: Row[] = [
  {
    _id: 'act_1',
    sectionId: 'sec_101',
    title: 'Lab 1: Variables and I/O',
    type: 'class',
    startTime: NOW - 2 * DAY,
    endTime: NOW - 2 * DAY + 3600_000,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'act_2',
    sectionId: 'sec_101',
    title: 'Midterm Exam',
    type: 'exam',
    startTime: NOW + 5 * DAY,
    endTime: NOW + 5 * DAY + 7200_000,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    _id: 'act_3',
    sectionId: 'sec_215',
    title: 'Lab 3: Linked Lists',
    type: 'class',
    startTime: NOW + DAY,
    endTime: NOW + DAY + 3600_000,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const problems: Row[] = [
  {
    _id: 'prob_1',
    createdBy: 'user_t1',
    title: 'Sum of Two Numbers',
    contentMd: 'Read two integers `a` and `b` and print their sum.',
    createdAt: NOW,
    updatedAt: NOW,
    testCaseCount: 2,
  },
  {
    _id: 'prob_2',
    createdBy: 'user_t1',
    title: 'Largest of Three',
    contentMd: 'Read three integers and print the largest.',
    createdAt: NOW,
    updatedAt: NOW,
    testCaseCount: 2,
  },
  {
    _id: 'prob_3',
    createdBy: 'user_t2',
    title: 'Reverse a Linked List',
    contentMd: 'Reverse a singly linked list in place and return its head.',
    createdAt: NOW,
    updatedAt: NOW,
    testCaseCount: 3,
  },
];

const problemIos: Row[] = [
  { _id: 'io_1', problemId: 'prob_1', inputData: '2 3', outputData: '5', ioOrder: 0 },
  { _id: 'io_2', problemId: 'prob_1', inputData: '-4 10', outputData: '6', ioOrder: 1 },
  { _id: 'io_3', problemId: 'prob_2', inputData: '1 9 4', outputData: '9', ioOrder: 0 },
  { _id: 'io_4', problemId: 'prob_2', inputData: '7 7 2', outputData: '7', ioOrder: 1 },
];

const activityProblems: Row[] = [
  { _id: 'ap_1', activityId: 'act_1', problemId: 'prob_1', problemOrder: 0, createdAt: NOW },
  { _id: 'ap_2', activityId: 'act_1', problemId: 'prob_2', problemOrder: 1, createdAt: NOW },
  { _id: 'ap_3', activityId: 'act_3', problemId: 'prob_3', problemOrder: 0, createdAt: NOW },
];

export const tags: Row[] = [
  { _id: 'tag_help', name: 'help' },
  { _id: 'tag_c', name: 'c' },
  { _id: 'tag_ds', name: 'data-structures' },
];

export const posts: Row[] = [
  {
    _id: 'post_1',
    authorId: 'user_s1',
    authorName: 'Rafi Ahmed',
    title: 'Why does my scanf loop forever?',
    contentMd: 'I call `scanf` inside a `while` loop and it never ends when the input is invalid. Any ideas?',
    score: 12,
    userVote: 0,
    commentCount: 3,
    tags: [tags[0], tags[1]],
    createdAt: NOW - DAY,
    updatedAt: NOW - DAY,
  },
  {
    _id: 'post_2',
    authorId: 'user_t2',
    authorName: 'Tanvin Hasan',
    title: 'Reminder: lab 3 reading',
    contentMd: "Please read the linked-list chapter before Monday's lab.",
    score: 5,
    userVote: 0,
    commentCount: 1,
    tags: [tags[2]],
    createdAt: NOW - 3 * DAY,
    updatedAt: NOW - 3 * DAY,
  },
];

// Shape returned by dashboard:getDashboardData; the same object serves every role in the demo.
export const dashboard = {
  role: 'admin',
  stats: {
    totalUsers: users.length,
    totalStudents: users.filter((u) => u.role === 'student').length,
    totalTeachers: users.filter((u) => u.role === 'teacher').length,
    totalAdmins: users.filter((u) => u.role === 'admin').length,
    totalSections: sections.length,
    totalProblems: problems.length,
    totalPosts: posts.length,
    totalMessages: 24,
    totalComments: 9,
    totalActivities: activities.length,
    totalResources: 4,
    totalSubmissions: 37,
    acceptedSubmissions: 21,
    totalSnapshots: 58,
    enrolledSections: 2,
    sectionsTaught: 1,
    problemsCreated: 2,
    upcomingActivitiesCount: 2,
  },
  charts: {
    roleDistribution: [
      { name: 'Students', value: 4 },
      { name: 'Teachers', value: 2 },
      { name: 'Admins', value: 1 },
    ],
    submissionTrend: Array.from({ length: 7 }, (_, i) => ({
      date: new Date(NOW - (6 - i) * DAY).toISOString().split('T')[0],
      count: [3, 6, 4, 9, 5, 7, 3][i],
    })),
    verdictDistribution: [
      { name: 'Accepted', value: 21 },
      { name: 'Wrong Answer', value: 11 },
      { name: 'Runtime Error', value: 5 },
    ],
  },
  recentSubmissions: [
    {
      _id: 'sub_1',
      authorName: 'Rafi Ahmed',
      problemTitle: 'Sum of Two Numbers',
      verdict: 'Accepted',
      submittedAt: NOW - 3600_000,
    },
    {
      _id: 'sub_2',
      authorName: 'Nila Chowdhury',
      problemTitle: 'Largest of Three',
      verdict: 'Wrong Answer',
      submittedAt: NOW - 7200_000,
    },
  ],
  recentPosts: posts.map((p) => ({ _id: p._id, title: p.title, authorName: p.authorName, createdAt: p.createdAt })),
  upcomingActivities: activities
    .filter((a) => (a.startTime as number) > NOW)
    .map((a) => ({
      _id: a._id,
      title: a.title,
      type: a.type,
      startTime: a.startTime,
      endTime: a.endTime,
      sectionName: sections.find((s) => s._id === a.sectionId)?.name ?? '',
    })),
};

const byId = (rows: Row[], id: unknown) => rows.find((r) => r._id === id) ?? null;
const usersOf = (ids: string[]) => ids.map((id) => byId(users, id)).filter(Boolean);

// Query handlers keyed by "module:function", mirroring src/convex/*.ts.
export const queries: Record<string, (a: any) => unknown> = {
  'users:get': (a) => byId(users, a.userId ?? a.id),
  'users:list': () => users,
  'users:listByRole': (a) => users.filter((u) => u.role === a.role),
  'users:getProfileData': (a) => byId(users, a.userId),
  'sections:get': (a) => byId(sections, a.sectionId ?? a.id),
  'sections:list': () => sections,
  'sections:listWithMembers': () =>
    sections.map((s) => ({
      ...s,
      teachers: usersOf(sectionTeachers.filter((r) => r.sectionId === s._id).map((r) => r.teacherId)),
      students: usersOf(sectionStudents.filter((r) => r.sectionId === s._id).map((r) => r.studentId)),
    })),
  'sections:listTeachers': (a) =>
    usersOf(sectionTeachers.filter((r) => r.sectionId === a.sectionId).map((r) => r.teacherId)),
  'sections:listStudents': (a) =>
    usersOf(sectionStudents.filter((r) => r.sectionId === a.sectionId).map((r) => r.studentId)),
  'sections:listSectionsByTeacher': (a) =>
    sectionTeachers.filter((r) => r.teacherId === a.teacherId).map((r) => byId(sections, r.sectionId)),
  'sections:listSectionsByStudent': (a) =>
    sectionStudents.filter((r) => r.studentId === a.studentId).map((r) => byId(sections, r.sectionId)),
  'activities:get': (a) => byId(activities, a.activityId ?? a.id),
  'activities:listBySection': (a) => activities.filter((x) => x.sectionId === a.sectionId),
  'activities:listAllByUser': () => activities,
  'activities:listProblems': (a) =>
    activityProblems
      .filter((r) => r.activityId === a.activityId)
      .sort((x, y) => (x.problemOrder as number) - (y.problemOrder as number))
      .map((r) => ({ ...r, problem: byId(problems, r.problemId) })),
  'problems:get': (a) => byId(problems, a.id ?? a.problemId),
  'problems:list': () => problems,
  'problems:listByCreator': (a) => problems.filter((p) => p.createdBy === a.userId),
  'problems:listIO': (a) => problemIos.filter((io) => io.problemId === a.problemId),
  'posts:get': (a) => byId(posts, a.id),
  'posts:list': () => posts,
  'posts:listByAuthor': (a) => posts.filter((p) => p.authorId === a.userId),
  'posts:listTags': () => tags,
  'dashboard:getDashboardData': () => dashboard,
};

// Mutations succeed without persisting anything; the demo is read-only.
export const mutations: Record<string, (a: any) => unknown> = {
  'users:login': (a) => {
    const user = users.find((u) => u.email === a.email);
    if (!user || a.passwordHash !== DEMO_PASSWORD) return null;
    return { userId: user._id, name: user.name, email: user.email, role: user.role, avatarUrl: null };
  },
};
