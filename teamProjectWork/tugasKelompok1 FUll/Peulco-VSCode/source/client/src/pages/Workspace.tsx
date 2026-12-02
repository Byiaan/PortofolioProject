import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import {
  Activity, ArrowDownUp, ArrowRight, Bell, BookOpen, BookOpenCheck, Braces, Check, CheckCheck,
  ChevronDown, ChevronRight, CircleHelp, ClipboardList, Code2, Database, FileText, Gauge,
  GraduationCap, LayoutDashboard, LogOut, Menu, MessageCircle, MoreHorizontal, Pencil, Plus, Route, Search,
  Settings2, ShieldCheck, SlidersHorizontal, Sparkles, StickyNote, Trash2, UserRound, Users, X,
} from "lucide-react";
import type { AppData, CourseModule, Role, Subject, User } from "@/lib/course-data";
import { SUBJECTS } from "@/lib/course-data";
import { addClassMaterial, addQuiz, className, createAnnouncement, createId, deleteClassMaterial, deleteClassModule, deleteClassTopic, editClassMaterial, editClassModule, editClassTopic, getCurrentUser, getData, lessonsForClass, login, logout, notify, progressForUser, updateClassCode, updateData } from "@/lib/store";
import { useAppData } from "@/lib/useAppData";

const roleLabel: Record<Role, string> = { student: "Siswa", instructor: "Instructor", admin: "Admin" };
type CurriculumEditorTarget =
  | { kind: "module"; moduleId: string }
  | { kind: "topic"; moduleId: string; topicId: string }
  | { kind: "lesson"; moduleId: string; topicId: string; lessonId: string };
