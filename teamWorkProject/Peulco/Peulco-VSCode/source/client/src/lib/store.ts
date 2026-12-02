import { buildCurriculum, type AppData, type CourseClass, type Role, type Subject, createInitialData } from "./course-data";

const STORAGE_KEY = "petik-course-v1";
const EVENT_NAME = "petik-store-change";
let temporarySessionUserId: string | null = null;

export function getData(): AppData {
  if (typeof window === "undefined") return createInitialData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as AppData;
    if (parsed.version !== 1 || !Array.isArray(parsed.users) || !Array.isArray(parsed.classes)) {
      const initial = createInitialData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    if (!parsed.settings) {
      parsed.settings = { allowStudentRegistration: true, allowInstructorRegistration: true };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return createInitialData();
  }
}

export function updateData(updater: (data: AppData) => AppData | void): AppData {
  const data = getData();
  const updated = updater(data) ?? data;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
  return updated;
}

export function subscribeToData(listener: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT_NAME, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT_NAME, listener);
    window.removeEventListener("storage", listener);
  };
}

export function getCurrentUser(data = getData()) {
  return data.users.find((user) => user.id === (data.sessionUserId ?? temporarySessionUserId)) ?? null;
}

export function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function login(identifier: string, password: string, remember = true, expectedRole?: Role) {
  const data = getData();
  const user = data.users.find((item) => item.username.toLowerCase() === identifier.toLowerCase() || item.email.toLowerCase() === identifier.toLowerCase());
  if (!user || user.password !== password) return { ok: false as const, message: "Email/username atau password belum sesuai." };
  if (expectedRole && user.role !== expectedRole) {
    const roleLabel = { student: "Siswa", instructor: "Instructor", admin: "Admin" }[user.role];
    return { ok: false as const, message: `Akun ini terdaftar sebagai ${roleLabel}. Pilih peran yang sesuai untuk masuk.` };
  }
  if (user.status === "pending") return { ok: false as const, message: "Akun Instructor masih menunggu persetujuan Admin." };
  if (user.status === "disabled") return { ok: false as const, message: "Akun ini sedang dinonaktifkan. Hubungi Admin." };
  temporarySessionUserId = remember ? null : user.id;
  updateData((draft) => { draft.sessionUserId = remember ? user.id : null; });
  return { ok: true as const, user };
}

export function registerUser(input: { name: string; username: string; email: string; password: string; role: Role; classId?: string }) {
  const data = getData();
  if (data.users.some((user) => user.username.toLowerCase() === input.username.toLowerCase() || user.email.toLowerCase() === input.email.toLowerCase())) {
    return { ok: false as const, message: "Username atau email sudah terdaftar." };
  }
  if (input.role === "admin") return { ok: false as const, message: "Pendaftaran Admin hanya dapat dilakukan oleh Admin." };
  const registrationEnabled = input.role === "student" ? data.settings.allowStudentRegistration : data.settings.allowInstructorRegistration;
  if (!registrationEnabled) return { ok: false as const, message: `Pendaftaran ${input.role === "student" ? "Siswa" : "Instructor"} sedang ditutup oleh Admin.` };
  if (input.role === "student" && !input.classId) return { ok: false as const, message: "Pilih satu kelas untuk melanjutkan." };
  const chosenClass = data.classes.find((courseClass) => courseClass.id === input.classId && courseClass.active);
  if (input.role === "student" && !chosenClass) return { ok: false as const, message: "Kelas tidak tersedia." };
  const user = {
    id: createId(input.role),
    username: input.username.trim(),
    email: input.email.trim(),
    password: input.password,
    name: input.name.trim(),
    role: input.role,
    status: input.role === "instructor" ? "pending" as const : "active" as const,
    classId: input.role === "student" ? input.classId : undefined,
    assignedClassIds: [] as string[],
    createdAt: new Date().toISOString(),
  };
  updateData((draft) => {
    draft.users.push(user);
    if (input.role === "student") draft.completedLessonIdsByUser[user.id] = [];
  });
  return { ok: true as const, user };
}

export function logout() {
  temporarySessionUserId = null;
  updateData((data) => { data.sessionUserId = null; });
}

export function notify(data: AppData, notification: { title: string; body: string; type: "material" | "essay" | "question" | "progress" | "announcement"; classId?: string; userId?: string; recipientRole?: Role }) {
  data.notifications.unshift({ id: createId("notice"), ...notification, read: false, createdAt: new Date().toISOString() });
}

export function lessonsForClass(data: AppData, classId: string) {
  return data.modules.filter((module) => module.classId === classId).flatMap((module) => module.topics.flatMap((topic) => topic.lessons.map((lesson) => ({ ...lesson, moduleId: module.id, moduleTitle: module.title, topicTitle: topic.title, subject: module.subject }))));
}

export function progressForUser(data: AppData, userId: string, classId: string) {
  const lessons = lessonsForClass(data, classId);
  const completed = data.completedLessonIdsByUser[userId] ?? [];
  const done = lessons.filter((lesson) => completed.includes(lesson.id)).length;
  return { total: lessons.length, done, percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0 };
}

