import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Route, UserRound } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getData, login, registerUser } from "@/lib/store";
import { useAppData } from "@/lib/useAppData";
import type { Role } from "@/lib/course-data";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const [, setLocation] = useLocation();
  const data = useAppData();
  const isRegister = mode === "register";
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [classId, setClassId] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const activeClasses = useMemo(() => data.classes.filter((courseClass) => courseClass.active), [data.classes]);
  const registrationOpen = role === "student" ? data.settings.allowStudentRegistration : data.settings.allowInstructorRegistration;

  function enterApp(userRole: Role) {
    setLocation(userRole === "admin" ? "/app/users" : "/app/dashboard");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (isRegister) {
      if (!registrationOpen) { setError(`Pendaftaran ${role === "student" ? "Siswa" : "Instructor"} sedang ditutup oleh Admin.`); return; }
      if (password.length < 6) { setError("Gunakan password minimal 6 karakter."); return; }
      const result = registerUser({ name, username, email, password, role, classId: role === "student" ? classId : undefined });
      if (!result.ok) { setError(result.message); return; }
      if (role === "instructor") {
        setSuccess("Pendaftaran terkirim. Akun Instructor menunggu persetujuan Admin sebelum bisa masuk.");
        return;
      }
      const signedIn = login(username, password, remember, role);
      if (signedIn.ok) enterApp(signedIn.user.role);
      return;
    }
    const result = login(username || email, password, remember, role);
    if (!result.ok) { setError(result.message); return; }
    enterApp(result.user.role);
  }

  function useDemo(roleName: "admin" | "student" | "instructor") {
    const details = roleName === "admin" ? ["admin", "admin123"] : roleName === "student" ? ["siswa", "belajar123"] : ["instruktur", "ajar123"];
    setUsername(details[0]);
    setEmail(details[0] === "admin" ? "admin@petik.local" : details[0] === "siswa" ? "siswa@petik.local" : "instruktur@petik.local");
    setPassword(details[1]);
    setRole(roleName);
  }

  return (
    <div className="auth-page">
      <Link href="/" className="auth-back"><ArrowLeft size={17} /> Kembali ke beranda</Link>
      <div className="auth-card">
        <Link href="/" className="auth-brand"><span className="auth-brand-mark"><Route size={26} /></span><b>Peulco</b><small>ULTIMATE COURSE</small></Link>
        <div className="auth-heading"><span className="auth-kicker">RUANG BELAJAR PEULCO</span><h1>{isRegister ? "Buat Akun Anda" : "Masuk Ke Akun Anda"}</h1><p>{isRegister ? <>Sudah punya akun? <Link href="/login">Masuk di sini</Link></> : <>Belum punya akun? <Link href="/register">Daftar di sini</Link></>}</p></div>
        {isRegister ? <div className="role-switch" role="tablist" aria-label="Pilih peran pendaftaran"><button className={role === "student" ? "selected" : ""} onClick={() => setRole("student")} type="button">Siswa</button><button className={role === "instructor" ? "selected" : ""} onClick={() => setRole("instructor")} type="button">Instructor</button></div> : <div className="role-switch login-role-switch" role="tablist" aria-label="Masuk sebagai"><button className={role === "student" ? "selected" : ""} onClick={() => setRole("student")} type="button">Siswa</button><button className={role === "instructor" ? "selected" : ""} onClick={() => setRole("instructor")} type="button">Instructor</button><button className={role === "admin" ? "selected" : ""} onClick={() => setRole("admin")} type="button">Admin</button></div>}
        {isRegister && !registrationOpen && <div className="form-alert error" role="status">Pendaftaran {role === "student" ? "Siswa" : "Instructor"} sedang ditutup Admin.</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && <label className="field"><span>Nama lengkap</span><div className="field-wrap"><UserRound size={18} /><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama yang akan ditampilkan" autoComplete="name" /></div></label>}
          {isRegister && <label className="field"><span>Username</span><div className="field-wrap"><UserRound size={18} /><input required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Buat username" autoComplete="username" /></div></label>}
          <label className="field"><span>Email</span><div className="field-wrap"><Mail size={18} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" autoComplete="email" required={!username} /></div></label>
          {!isRegister && <label className="field"><span>Username <em>atau email</em></span><div className="field-wrap"><UserRound size={18} /><input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Masukkan username atau email" autoComplete="username" required={!email} /></div></label>}
          <label className="field"><span>Password</span><div className="field-wrap"><LockKeyhole size={18} /><input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? "Minimal 6 karakter" : "Masukkan password"} autoComplete={isRegister ? "new-password" : "current-password"} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
          {isRegister && role === "student" && <label className="field"><span>Pilih kelas</span><select className="field-select" value={classId} onChange={(event) => setClassId(event.target.value)} required><option value="">Pilih satu kelas PeTIK</option>{activeClasses.map((courseClass) => <option key={courseClass.id} value={courseClass.id}>{courseClass.name} · {courseClass.code}</option>)}</select><small className="field-help">Satu akun siswa terdaftar di satu kelas.</small></label>}
          {isRegister && role === "instructor" && <div className="inline-info"><span className="status-dot amber" /> Pendaftaran Instructor ditinjau dan disetujui Admin secara manual.</div>}
          <label className="remember-row"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Ingatkan Saya</span></label>
          {error && <div className="form-alert error" role="alert">{error}</div>}{success && <div className="form-alert success" role="status">{success}<div><Link href="/login">Kembali ke halaman masuk</Link></div></div>}
          <button className="button button-primary auth-submit" type="submit" disabled={isRegister && !registrationOpen}>{isRegister ? registrationOpen ? "Daftar Sekarang" : "Pendaftaran Ditutup" : "Masuk Ke Dashboard"}<ArrowRight size={18} /></button>
        </form>
        {!isRegister && <div className="demo-accounts"><div className="demo-title">AKUN DEMO <span>klik untuk isi otomatis</span></div><div className="demo-buttons"><button type="button" onClick={() => useDemo("student")}>Siswa</button><button type="button" onClick={() => useDemo("instructor")}>Instructor</button><button type="button" onClick={() => useDemo("admin")}>Admin</button></div><p>Akun Admin: <b>admin / admin123</b></p></div>}
        <p className="auth-privacy">Data hanya tersimpan di browser ini. Akun lokal adalah demo, bukan autentikasi aman untuk produksi.</p>
      </div>
      <div className="auth-quote"><span>“</span><p>Belajar bukan soal seberapa cepat, tetapi selalu tahu langkah berikutnya.</p><small>PEULCO · BY PeTIK</small></div>
    </div>
  );
}