const navItems = {
  student: [
    { path: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/app/curriculum", label: "Kurikulum", icon: BookOpenCheck },
    { path: "/app/assessments", label: "Soal & Nilai", icon: ClipboardList },
    { path: "/app/questions", label: "Tanya Jawab", icon: MessageCircle },
    { path: "/app/notifications", label: "Notifikasi", icon: Bell },
    { path: "/app/notes", label: "Catatan Saya", icon: StickyNote },
  ],
  instructor: [
    { path: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/app/curriculum", label: "Kurikulum", icon: BookOpenCheck },
    { path: "/app/assessments", label: "Soal & Penilaian", icon: ClipboardList },
    { path: "/app/questions", label: "Tanya Jawab", icon: MessageCircle },
    { path: "/app/notifications", label: "Notifikasi", icon: Bell },
    { path: "/app/notes", label: "Catatan Saya", icon: StickyNote },
  ],
  admin: [
    { path: "/app/users", label: "Pengguna", icon: Users },
    { path: "/app/classes", label: "Kode & Kelas", icon: GraduationCap },
    { path: "/app/settings", label: "Pengaturan", icon: Settings2 },
    { path: "/app/notes", label: "Catatan Saya", icon: StickyNote },
  ],
};

const titleBySection: Record<string, string> = {
  dashboard: "Dashboard", curriculum: "Kurikulum & Roadmap", assessments: "Soal & Penilaian", questions: "Tanya Jawab", notifications: "Notifikasi", notes: "Catatan Saya", users: "Manajemen Pengguna", classes: "Kelas & Kode Kelas", settings: "Pengaturan Sistem",
};

function shortName(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
function timeLabel(value: string) {
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}
function visibleNotifications(data: AppData, user: User) {
  return data.notifications.filter((item) => {
    const userMatch = item.userId === user.id;
    const classMatch = Boolean(item.classId && [user.classId, ...user.assignedClassIds].includes(item.classId));
    const roleMatch = item.recipientRole === user.role;
    return userMatch || (classMatch && roleMatch) || (!item.userId && !item.classId && roleMatch);
  });
}

export default function Workspace() {
  const data = useAppData();
  const [, setLocation] = useLocation();
  const user = getCurrentUser(data);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(user?.classId ?? user?.assignedClassIds[0] ?? "");
  const [sortAsc, setSortAsc] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

  if (!user) return <div className="auth-required"><div><span className="auth-required-icon"><ShieldCheck size={28} /></span><h1>Masuk untuk melanjutkan</h1><p>Workspace Peulco hanya tersedia setelah kamu masuk ke akun.</p><Link className="button button-primary" href="/login">Masuk <ArrowRight size={17} /></Link></div></div>;
  if (user.status !== "active") return <div className="auth-required"><div><h1>Akun belum aktif</h1><p>Status akunmu masih {user.status === "pending" ? "menunggu persetujuan Admin" : "dinonaktifkan"}.</p><button className="button button-secondary" onClick={() => { logout(); setLocation("/login"); }}>Kembali ke login</button></div></div>;

  const section = window.location.pathname.split("/")[2] || "dashboard";
  const title = titleBySection[section] ?? "Dashboard";
  const items = navItems[user.role];
  const notices = visibleNotifications(data, user);
  const unread = notices.filter((item) => !item.read).length;
  const availableClasses = user.role === "student" ? data.classes.filter((courseClass) => courseClass.id === user.classId) : user.role === "instructor" ? data.classes.filter((courseClass) => user.assignedClassIds.includes(courseClass.id)) : data.classes;
  const activeClassId = user.role === "student" ? user.classId ?? "" : availableClasses.some((courseClass) => courseClass.id === selectedClassId) ? selectedClassId : availableClasses[0]?.id ?? "";
  const activeClass = data.classes.find((courseClass) => courseClass.id === activeClassId);
  const allowed = items.some((item) => item.path.endsWith(`/${section}`)) || (section === "dashboard" && user.role !== "admin");

  if (!allowed) return <div className="auth-required"><div><h1>Halaman ini tidak tersedia</h1><p>Halaman yang diminta tidak sesuai dengan akses akunmu.</p><Link className="button button-primary" href={user.role === "admin" ? "/app/users" : "/app/dashboard"}>Kembali ke dashboard</Link></div></div>;

  return (
    <div className="workspace">
      {mobileOpen && <button className="sidebar-scrim" aria-label="Tutup navigasi" onClick={() => setMobileOpen(false)} />}
      <aside className={`app-sidebar ${mobileOpen ? "open" : ""}`}>
        <Link className="sidebar-brand" href="/app/dashboard"><span className="brand-mark"><RouteIcon /></span><span><b>Peulco</b><small>ULTIMATE COURSE</small></span><button className="sidebar-close" onClick={(event) => { event.preventDefault(); setMobileOpen(false); }} aria-label="Tutup menu"><X size={18} /></button></Link>
        <div className="sidebar-caption">MENU UTAMA</div>
        <nav className="side-nav">{items.map(({ path, label, icon: Icon }) => <Link onClick={() => setMobileOpen(false)} href={path} className={`side-link ${section === path.split("/").pop() ? "active" : ""}`} key={path}><Icon size={18} /><span>{label}</span>{path.endsWith("notifications") && unread > 0 && <b className="nav-badge">{unread}</b>}</Link>)}</nav>
        {user.role !== "admin" && <div className="sidebar-course"><span className="sidebar-course-icon"><Code2 size={16} /></span><div><small>KELAS AKTIF</small><b>{activeClass?.name.replace("PeTIK ", "") ?? "Belum ada kelas"}</b></div><span className="online-dot" /></div>}
        <div className="sidebar-bottom"><span className="help-symbol"><CircleHelp size={17} /></span><span><b>Butuh bantuan?</b><small>Tanyakan di ruang diskusi</small></span><ChevronRight size={16} /></div>
      </aside>

      <div className="workspace-main">
        <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Buka navigasi"><Menu size={21} /></button><div className="breadcrumbs"><span>Peulco</span><ChevronRight size={14} /><b>{title}</b></div></div><div className="topbar-right"><label className="global-search"><Search size={17} /><input placeholder={user.role === "instructor" && section === "dashboard" ? "Cari nama siswa..." : "Cari di halaman"} value={searchText} onChange={(event) => setSearchText(event.target.value)} aria-label="Cari" /><kbd>⌘ K</kbd></label><Link className="topbar-notice" href="/app/notifications" aria-label={`${unread} notifikasi belum dibaca`}><Bell size={19} />{unread > 0 && <i>{unread}</i>}</Link><span className="topbar-divider" /><button className="profile-chip" onClick={() => { logout(); setLocation("/login"); }} title="Keluar"><span className={`profile-avatar ${user.role}`}>{shortName(user.name)}</span><span className="profile-name"><b>{user.name}</b><small>{roleLabel[user.role]}</small></span><LogOut size={16} /></button></div></header>
        <main className="workspace-content">
          <div className="page-title-row"><div><span className="page-eyebrow">{user.role === "admin" ? "PANEL ADMIN" : activeClass?.name.toUpperCase() ?? "RUANG BELAJAR PEULCO"}</span><h1>{title}</h1></div>{user.role === "instructor" && availableClasses.length > 1 && <label className="class-select-label">Kelas<select value={activeClassId} onChange={(event) => setSelectedClassId(event.target.value)}>{availableClasses.map((courseClass) => <option key={courseClass.id} value={courseClass.id}>{courseClass.name}</option>)}</select><ChevronDown size={15} /></label>}</div>
          {user.role !== "admin" && !activeClassId && <div className="empty-state"><GraduationCap size={27} /><h3>Belum ada kelas yang ditugaskan</h3><p>Minta Admin menetapkan kelas untuk akun ini.</p></div>}
          {section === "dashboard" && user.role === "student" && activeClassId && <StudentDashboard data={data} user={user} classId={activeClassId} />}
          {section === "dashboard" && user.role === "instructor" && activeClassId && <InstructorDashboard data={data} classId={activeClassId} searchText={searchText} filterStatus={filterStatus} setFilterStatus={setFilterStatus} sortAsc={sortAsc} setSortAsc={setSortAsc} />}
          {(section === "users" || section === "classes") && user.role === "admin" && <AdminManagement data={data} section={section} />}
          {section === "settings" && user.role === "admin" && <AdminSettings data={data} />}
          {section === "curriculum" && activeClassId && <CurriculumPage data={data} user={user} classId={activeClassId} />}
          {section === "assessments" && activeClassId && <AssessmentsPage data={data} user={user} classId={activeClassId} />}
          {section === "questions" && activeClassId && <QuestionsPage data={data} user={user} classId={activeClassId} />}
          {section === "notifications" && <NotificationsPage data={data} user={user} />}
          {section === "notes" && <NotesPage data={data} user={user} />}
        </main>
        <footer className="workspace-footer"><span>Peulco · PeTIK Ultimate Course · MVP Lokal</span><span>Belajar dengan arah <span className="footer-star">✳</span></span></footer>
      </div>
    </div>
  );
}

function RouteIcon() { return <Route size={20} />; }

function StudentDashboard({ data, user, classId }: { data: AppData; user: User; classId: string }) {
  const progress = progressForUser(data, user.id, classId);
  const doneIds = data.completedLessonIdsByUser[user.id] ?? [];
  const lessons = lessonsForClass(data, classId);
  const next = lessons.find((lesson) => !doneIds.includes(lesson.id));
  const mySubmissions = data.submissions.filter((submission) => submission.userId === user.id);
  const graded = mySubmissions.filter((submission) => submission.status === "graded");
  const quizIds = [...new Set(graded.map((submission) => submission.quizId))];
  const bestScores = quizIds.map((quizId) => Math.max(...graded.filter((submission) => submission.quizId === quizId).map((submission) => submission.score ?? 0)));
  const avgScore = bestScores.length ? Math.round(bestScores.reduce((total, score) => total + score, 0) / bestScores.length) : null;
  const courses = SUBJECTS.map((subject) => {
    const subjectLessons = lessons.filter((lesson) => lesson.subject === subject);
    const count = subjectLessons.filter((lesson) => doneIds.includes(lesson.id)).length;
    return { subject, total: subjectLessons.length, done: count, percent: subjectLessons.length ? Math.round(count / subjectLessons.length * 100) : 0 };
  });
  const latestNotice = visibleNotifications(data, user).slice(0, 1)[0];
  return <div className="page-stack">
    <section className="welcome-banner"><div className="welcome-copy"><span className="welcome-kicker"><Sparkles size={14} /> SELAMAT BELAJAR</span><h2>Halo, {user.name.split(" ")[0]} <span>—</span> siap lanjut?</h2><p>Setiap materi yang kamu selesaikan membawamu makin dekat ke tujuan.</p><Link href="/app/curriculum" className="welcome-link">Lanjutkan belajar <ArrowRight size={16} /></Link></div><div className="welcome-art"><div className="welcome-ring ring-one" /><div className="welcome-ring ring-two" /><div className="welcome-stat"><span className="welcome-stat-icon"><BookOpenCheck size={19} /></span><b>{progress.percent}%</b><small>progres kelas</small></div><span className="welcome-sparkle">✳</span></div></section>
    <div className="metric-grid"><MetricCard icon={Gauge} label="Progres kelas" value={`${progress.percent}%`} caption={`${progress.done} dari ${progress.total} materi selesai`} color="teal" /><MetricCard icon={ClipboardList} label="Latihan dikerjakan" value={String(mySubmissions.length)} caption={avgScore === null ? "Belum ada penilaian" : `Nilai rata-rata ${avgScore}%`} color="violet" /><MetricCard icon={MessageCircle} label="Ruang diskusi" value={String(data.discussions.filter((item) => item.classId === classId && !item.hidden).length)} caption="Pertanyaan di kelasmu" color="amber" /></div>
    <div className="dashboard-grid dashboard-grid-main"><section className="panel course-progress-panel"><div className="panel-heading"><div><span className="panel-eyebrow">PERJALANAN BELAJAR</span><h3>Progres per mata pelajaran</h3></div><Link href="/app/curriculum" className="panel-action">Lihat roadmap <ArrowRight size={15} /></Link></div><div className="subject-progress-list">{courses.map(({ subject, total, done, percent }) => <div className="subject-progress-row" key={subject}><span className={`subject-symbol ${subject === "Web Lanjutan" ? "symbol-web" : "symbol-db"}`}>{subject === "Web Lanjutan" ? <Braces size={18} /> : <Database size={18} />}</span><div className="subject-progress-info"><div className="subject-progress-title"><b>{subject}</b><small>{done}/{total} materi</small></div><div className="progress-track"><span style={{ width: `${percent}%` }} /></div></div><strong>{percent}%</strong></div>)}</div><div className="panel-footnote"><span className="online-dot" /> Roadmap tersimpan otomatis di browser ini</div></section><section className="panel next-lesson-panel"><div className="panel-heading"><div><span className="panel-eyebrow">LANGKAH SELANJUTNYA</span><h3>Materi berikutnya</h3></div><span className="next-index">{String(progress.done + 1).padStart(2, "0")}</span></div>{next ? <><div className="next-lesson-tag">{next.subject}</div><h4>{next.title}</h4><p>{next.summary}</p><div className="lesson-meta"><span><BookOpen size={15} /> {next.minutes} menit</span><span>Materi inti</span></div><Link href="/app/curriculum" className="button button-primary button-full">Buka materi <ArrowRight size={16} /></Link></> : <div className="all-done"><CheckCheck size={27} /><b>Roadmap selesai!</b><span>Kerja bagus, semua materi sudah ditandai.</span></div>}</section></div>
    <div className="dashboard-grid dashboard-grid-lower"><section className="panel"><div className="panel-heading"><div><span className="panel-eyebrow">KELASMU</span><h3>Teruskan dari mata pelajaran</h3></div></div><div className="subject-cards">{courses.map(({ subject, total, done, percent }) => <Link href="/app/curriculum" className="subject-tile" key={subject}><span className={`subject-symbol ${subject === "Web Lanjutan" ? "symbol-web" : "symbol-db"}`}>{subject === "Web Lanjutan" ? <Code2 size={18} /> : <Database size={18} />}</span><div><b>{subject}</b><small>{done} dari {total} materi selesai</small></div><div className="tile-progress"><span style={{ width: `${percent}%` }} /></div><ArrowRight size={16} /></Link>)}</div></section><section className="panel recent-panel"><div className="panel-heading"><div><span className="panel-eyebrow">PEMBARUAN</span><h3>Aktivitas terbaru</h3></div><Link href="/app/notifications" className="icon-link" aria-label="Lihat notifikasi"><MoreHorizontal size={20} /></Link></div>{latestNotice ? <div className="activity-item"><span className="activity-icon"><Bell size={16} /></span><div><b>{latestNotice.title}</b><small>{latestNotice.body}</small><time>{timeLabel(latestNotice.createdAt)}</time></div></div> : <EmptyMini text="Belum ada aktivitas baru." />}</section></div>
  </div>;
}

function MetricCard({ icon: Icon, label, value, caption, color }: { icon: typeof Gauge; label: string; value: string; caption: string; color: string }) {
  return <article className="metric-card"><span className={`metric-icon ${color}`}><Icon size={19} /></span><span className="metric-label">{label}</span><b className="metric-value">{value}</b><small>{caption}</small><span className="metric-corner" /></article>;
}

function InstructorDashboard({ data, classId, searchText, filterStatus, setFilterStatus, sortAsc, setSortAsc }: { data: AppData; classId: string; searchText: string; filterStatus: string; setFilterStatus: (value: string) => void; sortAsc: boolean; setSortAsc: (value: boolean) => void }) {
  const students = data.users.filter((user) => user.role === "student" && user.classId === classId && user.status === "active");
  const rows = students.map((student) => ({ user: student, progress: progressForUser(data, student.id, classId) }));
  const pendingEssays = data.submissions.filter((submission) => submission.status === "pending" && data.quizzes.find((quiz) => quiz.id === submission.quizId)?.classId === classId);
  const pendingQuestions = data.discussions.filter((item) => item.classId === classId && item.status === "unanswered" && !item.hidden);
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.progress.percent, 0) / rows.length) : 0;
  const visibleRows = rows.filter(({ user, progress }) => user.name.toLowerCase().includes(searchText.toLowerCase()) && (filterStatus === "all" || (filterStatus === "needs" ? progress.percent < 30 : progress.percent >= 30))).sort((a, b) => sortAsc ? a.progress.percent - b.progress.percent : b.progress.percent - a.progress.percent);
  const attention = rows.filter((row) => row.progress.percent < 30);
  return <div className="page-stack"><div className="instructor-summary"><div className="instructor-summary-copy"><span className="panel-eyebrow">RINGKASAN KELAS</span><h2>Progres belajar yang terlihat.</h2><p>Pantau ritme kelas, cari siswa yang perlu dukungan, dan lanjutkan dari aksi yang penting.</p></div><div className="class-average"><div className="average-ring" style={{ background: `conic-gradient(var(--teal) ${average * 3.6}deg, #eaf0f3 ${average * 3.6}deg)` }}><span>{average}%</span></div><small>Rata-rata kelas</small></div></div>
    <div className="metric-grid"><MetricCard icon={Users} label="Siswa aktif" value={String(students.length)} caption={`${attention.length} perlu perhatian`} color="teal" /><MetricCard icon={ClipboardList} label="Esai menunggu" value={String(pendingEssays.length)} caption="Perlu dinilai manual" color="amber" /><MetricCard icon={MessageCircle} label="Q&A terbuka" value={String(pendingQuestions.length)} caption="Belum dijawab" color="violet" /><MetricCard icon={CheckCheck} label="Tuntas" value={String(rows.filter((row) => row.progress.percent === 100).length)} caption="Siswa mencapai 100%" color="green" /></div>
    <section className="panel table-panel"><div className="panel-heading"><div><span className="panel-eyebrow">PEMANTAUAN SISWA</span><h3>Progres per siswa</h3></div><div className="table-tools"><label className="filter-select"><SlidersHorizontal size={15} /><select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}><option value="all">Semua siswa</option><option value="needs">Butuh perhatian</option><option value="active">Progres ≥ 30%</option></select></label><button className="icon-button" onClick={() => setSortAsc(!sortAsc)} title="Urutkan progres"><ArrowDownUp size={16} /></button></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>SISWA</th><th>KELAS</th><th>PROGRES</th><th>MATERI</th><th>STATUS</th></tr></thead><tbody>{visibleRows.map(({ user, progress }) => <tr key={user.id}><td><div className="table-person"><span className="profile-avatar student">{shortName(user.name)}</span><span><b>{user.name}</b><small>{user.email}</small></span></div></td><td>{className(data, classId)}</td><td><div className="table-progress"><span className="progress-track"><span style={{ width: `${progress.percent}%` }} /></span><b>{progress.percent}%</b></div></td><td>{progress.done}/{progress.total}</td><td><span className={`status-pill ${progress.percent < 30 ? "needs" : progress.percent === 100 ? "complete" : "ongoing"}`}><i />{progress.percent < 30 ? "Perlu perhatian" : progress.percent === 100 ? "Tuntas" : "Berjalan"}</span></td></tr>)}</tbody></table>{visibleRows.length === 0 && <EmptyMini text="Tidak ada siswa yang cocok dengan pencarian/filter." />}</div><div className="table-footer"><span>Menampilkan {visibleRows.length} dari {students.length} siswa</span><span><span className="status-dot teal" /> Data progres kelas</span></div></section>
    <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><span className="panel-eyebrow">PERLU TINDAKAN</span><h3>Esai belum dinilai</h3></div><span className="count-pill">{pendingEssays.length}</span></div>{pendingEssays.length ? <div className="compact-list">{pendingEssays.slice(0, 4).map((submission) => { const quiz = data.quizzes.find((item) => item.id === submission.quizId); const student = data.users.find((item) => item.id === submission.userId); return <div className="compact-item" key={submission.id}><span className="compact-icon amber"><FileText size={16} /></span><span><b>{student?.name ?? "Siswa"}</b><small>{quiz?.subject} · {quiz?.title}</small></span><Link href="/app/assessments" className="compact-arrow"><ArrowRight size={16} /></Link></div>; })}</div> : <EmptyMini text="Semua esai sudah dinilai." />}</section><section className="panel"><div className="panel-heading"><div><span className="panel-eyebrow">PERLU TINDAKAN</span><h3>Pertanyaan terbuka</h3></div><span className="count-pill">{pendingQuestions.length}</span></div>{pendingQuestions.length ? <div className="compact-list">{pendingQuestions.slice(0, 4).map((discussion) => <div className="compact-item" key={discussion.id}><span className="compact-icon violet"><MessageCircle size={16} /></span><span><b>{discussion.userName}</b><small>{discussion.question}</small></span><Link href="/app/questions" className="compact-arrow"><ArrowRight size={16} /></Link></div>)}</div> : <EmptyMini text="Tidak ada pertanyaan yang menunggu." />}</section></div>
  </div>;
}