export function addClassMaterial(classId: string, subject: Subject, moduleTitle: string, topicTitle: string, lessonTitle: string, summary: string) {
  updateData((data) => {
    let module = data.modules.find((item) => item.classId === classId && item.subject === subject && item.title === moduleTitle);
    if (!module) {
      module = { id: createId("module"), classId, subject, title: moduleTitle, description: "Materi terbaru dari Instructor.", topics: [] };
      data.modules.push(module);
    }
    let topic = module.topics.find((item) => item.title === topicTitle);
    if (!topic) {
      topic = { id: createId("topic"), title: topicTitle, lessons: [] };
      module.topics.push(topic);
    }
    topic.lessons.push({ id: createId("lesson"), title: lessonTitle, minutes: 15, summary, content: summary });
    notify(data, { title: "Materi baru ditambahkan", body: `${subject}: ${lessonTitle}`, type: "material", classId, recipientRole: "student" });
  });
}

function removeLinkedLessonData(data: AppData, lessonIds: string[]) {
  const removedLessons = new Set(lessonIds);
  const removedQuizzes = new Set(data.quizzes.filter((quiz) => removedLessons.has(quiz.lessonId)).map((quiz) => quiz.id));
  data.quizzes = data.quizzes.filter((quiz) => !removedQuizzes.has(quiz.id));
  data.submissions = data.submissions.filter((submission) => !removedQuizzes.has(submission.quizId));
  Object.entries(data.completedLessonIdsByUser).forEach(([userId, completed]) => {
    data.completedLessonIdsByUser[userId] = completed.filter((lessonId) => !removedLessons.has(lessonId));
  });
  data.notes.forEach((note) => {
    if (note.lessonId && removedLessons.has(note.lessonId)) note.lessonId = undefined;
  });
  data.discussions.forEach((discussion) => {
    if (discussion.lessonId && removedLessons.has(discussion.lessonId)) discussion.lessonId = undefined;
  });
}

export function editClassModule(classId: string, moduleId: string, title: string, description: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    if (module) { module.title = title; module.description = description; }
  });
}

export function editClassTopic(classId: string, moduleId: string, topicId: string, title: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    const topic = module?.topics.find((item) => item.id === topicId);
    if (topic) topic.title = title;
  });
}

export function editClassMaterial(classId: string, moduleId: string, topicId: string, lessonId: string, title: string, summary: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    const topic = module?.topics.find((item) => item.id === topicId);
    const lesson = topic?.lessons.find((item) => item.id === lessonId);
    if (lesson) { lesson.title = title; lesson.summary = summary; lesson.content = summary; }
  });
}

export function deleteClassMaterial(classId: string, moduleId: string, topicId: string, lessonId: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    const topic = module?.topics.find((item) => item.id === topicId);
    if (!module || !topic || !topic.lessons.some((item) => item.id === lessonId)) return;
    topic.lessons = topic.lessons.filter((item) => item.id !== lessonId);
    if (!topic.lessons.length) module.topics = module.topics.filter((item) => item.id !== topicId);
    if (!module.topics.length) data.modules = data.modules.filter((item) => item.id !== moduleId);
    removeLinkedLessonData(data, [lessonId]);
  });
}

export function deleteClassTopic(classId: string, moduleId: string, topicId: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    const topic = module?.topics.find((item) => item.id === topicId);
    if (!module || !topic) return;
    const lessonIds = topic.lessons.map((lesson) => lesson.id);
    module.topics = module.topics.filter((item) => item.id !== topicId);
    removeLinkedLessonData(data, lessonIds);
  });
}

export function deleteClassModule(classId: string, moduleId: string) {
  updateData((data) => {
    const module = data.modules.find((item) => item.id === moduleId && item.classId === classId);
    if (!module) return;
    const lessonIds = module.topics.flatMap((topic) => topic.lessons.map((lesson) => lesson.id));
    data.modules = data.modules.filter((item) => item.id !== moduleId);
    removeLinkedLessonData(data, lessonIds);
  });
}

export function addQuiz(classId: string, subject: Subject, moduleId: string, lessonId: string, title: string, passPercent: number, maxAttempts: number, questions: AppData["quizzes"][number]["questions"], showExplanation = true) {
  updateData((data) => {
    data.quizzes.unshift({ id: createId("quiz"), classId, subject, moduleId, lessonId, title, description: `Latihan untuk mapel ${subject}.`, passPercent, maxAttempts, showExplanation, questions });
    data.users.filter((user) => user.role === "student" && user.classId === classId).forEach((student) => notify(data, { title: "Paket soal baru", body: `${title} · ${subject}`, type: "announcement", classId, userId: student.id }));
  });
}

export function createAnnouncement(classId: string, title: string, body: string) {
  updateData((data) => {
    notify(data, { title, body, type: "announcement", classId, recipientRole: "student" });
  });
}

export function className(data: AppData, classId?: string) {
  return data.classes.find((item) => item.id === classId)?.name ?? "Kelas belum ditetapkan";
}

export function updateClassCode(classId: string, code: string) {
  updateData((data) => {
    const courseClass = data.classes.find((item) => item.id === classId);
    if (courseClass) courseClass.code = code;
  });
}

export function resetDemoData() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  }
}