function CurriculumPage({ data, user, classId }: { data: AppData; user: User; classId: string }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [activeLessonId, setActiveLessonId] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [subject, setSubject] = useState<Subject>("Web Lanjutan");
  const [moduleTitle, setModuleTitle] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [message, setMessage] = useState("");
  const [editorTarget, setEditorTarget] = useState<CurriculumEditorTarget | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDetails, setEditDetails] = useState("");
  const modules = data.modules.filter((module) => module.classId === classId);
  const completed = data.completedLessonIdsByUser[user.id] ?? [];
  const lessons = lessonsForClass(data, classId);
  const nextLessonId = lessons.find((lesson) => !completed.includes(lesson.id))?.id;
  const progress = user.role === "student" ? progressForUser(data, user.id, classId) : null;

  function markComplete(lessonId: string) {
    updateData((draft) => {
      const before = progressForUser(draft, user.id, classId).percent;
      const existing = draft.completedLessonIdsByUser[user.id] ?? [];
      if (!existing.includes(lessonId)) existing.push(lessonId);
      draft.completedLessonIdsByUser[user.id] = existing;
      const after = progressForUser(draft, user.id, classId).percent;
      if (after === 100 && before < 100) {
        draft.users.filter((item) => item.role === "instructor" && item.assignedClassIds.includes(classId)).forEach((instructor) => notify(draft, { title: "Siswa mencapai progres 100%", body: `${user.name} menuntaskan seluruh materi kelas.`, type: "progress", classId, userId: instructor.id }));
      }
    });
    setMessage("Materi ditandai selesai. Progresmu sudah diperbarui.");
    setTimeout(() => setMessage(""), 2500);
  }
  function saveMaterial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addClassMaterial(classId, subject, moduleTitle.trim(), topicTitle.trim(), lessonTitle.trim(), summary.trim());
    setModuleTitle(""); setTopicTitle(""); setLessonTitle(""); setSummary(""); setShowAdd(false);
    setMessage("Materi baru ditambahkan dan notifikasi kelas dibuat.");
  }
  function openEditor(target: CurriculumEditorTarget) {
    const module = modules.find((item) => item.id === target.moduleId);
    if (!module) return;
    if (target.kind === "module") {
      setEditTitle(module.title);
      setEditDetails(module.description);
    } else {
      const topic = module.topics.find((item) => item.id === target.topicId);
      if (!topic) return;
      if (target.kind === "topic") {
        setEditTitle(topic.title);
        setEditDetails("");
      } else {
        const lesson = topic.lessons.find((item) => item.id === target.lessonId);
        if (!lesson) return;
        setEditTitle(lesson.title);
        setEditDetails(lesson.summary);
      }
    }
    setEditorTarget(target);
  }
  function saveCurriculumEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editorTarget || !editTitle.trim()) return;
    if (editorTarget.kind === "module") editClassModule(classId, editorTarget.moduleId, editTitle.trim(), editDetails.trim());
    if (editorTarget.kind === "topic") editClassTopic(classId, editorTarget.moduleId, editorTarget.topicId, editTitle.trim());
    if (editorTarget.kind === "lesson") editClassMaterial(classId, editorTarget.moduleId, editorTarget.topicId, editorTarget.lessonId, editTitle.trim(), editDetails.trim());
    setMessage(`${editorTarget.kind === "module" ? "Modul" : editorTarget.kind === "topic" ? "Topik" : "Materi"} berhasil diperbarui.`);
    setEditorTarget(null);
  }
  function confirmDeleteLesson(module: CourseModule, topicId: string, lessonId: string) {
    const lesson = module.topics.find((topic) => topic.id === topicId)?.lessons.find((item) => item.id === lessonId);
    if (!lesson || !window.confirm(`Yakin hapus materi “${lesson.title}”? Kuis, submission, dan progres terkait akan ikut dihapus; notes/Q&A dipertahankan sebagai konteks umum.`)) return;
    deleteClassMaterial(classId, module.id, topicId, lessonId);
    setMessage("Materi dihapus; catatan dan diskusi terkait tetap tersimpan sebagai konteks umum.");
  }
  function confirmDeleteTopic(module: CourseModule, topicId: string) {
    const topic = module.topics.find((item) => item.id === topicId);
    if (!topic || !window.confirm(`Yakin hapus topik “${topic.title}” beserta ${topic.lessons.length} materi? Kuis, submission, dan progres terkait ikut dihapus; notes/Q&A tetap menjadi konteks umum.`)) return;
    deleteClassTopic(classId, module.id, topicId);
    setMessage("Topik beserta materi terkait dihapus. Notes dan Q&A tetap tersimpan.");
  }
  function confirmDeleteModule(moduleId: string) {
    const module = modules.find((item) => item.id === moduleId);
    if (!module || !window.confirm(`Yakin hapus modul “${module.title}” beserta seluruh topik dan materi? Kuis, submission, dan progres terkait ikut dihapus; notes/Q&A tetap menjadi konteks umum.`)) return;
    deleteClassModule(classId, module.id);
    setMessage("Modul beserta kontennya dihapus. Notes dan Q&A tetap tersimpan.");
  }
  const activeLesson = lessons.find((lesson) => lesson.id === activeLessonId);
  return <div className="page-stack">{user.role === "instructor" && <div className="page-actions"><p>Susun roadmap dan materi mapel untuk kelas yang kamu ampu.</p><button className="button button-primary" onClick={() => setShowAdd((value) => !value)}><Plus size={17} /> Tambah materi</button></div>}
    {user.role === "student" && <div className="curriculum-overview"><div><span className="panel-eyebrow">ROADMAP KELAS</span><h2>Terus bergerak, satu materi setiap waktu.</h2><p>Kurikulum tersusun per mapel supaya langkah berikutnya selalu jelas.</p></div><div className="curriculum-total"><b>{progress?.percent ?? 0}%</b><span>progres kelas</span><div className="progress-track"><span style={{ width: `${progress?.percent ?? 0}%` }} /></div></div></div>}
    {message && <div className="inline-success"><Check size={16} /> {message}</div>}
    {editorTarget && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditorTarget(null); }}><form className="lesson-modal curriculum-edit-modal" onSubmit={saveCurriculumEdit}><button type="button" className="modal-close" onClick={() => setEditorTarget(null)} aria-label="Tutup editor"><X size={18} /></button><span className="section-kicker">EDIT ROADMAP · {className(data, classId)}</span><h2>Edit {editorTarget.kind === "module" ? "Modul" : editorTarget.kind === "topic" ? "Topik" : "Materi"}</h2><label className="field"><span>{editorTarget.kind === "module" ? "Nama modul" : editorTarget.kind === "topic" ? "Nama topik" : "Judul materi"}</span><input required autoFocus value={editTitle} onChange={(event) => setEditTitle(event.target.value)} /></label>{editorTarget.kind !== "topic" && <label className="field"><span>{editorTarget.kind === "module" ? "Deskripsi modul" : "Ringkasan materi"}</span><textarea required rows={4} value={editDetails} onChange={(event) => setEditDetails(event.target.value)} /></label>}<div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setEditorTarget(null)}>Batal</button><button type="submit" className="button button-primary">Simpan perubahan <Check size={16} /></button></div></form></div>}
    {showAdd && <form className="panel material-form" onSubmit={saveMaterial}><div className="panel-heading"><div><span className="panel-eyebrow">MATERI BARU</span><h3>Tambahkan ke roadmap kelas</h3></div><button type="button" className="icon-button" onClick={() => setShowAdd(false)}><X size={17} /></button></div><div className="form-grid"><label className="field"><span>Mata pelajaran</span><select value={subject} onChange={(event) => setSubject(event.target.value as Subject)}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Nama modul</span><input required value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} placeholder="Contoh: Integrasi aplikasi web" /></label><label className="field"><span>Topik</span><input required value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} placeholder="Contoh: Konsumsi REST API" /></label><label className="field"><span>Judul materi</span><input required value={lessonTitle} onChange={(event) => setLessonTitle(event.target.value)} placeholder="Judul materi yang dipelajari" /></label><label className="field field-wide"><span>Ringkasan materi</span><textarea required rows={3} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Tuliskan ringkasan yang terkait dengan mapel yang dipilih." /></label></div><div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setShowAdd(false)}>Batal</button><button className="button button-primary" type="submit">Simpan materi <ArrowRight size={16} /></button></div></form>}
    {SUBJECTS.map((subjectName) => {
      const subjectModules = modules.filter((module) => module.subject === subjectName);
      const materialCount = subjectModules.flatMap((module) => module.topics.flatMap((topic) => topic.lessons)).length;
      return (
        <section className="subject-roadmap" key={subjectName}>
          <div className="roadmap-heading">
            <span className={`subject-symbol ${subjectName === "Web Lanjutan" ? "symbol-web" : "symbol-db"}`}>{subjectName === "Web Lanjutan" ? <Braces size={19} /> : <Database size={19} />}</span>
            <div><span className="panel-eyebrow">MATA PELAJARAN</span><h2>{subjectName}</h2></div>
            <span className="roadmap-count">{materialCount} materi</span>
          </div>
          {subjectModules.length ? subjectModules.map((module, moduleIndex) => (
            <article className="roadmap-module" key={module.id}>
              <div className="module-heading-row">
                <button className="module-toggle" onClick={() => setExpanded((old) => ({ ...old, [module.id]: !old[module.id] }))}>
                  <span className="module-number">{String(moduleIndex + 1).padStart(2, "0")}</span>
                  <span className="module-title"><b>{module.title}</b><small>{module.description}</small></span>
                  <span className="module-count">{module.topics.reduce((total, topic) => total + topic.lessons.length, 0)} materi</span>
                  {expanded[module.id] ? <ChevronDown size={19} /> : <ChevronRight size={19} />}
                </button>
                {user.role === "instructor" && <div className="curriculum-node-actions"><button type="button" className="icon-button" title="Edit modul" aria-label={`Edit modul ${module.title}`} onClick={() => openEditor({ kind: "module", moduleId: module.id })}><Pencil size={14} /></button><button type="button" className="icon-button danger-icon" title="Hapus modul" aria-label={`Hapus modul ${module.title}`} onClick={() => confirmDeleteModule(module.id)}><Trash2 size={14} /></button></div>}
              </div>
              {(expanded[module.id] ?? true) && (
                <div className="module-content">
                  {module.topics.map((topic) => (
                    <div className="topic-block" key={topic.id}>
                      <div className="topic-heading"><span className="topic-branch" /><b>{topic.title}</b><span className="topic-count">{topic.lessons.length} materi</span>{user.role === "instructor" && <div className="curriculum-node-actions topic-actions"><button type="button" className="icon-button" title="Edit topik" aria-label={`Edit topik ${topic.title}`} onClick={() => openEditor({ kind: "topic", moduleId: module.id, topicId: topic.id })}><Pencil size={13} /></button><button type="button" className="icon-button danger-icon" title="Hapus topik" aria-label={`Hapus topik ${topic.title}`} onClick={() => confirmDeleteTopic(module, topic.id)}><Trash2 size={13} /></button></div>}</div>
                      {topic.lessons.map((lesson, lessonIndex) => {
                        const isDone = completed.includes(lesson.id);
                        const isNext = !isDone && lesson.id === nextLessonId;
                        const isUpcoming = !isDone && !isNext;
                        const isActive = activeLessonId === lesson.id;
                        return (
                          <div className={`lesson-row ${isDone ? "is-done" : ""} ${isNext ? "is-next" : ""} ${isUpcoming ? "is-upcoming" : ""} ${isActive ? "is-active" : ""}`} key={lesson.id}>
                            <span className="lesson-status">{isDone ? <Check size={14} /> : <span>{lessonIndex + 1}</span>}</span>
                            <button className="lesson-main" onClick={() => setActiveLessonId(isActive ? "" : lesson.id)}><b>{lesson.title}</b><small>{lesson.minutes} menit <span>·</span> {isDone ? "Selesai" : isNext ? "Sedang dipelajari" : "Akan datang"}</small></button>
                            {user.role === "student" && <button className={`lesson-action ${isDone ? "completed" : ""}`} onClick={() => !isDone && markComplete(lesson.id)}>{isDone ? "Selesai" : "Tandai selesai"}</button>}
                            {user.role === "instructor" && <div className="curriculum-node-actions lesson-node-actions"><button type="button" className="icon-button" title="Edit materi" aria-label={`Edit materi ${lesson.title}`} onClick={() => openEditor({ kind: "lesson", moduleId: module.id, topicId: topic.id, lessonId: lesson.id })}><Pencil size={13} /></button><button type="button" className="icon-button danger-icon" title="Hapus materi" aria-label={`Hapus materi ${lesson.title}`} onClick={() => confirmDeleteLesson(module, topic.id, lesson.id)}><Trash2 size={13} /></button></div>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </article>
          )) : <EmptyMini text="Belum ada modul untuk mapel ini." />}
        </section>
      );
    })}
    {activeLesson && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveLessonId(""); }}><section className="lesson-modal"><button className="modal-close" onClick={() => setActiveLessonId("")} aria-label="Tutup"><X size={19} /></button><span className="section-kicker">{activeLesson.subject} · {activeLesson.minutes} MENIT</span><h2>{activeLesson.title}</h2><p className="lesson-summary">{activeLesson.summary}</p><div className="lesson-content-body"><h3>Tujuan materi</h3><p>{activeLesson.content}</p><div className="lesson-tip"><Sparkles size={17} /><span>Baca materinya dengan teliti, lalu tandai selesai atau lanjutkan dengan soal untuk menguji pemahaman.</span></div></div>{user.role === "student" && <button className="button button-primary button-full" onClick={() => { if (!completed.includes(activeLesson.id)) markComplete(activeLesson.id); setActiveLessonId(""); }}>{completed.includes(activeLesson.id) ? "Materi sudah selesai" : "Tandai Selesai"} <Check size={17} /></button>}</section></div>}
  </div>;
}

interface DraftQuestion { type: "mcq" | "essay"; prompt: string; choices: string; answer: string; }
function parseChoiceList(value: string) { return value.split(/[|\n]+/).map((choice) => choice.trim()).filter(Boolean); }
function normalizeChoice(value: string) { return value.trim().toLocaleLowerCase("id-ID"); }
function AssessmentsPage({ data, user, classId }: { data: AppData; user: User; classId: string }) {
  const [showForm, setShowForm] = useState(false);
  const [selectedQuizId, setSelectedQuizId] = useState("");
  const [subject, setSubject] = useState<Subject>("Web Lanjutan");
  const [moduleId, setModuleId] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [quizTitle, setQuizTitle] = useState("");
  const [passPercent, setPassPercent] = useState(70);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [showExplanation, setShowExplanation] = useState(true);
  const [drafts, setDrafts] = useState<DraftQuestion[]>([{ type: "mcq", prompt: "", choices: "", answer: "" }]);
  const [quizMessage, setQuizMessage] = useState("");
  const [quizMessageType, setQuizMessageType] = useState<"success" | "error">("success");
  const quizzes = data.quizzes.filter((quiz) => quiz.classId === classId);
  const modules = data.modules.filter((module) => module.classId === classId && module.subject === subject);
  const currentModule = modules.find((module) => module.id === moduleId) ?? modules[0];
  const availableLessons = currentModule?.topics.flatMap((topic) => topic.lessons) ?? [];
  const validLessonId = availableLessons.some((lesson) => lesson.id === lessonId) ? lessonId : availableLessons[0]?.id ?? "";
  const pendingSubmissions = data.submissions.filter((submission) => submission.status === "pending" && quizzes.some((quiz) => quiz.id === submission.quizId));

  function createAssessment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fail = (message: string) => { setQuizMessageType("error"); setQuizMessage(message); };
    if (!quizTitle.trim()) { fail("Isi nama paket soal terlebih dahulu."); return; }
    if (drafts.some((item) => !item.prompt.trim())) { fail("Isi pertanyaan pada setiap soal sebelum menyimpan."); return; }
    const parsedChoices = drafts.map((item) => item.type === "mcq" ? parseChoiceList(item.choices) : []);
    if (drafts.some((item, index) => item.type === "mcq" && parsedChoices[index].length < 2)) { fail("Setiap soal pilihan ganda perlu minimal dua opsi; pisahkan dengan tanda | atau baris baru."); return; }
    if (drafts.some((item, index) => item.type === "mcq" && !parsedChoices[index].some((choice) => normalizeChoice(choice) === normalizeChoice(item.answer)))) { fail("Kunci jawaban pilihan ganda harus cocok dengan salah satu opsi. Perbedaan huruf besar/kecil tidak masalah."); return; }
    if (!currentModule || !validLessonId) { fail("Mapel ini belum memiliki materi. Tambahkan modul dan materi dahulu di menu Kurikulum."); return; }
    const questions = drafts.map((item, index) => {
      const choices = item.type === "mcq" ? parsedChoices[index] : undefined;
      const answer = choices?.find((choice) => normalizeChoice(choice) === normalizeChoice(item.answer));
      return { id: createId(`q${index + 1}`), type: item.type, prompt: item.prompt.trim(), choices, answer, explanation: item.type === "mcq" ? `Tinjau kembali materi ${subject} terkait pertanyaan ini.` : undefined };
    });
    try {
      addQuiz(classId, subject, currentModule.id, validLessonId, quizTitle.trim(), Math.min(100, Math.max(0, passPercent)), Math.min(10, Math.max(1, maxAttempts)), questions, showExplanation);
    } catch {
      fail("Penyimpanan browser ditolak. Pastikan penyimpanan lokal Peulco diizinkan, lalu coba lagi.");
      return;
    }
    setQuizMessageType("success"); setQuizMessage("Paket soal berhasil disimpan."); setQuizTitle(""); setDrafts([{ type: "mcq", prompt: "", choices: "", answer: "" }]); setShowForm(false);
  }

  function gradeEssay(submissionId: string, score: number, feedback: string) {
    updateData((draft) => {
      const submission = draft.submissions.find((item) => item.id === submissionId);
      if (!submission) return;
      submission.score = score;
      submission.feedback = feedback;
      submission.status = "graded";
      const quiz = draft.quizzes.find((item) => item.id === submission.quizId);
      const student = draft.users.find((item) => item.id === submission.userId);
      const wasComplete = quiz && student ? progressForUser(draft, student.id, quiz.classId).percent === 100 : false;
      if (quiz && student && score >= quiz.passPercent) {
        const completed = draft.completedLessonIdsByUser[student.id] ?? [];
        if (!completed.includes(quiz.lessonId)) completed.push(quiz.lessonId);
        draft.completedLessonIdsByUser[student.id] = completed;
        const nowComplete = progressForUser(draft, student.id, quiz.classId).percent === 100;
        if (!wasComplete && nowComplete) draft.users.filter((item) => item.role === "instructor" && item.assignedClassIds.includes(quiz.classId)).forEach((instructor) => notify(draft, { title: "Siswa mencapai progres 100%", body: `${student.name} menuntaskan seluruh materi kelas.`, type: "progress", classId: quiz.classId, userId: instructor.id }));
      }
      notify(draft, { title: "Esai sudah dinilai", body: `Nilai dan umpan balik untuk ${quiz?.title ?? "latihan"} sudah tersedia.`, type: "essay", userId: submission.userId });
    });
  }

  if (user.role === "instructor") return <div className="page-stack"><div className="page-actions"><p>Buat soal yang sesuai dengan mapel dan materi di kelas ini.</p><button className="button button-primary" onClick={() => setShowForm((value) => !value)}><Plus size={17} /> Buat paket soal</button></div>{quizMessage && <div className={quizMessageType === "error" ? "inline-error" : "inline-success"}>{quizMessageType === "error" ? <X size={16} /> : <Check size={16} />} {quizMessage}</div>}{showForm && <form className="panel quiz-builder" onSubmit={createAssessment} onInvalid={() => { setQuizMessageType("error"); setQuizMessage("Lengkapi kolom wajib dan periksa batas nilai serta percobaan."); }} onChange={() => { if (quizMessageType === "error") setQuizMessage(""); }}><div className="panel-heading"><div><span className="panel-eyebrow">PAKET BARU</span><h3>Susun soal untuk siswa</h3></div><button type="button" className="icon-button" onClick={() => setShowForm(false)}><X size={17} /></button></div><div className="form-grid"><label className="field"><span>Mata pelajaran</span><select value={subject} onChange={(event) => { setSubject(event.target.value as Subject); setModuleId(""); setLessonId(""); }}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Modul terkait</span><select value={currentModule?.id ?? ""} onChange={(event) => { setModuleId(event.target.value); setLessonId(""); }}>{modules.map((module) => <option value={module.id} key={module.id}>{module.title}</option>)}</select></label><label className="field"><span>Materi terkait</span><select value={validLessonId} onChange={(event) => setLessonId(event.target.value)}>{availableLessons.map((lesson) => <option value={lesson.id} key={lesson.id}>{lesson.title}</option>)}</select></label><label className="field"><span>Nama paket soal</span><input required value={quizTitle} onChange={(event) => setQuizTitle(event.target.value)} placeholder={`Latihan ${subject}`} /></label><label className="field"><span>Nilai minimum lulus (%)</span><input type="number" min={0} max={100} value={passPercent} onChange={(event) => setPassPercent(Math.max(0, Math.min(100, Number(event.target.value) || 0)))} /></label><label className="field"><span>Batas percobaan</span><input type="number" min={1} max={10} value={maxAttempts} onChange={(event) => setMaxAttempts(Math.max(1, Math.min(10, Number(event.target.value) || 1)))} /></label></div><label className="remember-row"><input type="checkbox" checked={showExplanation} onChange={(event) => setShowExplanation(event.target.checked)} /><span>Izinkan siswa melihat pembahasan setelah menjawab</span></label><div className="draft-list"><div className="draft-heading"><h4>Daftar soal</h4><span>{drafts.length} soal</span></div>{drafts.map((draft, index) => <div className="draft-question" key={index}><div className="draft-top"><b>Soal {String(index + 1).padStart(2, "0")}</b><select value={draft.type} onChange={(event) => setDrafts((old) => old.map((item, i) => i === index ? { ...item, type: event.target.value as "mcq" | "essay" } : item))}><option value="mcq">Pilihan ganda</option><option value="essay">Esai</option></select><button type="button" className="icon-button danger-icon" onClick={() => setDrafts((old) => old.filter((_, i) => i !== index))} disabled={drafts.length === 1} aria-label="Hapus soal"><Trash2 size={16} /></button></div><label className="field"><span>Pertanyaan</span><textarea rows={2} required value={draft.prompt} onChange={(event) => setDrafts((old) => old.map((item, i) => i === index ? { ...item, prompt: event.target.value } : item))} placeholder={`Pertanyaan tentang ${subject}...`} /></label>{draft.type === "mcq" && <div className="form-grid"><label className="field"><span>Pilihan jawaban (pisahkan dengan | atau baris baru)</span><textarea rows={2} required value={draft.choices} onChange={(event) => setDrafts((old) => old.map((item, i) => i === index ? { ...item, choices: event.target.value } : item))} placeholder="Opsi A | Opsi B | Opsi C | Opsi D" /></label><label className="field"><span>Kunci jawaban (cocokkan dengan salah satu opsi)</span><input required value={draft.answer} onChange={(event) => setDrafts((old) => old.map((item, i) => i === index ? { ...item, answer: event.target.value } : item))} placeholder="Tulis jawaban yang benar" /></label></div>}</div>)}</div><button className="add-question" type="button" onClick={() => setDrafts((old) => [...old, { type: "mcq", prompt: "", choices: "", answer: "" }])}><Plus size={16} /> Tambah Soal</button><div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setShowForm(false)}>Batal</button><button className="button button-primary" type="submit">Simpan paket soal <ArrowRight size={16} /></button></div></form>}
      <div className="assessment-card-grid">{quizzes.map((quiz) => <article className="panel assessment-card" key={quiz.id}><div className="assessment-card-top"><span className={`subject-symbol ${quiz.subject === "Web Lanjutan" ? "symbol-web" : "symbol-db"}`}>{quiz.subject === "Web Lanjutan" ? <Braces size={18} /> : <Database size={18} />}</span><span className="status-pill ongoing"><i />{quiz.subject}</span></div><h3>{quiz.title}</h3><p>{quiz.description}</p><div className="assessment-facts"><span><ClipboardList size={15} /> {quiz.questions.length} soal</span><span>Lulus {quiz.passPercent}% · {quiz.maxAttempts} percobaan</span></div></article>)}</div>
      <section className="panel"><div className="panel-heading"><div><span className="panel-eyebrow">TINDAKAN INSTRUCTOR</span><h3>Esai menunggu penilaian</h3></div><span className="count-pill">{pendingSubmissions.length}</span></div>{pendingSubmissions.length ? <div className="grading-list">{pendingSubmissions.map((submission) => { const quiz = data.quizzes.find((item) => item.id === submission.quizId)!; const student = data.users.find((item) => item.id === submission.userId); const essayQuestions = quiz.questions.filter((question) => question.type === "essay"); return <EssayGrader key={submission.id} submission={submission} quizTitle={quiz.title} subject={quiz.subject} studentName={student?.name ?? "Siswa"} essayQuestions={essayQuestions} onGrade={gradeEssay} />; })}</div> : <EmptyMini text="Semua esai sudah dinilai." />}</section>
    </div>;

  return <StudentAssessments data={data} user={user} classId={classId} quizzes={quizzes} selectedQuizId={selectedQuizId} setSelectedQuizId={setSelectedQuizId} />;
}

function EssayGrader({ submission, quizTitle, subject, studentName, essayQuestions, onGrade }: { submission: AppData["submissions"][number]; quizTitle: string; subject: Subject; studentName: string; essayQuestions: AppData["quizzes"][number]["questions"]; onGrade: (id: string, score: number, feedback: string) => void }) {
  const [score, setScore] = useState(70);
  const [feedback, setFeedback] = useState("");
  return <div className="essay-review"><div className="essay-review-heading"><div><b>{studentName}</b><small>{quizTitle} · {subject}</small></div><span className="status-pill needs"><i />Menunggu nilai</span></div>{essayQuestions.map((question) => <div className="essay-answer" key={question.id}><b>{question.prompt}</b><p>{submission.answers[question.id] || "(Jawaban kosong)"}</p></div>)}<div className="essay-grade-fields"><label className="field"><span>Nilai (0–100)</span><input type="number" min={0} max={100} value={score} onChange={(event) => setScore(Number(event.target.value))} /></label><label className="field"><span>Umpan balik</span><input value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Tulis saran untuk siswa" /></label><button className="button button-primary button-small" onClick={() => onGrade(submission.id, score, feedback)}>Simpan nilai <Check size={15} /></button></div></div>;
}

function StudentAssessments({ data, user, classId, quizzes, selectedQuizId, setSelectedQuizId }: { data: AppData; user: User; classId: string; quizzes: AppData["quizzes"]; selectedQuizId: string; setSelectedQuizId: (value: string) => void }) {
  const mySubmissions = data.submissions.filter((submission) => submission.userId === user.id);
  const activeQuiz = quizzes.find((quiz) => quiz.id === selectedQuizId);
  return <div className="page-stack"><div className="assessment-intro"><div><span className="panel-eyebrow">UJI PEMAHAMAN</span><h2>Latihan yang terhubung dengan materimu.</h2><p>Nilai tertinggi digunakan untuk progres. Esai akan dinilai oleh Instructor.</p></div><div className="assessment-badge"><ClipboardList size={20} /><span><b>{quizzes.length}</b><small>paket tersedia</small></span></div></div>{activeQuiz ? <QuizRunner key={activeQuiz.id} quiz={activeQuiz} data={data} user={user} submissions={mySubmissions.filter((submission) => submission.quizId === activeQuiz.id)} onClose={() => setSelectedQuizId("")} /> : <div className="assessment-card-grid">{quizzes.map((quiz) => { const attempts = mySubmissions.filter((submission) => submission.quizId === quiz.id); const best = attempts.filter((submission) => submission.score !== null).reduce<number | null>((max, submission) => max === null ? submission.score : Math.max(max, submission.score ?? 0), null); const exhausted = attempts.length >= quiz.maxAttempts; return <article className="panel assessment-card" key={quiz.id}><div className="assessment-card-top"><span className={`subject-symbol ${quiz.subject === "Web Lanjutan" ? "symbol-web" : "symbol-db"}`}>{quiz.subject === "Web Lanjutan" ? <Braces size={18} /> : <Database size={18} />}</span><span className="status-pill ongoing"><i />{quiz.subject}</span></div><h3>{quiz.title}</h3><p>{quiz.description}</p><div className="assessment-facts"><span><ClipboardList size={15} /> {quiz.questions.length} soal</span><span>Lulus {quiz.passPercent}%</span></div><div className="attempt-info"><span>Percobaan <b>{attempts.length}/{quiz.maxAttempts}</b></span><span>Nilai terbaik <b>{best === null ? "—" : `${best}%`}</b></span></div><button className={`button ${exhausted ? "button-disabled" : "button-primary"} button-full`} onClick={() => !exhausted && setSelectedQuizId(quiz.id)} disabled={exhausted}>{exhausted ? "Batas percobaan tercapai" : attempts.length ? "Coba lagi" : "Mulai latihan"}<ArrowRight size={16} /></button></article>; })}{quizzes.length === 0 && <EmptyMini text="Belum ada soal untuk kelas ini." />}</div>}{mySubmissions.length > 0 && <section className="panel"><div className="panel-heading"><div><span className="panel-eyebrow">RIWAYAT</span><h3>Nilai dan umpan balik</h3></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>PAKET SOAL</th><th>MAPEL</th><th>WAKTU</th><th>NILAI</th><th>STATUS / UMPAN BALIK</th></tr></thead><tbody>{mySubmissions.map((submission) => { const quiz = quizzes.find((item) => item.id === submission.quizId); return <tr key={submission.id}><td><b>{quiz?.title}</b></td><td>{quiz?.subject}</td><td>{timeLabel(submission.createdAt)}</td><td>{submission.score === null ? "—" : `${submission.score}%`}</td><td>{submission.status === "pending" ? <span className="status-pill needs"><i />Menunggu penilaian</span> : <span>{submission.feedback || "Tersimpan"}</span>}</td></tr>; })}</tbody></table></div></section>}</div>;
}

function QuizRunner({ quiz, data, user, submissions, onClose }: { quiz: AppData["quizzes"][number]; data: AppData; user: User; submissions: AppData["submissions"]; onClose: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number | null; passed: boolean; essayPending: boolean; explanations: { prompt: string; text: string }[] } | null>(null);
  const attempted = submissions.length;
  const hasEssay = quiz.questions.some((question) => question.type === "essay");
  function submitQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (attempted >= quiz.maxAttempts) return;
    const mcq = quiz.questions.filter((question) => question.type === "mcq");
    const correct = mcq.filter((question) => answers[question.id]?.trim().toLowerCase() === question.answer?.trim().toLowerCase()).length;
    const score = mcq.length ? Math.round(correct / mcq.length * 100) : null;
    const hasEmptyEssay = quiz.questions.some((question) => question.type === "essay" && !answers[question.id]?.trim());
    const id = createId("submission");
    updateData((draft) => {
      draft.submissions.unshift({ id, quizId: quiz.id, userId: user.id, answers, score: hasEssay ? null : score, feedback: "", status: hasEssay ? "pending" : "graded", createdAt: new Date().toISOString() });
      if (!hasEssay && score !== null && score >= quiz.passPercent) {
        const completed = draft.completedLessonIdsByUser[user.id] ?? [];
        if (!completed.includes(quiz.lessonId)) completed.push(quiz.lessonId);
        draft.completedLessonIdsByUser[user.id] = completed;
        const after = progressForUser(draft, user.id, quiz.classId).percent;
        if (after === 100) draft.users.filter((item) => item.role === "instructor" && item.assignedClassIds.includes(quiz.classId)).forEach((instructor) => notify(draft, { title: "Siswa mencapai progres 100%", body: `${user.name} menuntaskan seluruh materi kelas.`, type: "progress", classId: quiz.classId, userId: instructor.id }));
      }
      if (hasEssay) draft.users.filter((item) => item.role === "instructor" && item.assignedClassIds.includes(quiz.classId)).forEach((instructor) => notify(draft, { title: "Esai baru dikumpulkan", body: `${user.name} mengumpulkan jawaban esai untuk ${quiz.title}.`, type: "essay", classId: quiz.classId, userId: instructor.id }));
    });
    setResult({ score, passed: !hasEssay && score !== null && score >= quiz.passPercent, essayPending: hasEssay, explanations: mcq.filter((question) => answers[question.id]?.trim().toLowerCase() !== question.answer?.trim().toLowerCase()).map((question) => ({ prompt: question.prompt, text: question.explanation ?? "Pembahasan belum tersedia." })) });
    void hasEmptyEssay;
  }
  return <section className="panel quiz-runner"><div className="panel-heading"><div><span className="panel-eyebrow">{quiz.subject.toUpperCase()} · PERCOBAAN {attempted + 1}/{quiz.maxAttempts}</span><h3>{quiz.title}</h3></div><button className="icon-button" onClick={onClose}><X size={18} /></button></div>{result ? <div className="quiz-result"><span className={`quiz-result-icon ${result.passed ? "passed" : result.essayPending ? "waiting" : "failed"}`}>{result.passed ? <CheckCheck size={28} /> : result.essayPending ? <FileText size={27} /> : <Activity size={27} />}</span><h2>{result.essayPending ? "Esaimu sudah dikirim" : result.passed ? "Bagus, kamu lulus!" : "Coba pelajari lagi"}</h2><p>{result.essayPending ? "Jawaban esai menunggu penilaian Instructor. Nilai dan umpan balik akan muncul di sini." : `Nilai: ${result.score}%. Nilai minimum untuk lulus adalah ${quiz.passPercent}%.`}</p>{!result.essayPending && <p className="quiz-result-note">{result.passed ? "Materi terkait sudah ditandai selesai." : "Nilai di bawah ambang tidak menuntaskan materi. Kamu dapat mengulang jika percobaan masih tersedia."}</p>}{quiz.showExplanation && result.explanations.length > 0 && <div className="explanation-box"><b>Pembahasan jawaban yang perlu ditinjau</b>{result.explanations.map((item) => <p key={item.prompt}><strong>{item.prompt}</strong><br />{item.text}</p>)}</div>}<button className="button button-primary" onClick={onClose}>Kembali ke daftar soal</button></div> : <form onSubmit={submitQuiz}><div className="quiz-rule"><span><ClipboardList size={16} /> {quiz.questions.length} soal</span><span>Ambang kelulusan {quiz.passPercent}%</span><span>Percobaan tersisa {quiz.maxAttempts - attempted}</span></div>{quiz.questions.map((question, index) => <fieldset className="quiz-question" key={question.id}><legend><span>{String(index + 1).padStart(2, "0")}</span>{question.prompt}{question.type === "essay" && <small>ESAI · MENUNGGU PENILAIAN</small>}</legend>{question.type === "mcq" ? <div className="quiz-options">{question.choices?.map((choice) => <label key={choice} className={`quiz-option ${answers[question.id] === choice ? "chosen" : ""}`}><input type="radio" name={question.id} value={choice} checked={answers[question.id] === choice} onChange={(event) => setAnswers((old) => ({ ...old, [question.id]: event.target.value }))} required /><span className="custom-radio" /><span>{choice}</span></label>)}</div> : <textarea required rows={4} value={answers[question.id] ?? ""} onChange={(event) => setAnswers((old) => ({ ...old, [question.id]: event.target.value }))} placeholder={`Tulis jawaban terkait ${quiz.subject}...`} />}</fieldset>)}<div className="form-actions"><button type="button" className="button button-secondary" onClick={onClose}>Batal</button><button type="submit" className="button button-primary">Kirim jawaban <ArrowRight size={16} /></button></div></form>}</section>;
}

function QuestionsPage({ data, user, classId }: { data: AppData; user: User; classId: string }) {
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState<Subject>("Web Lanjutan");
  const [lessonId, setLessonId] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const lessons = lessonsForClass(data, classId).filter((lesson) => lesson.subject === subject);
  const discussions = data.discussions.filter((item) => item.classId === classId && (user.role === "instructor" || !item.hidden)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  function askQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateData((draft) => {
      draft.discussions.unshift({ id: createId("discussion"), classId, subject, lessonId: lessonId || undefined, userId: user.id, userName: user.name, question: question.trim(), status: "unanswered", hidden: false, createdAt: new Date().toISOString() });
      draft.users.filter((item) => item.role === "instructor" && item.assignedClassIds.includes(classId)).forEach((instructor) => notify(draft, { title: "Pertanyaan Q&A baru", body: `${user.name} bertanya tentang ${subject}.`, type: "question", classId, userId: instructor.id }));
    });
    setQuestion(""); setMessage("Pertanyaan ditambahkan ke ruang diskusi kelas."); setTimeout(() => setMessage(""), 2500);
  }
  function sendReply(discussionId: string, asInstructor: boolean) {
    const text = reply[discussionId]?.trim();
    if (!text) return;
    updateData((draft) => {
      const item = draft.discussions.find((discussion) => discussion.id === discussionId);
      if (!item) return;
      item.answer = text; item.answerBy = user.name; item.status = asInstructor ? "instructor" : "student";
      notify(draft, { title: "Pertanyaanmu dijawab", body: `Ada jawaban baru dari ${user.name}.`, type: "question", userId: item.userId });
    });
    setReply((old) => ({ ...old, [discussionId]: "" }));
  }
  function moderate(id: string) { updateData((draft) => { const item = draft.discussions.find((discussion) => discussion.id === id); if (item) item.hidden = !item.hidden; }); }
  function removeQuestion(id: string) {
    const item = data.discussions.find((discussion) => discussion.id === id);
    if (!item || !window.confirm("Yakin hapus pertanyaan ini beserta jawaban yang ada?")) return;
    updateData((draft) => { draft.discussions = draft.discussions.filter((discussion) => discussion.id !== id); });
    setMessage("Pertanyaan dan jawabannya dihapus dari diskusi kelas.");
  }
  function publishAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createAnnouncement(classId, announcementTitle.trim(), announcementBody.trim());
    setAnnouncementTitle(""); setAnnouncementBody(""); setShowAnnouncement(false);
    setMessage("Pengumuman terkirim ke siswa kelas ini."); setTimeout(() => setMessage(""), 2500);
  }
  return <div className="page-stack"><div className="discussion-intro"><div><span className="panel-eyebrow">RUANG BELAJAR BERSAMA</span><h2>Belum paham? Bahas di sini.</h2><p>Pertanyaan dan jawaban hanya terlihat oleh anggota kelas yang sama.</p></div><span className="discussion-mark"><MessageCircle size={23} /></span></div>{message && <div className="inline-success"><Check size={16} /> {message}</div>}{user.role === "instructor" && <div className="page-actions"><p>Kirim informasi penting langsung ke siswa kelas ini.</p><button type="button" className="button button-primary" onClick={() => setShowAnnouncement((value) => !value)}><Plus size={16} /> Buat pengumuman</button></div>}{showAnnouncement && user.role === "instructor" && <form className="panel ask-form announcement-form" onSubmit={publishAnnouncement}><div className="panel-heading"><div><span className="panel-eyebrow">PENGUMUMAN KELAS</span><h3>Bagikan kabar untuk siswa</h3></div><button type="button" className="icon-button" onClick={() => setShowAnnouncement(false)}><X size={17} /></button></div><label className="field"><span>Judul</span><input required value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} placeholder="Contoh: Jadwal diskusi pekan ini" /></label><label className="field"><span>Pesan</span><textarea required rows={3} value={announcementBody} onChange={(event) => setAnnouncementBody(event.target.value)} placeholder="Tulis pengumuman untuk siswa kelas ini." /></label><div className="form-actions"><button type="button" className="button button-secondary" onClick={() => setShowAnnouncement(false)}>Batal</button><button type="submit" className="button button-primary">Kirim pengumuman <ArrowRight size={16} /></button></div></form>}{user.role === "student" && <form className="panel ask-form" onSubmit={askQuestion}><div className="panel-heading"><div><span className="panel-eyebrow">TANYAKAN KE KELAS</span><h3>Ada hal yang ingin kamu tanyakan?</h3></div></div><div className="form-grid"><label className="field"><span>Mata pelajaran</span><select value={subject} onChange={(event) => { setSubject(event.target.value as Subject); setLessonId(""); }}>{SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field"><span>Kaitkan ke materi <em>(opsional)</em></span><select value={lessonId} onChange={(event) => setLessonId(event.target.value)}><option value="">Pertanyaan umum · {subject}</option>{lessons.map((lesson) => <option value={lesson.id} key={lesson.id}>{lesson.title}</option>)}</select></label><label className="field field-wide"><span>Pertanyaan</span><textarea rows={3} required value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={`Tuliskan pertanyaan tentang ${subject}...`} /></label></div><div className="form-actions"><button type="submit" className="button button-primary">Kirim pertanyaan <ArrowRight size={16} /></button></div></form>}
    <section className="discussion-list"><div className="discussion-list-heading"><div><span className="panel-eyebrow">DISKUSI KELAS</span><h3>{discussions.length} pertanyaan</h3></div><span className="status-pill ongoing"><i />{className(data, classId)}</span></div>{discussions.map((item) => <article className={`panel discussion-card ${item.hidden ? "muted-discussion" : ""}`} key={item.id}><div className="discussion-card-top"><span className={`profile-avatar ${item.userId === user.id ? "student" : "instructor"}`}>{shortName(item.userName)}</span><div className="discussion-author"><b>{item.userName}{item.userId === user.id && <small className="you-tag">KAMU</small>}</b><small>{item.subject}{item.lessonId ? ` · ${lessonsForClass(data, classId).find((lesson) => lesson.id === item.lessonId)?.title ?? "Materi"}` : " · Umum"} · {timeLabel(item.createdAt)}</small></div><span className={`status-pill ${item.status === "unanswered" ? "needs" : "complete"}`}><i />{item.status === "unanswered" ? "Belum terjawab" : item.status === "instructor" ? "Dijawab Instructor" : "Dijawab Siswa"}</span>{user.role === "instructor" && <div className="curriculum-node-actions"><button type="button" className="icon-button" title={item.hidden ? "Tampilkan pertanyaan" : "Sembunyikan pertanyaan"} aria-label={item.hidden ? "Tampilkan pertanyaan" : "Sembunyikan pertanyaan"} onClick={() => moderate(item.id)}><MoreHorizontal size={18} /></button><button type="button" className="icon-button danger-icon" title="Hapus pertanyaan" aria-label="Hapus pertanyaan" onClick={() => removeQuestion(item.id)}><Trash2 size={16} /></button></div>}</div><p className="discussion-question">{item.hidden ? "Pertanyaan disembunyikan oleh Instructor." : item.question}</p>{item.answer && !item.hidden && <div className="discussion-answer"><span className="answer-check"><Check size={14} /></span><div><b>{item.answerBy} <small>{item.status === "instructor" ? "INSTRUCTOR" : "SISWA"}</small></b><p>{item.answer}</p></div></div>}{!item.hidden && item.status === "unanswered" && <div className="reply-row"><input value={reply[item.id] ?? ""} onChange={(event) => setReply((old) => ({ ...old, [item.id]: event.target.value }))} placeholder={user.role === "instructor" ? "Tulis jawaban untuk siswa..." : "Bagikan jawabanmu..."} /><button className="button button-secondary button-small" onClick={() => sendReply(item.id, user.role === "instructor")} disabled={!reply[item.id]?.trim()}>{user.role === "instructor" ? "Jawab" : "Bantu jawab"} <ArrowRight size={14} /></button></div>}</article>)}{discussions.length === 0 && <EmptyMini text="Belum ada diskusi di kelas ini. Mulai dengan bertanya." />}</section>
  </div>;
}

function NotificationsPage({ data, user }: { data: AppData; user: User }) {
  const notifications = visibleNotifications(data, user);
  function markOne(id: string) { updateData((draft) => { const item = draft.notifications.find((notice) => notice.id === id); if (item) item.read = true; }); }
  function markAll() { updateData((draft) => { draft.notifications.forEach((item) => { if (visibleNotifications(draft, user).some((visible) => visible.id === item.id)) item.read = true; }); }); }
  return <div className="page-stack"><div className="notification-intro"><div><span className="panel-eyebrow">PEMBARUAN UNTUKMU</span><h2>Semua kabar penting, di satu tempat.</h2><p>{notifications.filter((item) => !item.read).length} belum dibaca dari {notifications.length} notifikasi.</p></div><button className="button button-secondary" onClick={markAll}><CheckCheck size={16} /> Tandai semua dibaca</button></div><section className="notification-list">{notifications.map((item) => <article className={`notification-card ${item.read ? "is-read" : "is-unread"}`} key={item.id}><span className={`notification-icon ${item.type}`}><NotificationIcon type={item.type} /></span><div className="notification-copy"><div><b>{item.title}</b>{!item.read && <span className="new-badge">BARU</span>}</div><p>{item.body}</p><small>{timeLabel(item.createdAt)}{item.classId ? ` · ${className(data, item.classId)}` : ""}</small></div>{!item.read && <button className="mark-read" onClick={() => markOne(item.id)}>Tandai dibaca</button>}</article>)}{notifications.length === 0 && <div className="panel empty-state"><Bell size={28} /><h3>Belum ada notifikasi</h3><p>Pembaruan tentang materi, nilai, dan diskusi akan muncul di sini.</p></div>}</section></div>;
}
function NotificationIcon({ type }: { type: string }) { return type === "essay" ? <FileText size={18} /> : type === "question" ? <MessageCircle size={18} /> : type === "progress" ? <CheckCheck size={18} /> : type === "announcement" ? <Sparkles size={18} /> : <BookOpenCheck size={18} />; }

function NotesPage({ data, user }: { data: AppData; user: User }) {
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [lessonId, setLessonId] = useState("");
  const [query, setQuery] = useState("");
  const ownNotes = data.notes.filter((note) => note.userId === user.id).filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const classId = user.role === "student" ? user.classId : user.assignedClassIds[0];
  const lessons = classId ? lessonsForClass(data, classId) : [];
  function openCreate() { setEditingId(""); setTitle(""); setBody(""); setLessonId(""); setShowForm(true); }
  function openEdit(note: AppData["notes"][number]) { setEditingId(note.id); setTitle(note.title); setBody(note.body); setLessonId(note.lessonId ?? ""); setShowForm(true); }
  function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateData((draft) => {
      if (editingId) {
        const note = draft.notes.find((item) => item.id === editingId && item.userId === user.id);
        if (note) { note.title = title.trim(); note.body = body.trim(); note.lessonId = lessonId || undefined; note.updatedAt = new Date().toISOString(); }
      } else draft.notes.unshift({ id: createId("note"), userId: user.id, title: title.trim(), body: body.trim(), lessonId: lessonId || undefined, updatedAt: new Date().toISOString() });
    });
    setShowForm(false);
  }
  function deleteNote(noteId: string) {
    if (!window.confirm("Yakin hapus? Catatan ini akan dihapus dari arsip pribadimu.")) return;
    updateData((draft) => { draft.notes = draft.notes.filter((note) => !(note.id === noteId && note.userId === user.id)); });
  }
  return <div className="page-stack"><div className="notes-intro"><div><span className="panel-eyebrow">ARSIP PRIBADI</span><h2>Catatanmu, hanya untukmu.</h2><p>Catatan tersimpan di akun browser lokal ini, termasuk saat kamu berpindah kelas.</p></div><button className="button button-primary" onClick={openCreate}><Plus size={17} /> Catatan Baru</button></div><label className="notes-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari catatan..." /><kbd>⌘ F</kbd></label>{ownNotes.length ? <div className="notes-grid">{ownNotes.map((note) => { const lesson = lessonsForClass(data, data.users.find((item) => item.id === user.id)?.classId ?? data.users.find((item) => item.id === user.id)?.assignedClassIds[0] ?? "").find((item) => item.id === note.lessonId); return <article className="panel note-card" key={note.id}><div className="note-card-top"><span className="note-pin"><StickyNote size={17} /></span><div className="note-options"><button onClick={() => openEdit(note)} aria-label="Edit catatan"><Settings2 size={16} /></button><button onClick={() => deleteNote(note.id)} aria-label="Hapus catatan"><Trash2 size={16} /></button></div></div><h3>{note.title}</h3><p>{note.body}</p><div className="note-card-footer"><span>{lesson ? `${lesson.subject} · ${lesson.title}` : "Catatan umum"}</span><time>{timeLabel(note.updatedAt)}</time></div></article>; })}</div> : <div className="panel empty-state"><StickyNote size={28} /><h3>Belum ada catatan</h3><p>Buat catatan untuk menyimpan poin penting dari materi yang kamu pelajari.</p><button className="button button-primary" onClick={openCreate}><Plus size={16} /> Catatan pertama</button></div>}
    {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><form className="app-modal" onSubmit={saveNote}><div className="modal-heading"><div><span className="panel-eyebrow">CATATAN PRIBADI</span><h2>{editingId ? "Edit catatan" : "Catatan baru"}</h2></div><button className="icon-button" type="button" onClick={() => setShowForm(false)}><X size={18} /></button></div><label className="field"><span>Title</span><input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Judul catatan" /></label><label className="field"><span>Description</span><textarea required rows={6} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Tulis poin penting yang ingin kamu ingat..." /></label><label className="field"><span>Konteks catatan</span><select value={lessonId} onChange={(event) => setLessonId(event.target.value)}><option value="">Catatan umum</option>{lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.subject} · {lesson.title}</option>)}</select></label><div className="form-actions"><button className="button button-secondary" type="button" onClick={() => setShowForm(false)}>Batal</button><button className="button button-primary" type="submit">Simpan catatan <Check size={16} /></button></div></form></div>}
  </div>;
}

function AdminManagement({ data, section }: { data: AppData; section: string }) {
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const pending = data.users.filter((user) => user.role === "instructor" && user.status === "pending");
  const listedUsers = data.users.filter((user) => (roleFilter === "all" || user.role === roleFilter) && (statusFilter === "all" || user.status === statusFilter) && `${user.name} ${user.email} ${user.username}`.toLowerCase().includes(search.toLowerCase()));
  function setNotice(text: string) { setMessage(text); setTimeout(() => setMessage(""), 2800); }
  function approve(id: string) {
    const classId = assignments[id] || data.classes[0]?.id;
    updateData((draft) => { const instructor = draft.users.find((user) => user.id === id); if (instructor) { instructor.status = "active"; instructor.assignedClassIds = [classId]; notify(draft, { title: "Akun Instructor aktif", body: `Akunmu telah disetujui untuk ${className(draft, classId)}.`, type: "announcement", userId: instructor.id }); } });
    setNotice("Instructor disetujui dan ditugaskan ke kelas.");
  }
  function reject(id: string) { if (!window.confirm("Tolak dan hapus pendaftaran Instructor ini?")) return; updateData((draft) => { draft.users = draft.users.filter((user) => user.id !== id); }); setNotice("Pendaftaran Instructor dihapus."); }
  function changeRole(userId: string, role: Role) {
    if (role === "admin" && !window.confirm("Jadikan akun ini Admin? Akun tetap hanya memiliki satu peran.")) return;
    updateData((draft) => { const user = draft.users.find((item) => item.id === userId); if (!user) return; user.role = role; user.classId = role === "student" ? (user.classId ?? draft.classes[0]?.id) : undefined; user.assignedClassIds = role === "instructor" ? user.assignedClassIds : []; if (role === "instructor" && !user.assignedClassIds.length) user.status = "pending"; });
    setNotice("Peran akun diperbarui.");
  }
  function assignInstructorClass(userId: string, classId: string) {
    setAssignments((old) => ({ ...old, [userId]: classId }));
    updateData((draft) => {
      const instructor = draft.users.find((item) => item.id === userId && item.role === "instructor");
      if (instructor && classId) instructor.assignedClassIds = [classId];
    });
    setNotice("Penugasan kelas Instructor diperbarui.");
  }
  function toggleStatus(userId: string) { updateData((draft) => { const user = draft.users.find((item) => item.id === userId); if (user && user.role !== "admin") user.status = user.status === "disabled" ? "active" : "disabled"; }); setNotice("Status akun diperbarui."); }
  function saveCode(classId: string) { const nextCode = codes[classId]?.trim(); if (!nextCode) return; updateClassCode(classId, nextCode); setNotice("Kode kelas berhasil diperbarui."); }
  if (section === "classes") return (
    <div className="page-stack">
      <div className="admin-intro">
        <div><span className="panel-eyebrow">MANAJEMEN KELAS PeTIK</span><h2>Tiga kelas. Satu sistem yang tertata.</h2><p>Kelola kode kelas dan ketersediaan enrollment. Tiap siswa hanya memilih satu kelas.</p></div>
        <span className="admin-intro-icon"><GraduationCap size={24} /></span>
      </div>
      {message && <div className="inline-success"><Check size={16} /> {message}</div>}
      <div className="admin-class-grid">
        {data.classes.map((courseClass, index) => (
          <article className="panel admin-class-card" key={courseClass.id}>
            <div className="admin-class-number">0{index + 1}</div>
            <span className={`class-status ${courseClass.active ? "active" : "inactive"}`}><i />{courseClass.active ? "Aktif" : "Nonaktif"}</span>
            <span className="class-subtitle">KELAS PeTIK</span><h3>{courseClass.name}</h3>
            <div className="class-code-editor"><label><span>Kode enrollment</span><input value={codes[courseClass.id] ?? courseClass.code} onChange={(event) => setCodes((old) => ({ ...old, [courseClass.id]: event.target.value }))} /></label><button type="button" className="button button-secondary button-small" onClick={() => saveCode(courseClass.id)}>Simpan</button></div>
            <div className="admin-class-stats"><span><Users size={15} /> {data.users.filter((account) => account.role === "student" && account.classId === courseClass.id).length} siswa</span><span><BookOpen size={15} /> {data.modules.filter((module) => module.classId === courseClass.id).length} modul</span></div>
            <button type="button" className={`class-toggle ${courseClass.active ? "on" : ""}`} onClick={() => updateData((draft) => { const item = draft.classes.find((entry) => entry.id === courseClass.id); if (item) item.active = !item.active; })}><span /> {courseClass.active ? "Nonaktifkan enrollment" : "Aktifkan enrollment"}</button>
          </article>
        ))}
      </div>
      <div className="admin-note"><ShieldCheck size={17} /><span><b>MVP 3 kelas PeTIK.</b> Kode kelas dan status enrollment tersimpan lokal; setiap kelas memiliki roadmap terpisah yang dikelola Instructor.</span></div>
    </div>
  );

  return <div className="page-stack"><div className="admin-intro"><div><span className="panel-eyebrow">PANEL ADMIN</span><h2>Pengguna dan akses, tertata.</h2><p>Atur persetujuan Instructor, peran pengguna, dan status akun. Panel ini hanya menampilkan statistik umum.</p></div><span className="admin-intro-icon"><ShieldCheck size={24} /></span></div><div className="metric-grid"><MetricCard icon={Users} label="Total pengguna" value={String(data.users.length)} caption="Seluruh peran" color="teal" /><MetricCard icon={GraduationCap} label="Kelas aktif" value={String(data.classes.filter((item) => item.active).length)} caption="Dari 3 kelas PeTIK" color="violet" /><MetricCard icon={Activity} label="Menunggu approval" value={String(pending.length)} caption="Instructor baru" color="amber" /></div>{message && <div className="inline-success"><Check size={16} /> {message}</div>}{pending.length > 0 && <section className="panel approval-panel"><div className="panel-heading"><div><span className="panel-eyebrow">TINDAKAN ADMIN</span><h3>Instructor menunggu persetujuan</h3></div><span className="count-pill">{pending.length}</span></div><div className="approval-list">{pending.map((instructor) => <div className="approval-row" key={instructor.id}><span className="profile-avatar instructor">{shortName(instructor.name)}</span><div className="approval-person"><b>{instructor.name}</b><small>{instructor.email} · Terdaftar {timeLabel(instructor.createdAt)}</small></div><select value={assignments[instructor.id] ?? data.classes[0]?.id} onChange={(event) => setAssignments((old) => ({ ...old, [instructor.id]: event.target.value }))}>{data.classes.map((courseClass) => <option key={courseClass.id} value={courseClass.id}>{courseClass.name}</option>)}</select><button className="button button-primary button-small" onClick={() => approve(instructor.id)}><Check size={15} /> Setujui</button><button className="icon-button danger-icon" title="Tolak pendaftaran" onClick={() => reject(instructor.id)}><X size={17} /></button></div>)}</div></section>}
    <section className="panel table-panel"><div className="panel-heading"><div><span className="panel-eyebrow">USER & SYSTEM MANAGEMENT</span><h3>Daftar pengguna</h3></div><div className="table-tools"><label className="notes-search mini-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari pengguna" /></label><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="all">Semua peran</option><option value="student">Siswa</option><option value="instructor">Instructor</option><option value="admin">Admin</option></select><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Semua status</option><option value="active">Aktif</option><option value="pending">Pending</option><option value="disabled">Nonaktif</option></select></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>PENGGUNA</th><th>PERAN</th><th>KELAS</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>{listedUsers.map((account) => <tr key={account.id}><td><div className="table-person"><span className={`profile-avatar ${account.role}`}>{shortName(account.name)}</span><span><b>{account.name}</b><small>{account.email}</small></span></div></td><td><select className="table-role-select" value={account.role} onChange={(event) => changeRole(account.id, event.target.value as Role)}><option value="student">Siswa</option><option value="instructor">Instructor</option><option value="admin">Admin</option></select></td><td>{account.role === "student" ? className(data, account.classId) : account.role === "instructor" ? <select className="table-role-select" aria-label={`Kelas ${account.name}`} value={account.assignedClassIds[0] ?? ""} onChange={(event) => assignInstructorClass(account.id, event.target.value)}><option value="">Belum ditugaskan</option>{data.classes.map((courseClass) => <option key={courseClass.id} value={courseClass.id}>{courseClass.name}</option>)}</select> : "—"}</td><td><span className={`status-pill ${account.status === "active" ? "complete" : account.status === "pending" ? "needs" : "inactive-pill"}`}><i />{account.status === "active" ? "Aktif" : account.status === "pending" ? "Pending" : "Nonaktif"}</span></td><td>{account.role !== "admin" && account.status !== "pending" && <button className="text-button" onClick={() => toggleStatus(account.id)}>{account.status === "disabled" ? "Aktifkan" : "Nonaktifkan"}</button>}</td></tr>)}</tbody></table>{listedUsers.length === 0 && <EmptyMini text="Tidak ada pengguna yang cocok." />}</div><div className="table-footer"><span>Menampilkan {listedUsers.length} pengguna</span><span><ShieldCheck size={15} /> Admin tidak melihat nilai atau rincian materi</span></div></section>
  </div>;
}

function AdminSettings({ data }: { data: AppData }) {
  function toggleRegistration(key: "allowStudentRegistration" | "allowInstructorRegistration") {
    updateData((draft) => { draft.settings[key] = !draft.settings[key]; });
  }
  return <div className="page-stack"><div className="admin-intro"><div><span className="panel-eyebrow">PENGATURAN AKSES</span><h2>Atur siapa yang dapat mendaftar.</h2><p>Aturan ini berlaku pada pendaftaran lokal di browser ini; akun Instructor tetap membutuhkan persetujuan manual Admin.</p></div><span className="admin-intro-icon"><Settings2 size={24} /></span></div><div className="settings-options"><section className="panel setting-card"><span className="setting-icon"><Users size={19} /></span><div className="setting-copy"><h3>Registrasi Siswa</h3><p>{data.settings.allowStudentRegistration ? "Siswa dapat membuat akun baru dan memilih satu kelas aktif." : "Pendaftaran akun Siswa baru ditutup; akun yang sudah ada tetap dapat masuk."}</p></div><button aria-pressed={data.settings.allowStudentRegistration} className={`class-toggle ${data.settings.allowStudentRegistration ? "on" : ""}`} onClick={() => toggleRegistration("allowStudentRegistration")}><span />{data.settings.allowStudentRegistration ? "Pendaftaran terbuka" : "Pendaftaran ditutup"}</button></section><section className="panel setting-card"><span className="setting-icon"><GraduationCap size={19} /></span><div className="setting-copy"><h3>Registrasi Instructor</h3><p>{data.settings.allowInstructorRegistration ? "Instructor dapat mengirim pendaftaran yang menunggu approval Admin." : "Pendaftaran Instructor baru ditutup; akun aktif yang sudah disetujui tetap dapat masuk."}</p></div><button aria-pressed={data.settings.allowInstructorRegistration} className={`class-toggle ${data.settings.allowInstructorRegistration ? "on" : ""}`} onClick={() => toggleRegistration("allowInstructorRegistration")}><span />{data.settings.allowInstructorRegistration ? "Pendaftaran terbuka" : "Pendaftaran ditutup"}</button></section></div><div className="admin-note"><ShieldCheck size={17} /><span>Pengaturan ini tersimpan di localStorage. Untuk keamanan atau pembatasan pengguna lintas perangkat diperlukan backend.</span></div></div>;
}

function EmptyMini({ text }: { text: string }) { return <div className="empty-mini"><span><Sparkles size={17} /></span><p>{text}</p></div>; }
