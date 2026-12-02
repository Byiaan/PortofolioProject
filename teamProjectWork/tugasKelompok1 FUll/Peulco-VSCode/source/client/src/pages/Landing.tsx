import { ArrowRight, ArrowUpRight, BookOpenCheck, Braces, Database, Gauge, Layers3, MessageCircle, Route, Sparkles } from "lucide-react";
import { Link } from "wouter";

const subjects = [
  { icon: Braces, title: "Web Lanjutan", text: "Bangun antarmuka modern, kelola state, dan hubungkan aplikasi dengan layanan web." },
  { icon: Database, title: "Basis Data", text: "Rancang relasi, tulis query SQL, dan jaga konsistensi data aplikasi." },
];

const benefits = [
  { icon: Route, title: "Tahu langkah belajar berikutnya", text: "Roadmap berjenjang Modul → Topik → Materi membantu kamu mulai dari konsep yang tepat dan mengikuti urutan yang jelas." },
  { icon: Gauge, title: "Progres yang bisa dilihat", text: "Pantau materi yang selesai dan hasil latihan di dashboard, lalu lanjutkan belajar dari posisi terakhir." },
  { icon: BookOpenCheck, title: "Latihan dengan umpan balik", text: "Kuis pilihan ganda dinilai otomatis, sedangkan jawaban esai diperiksa Instructor agar kamu tahu apa yang perlu diperkuat." },
  { icon: MessageCircle, title: "Diskusi sesuai konteks kelas", text: "Ajukan pertanyaan pada materi, berdiskusi dengan Instructor dan teman sekelas, lalu simpan rangkuman pribadi." },
];

export default function Landing() {
  return (
    <div className="site-home">
      <header className="landing-nav">
        <Link href="/" className="brand-lockup"><span className="brand-mark"><Route size={21} /></span><span><b>Peulco</b><small>ULTIMATE COURSE</small></span></Link>
        <nav className="landing-links"><a href="#mata-pelajaran">Mata pelajaran</a><a href="#keunggulan">Keunggulan</a><a href="#alur-belajar">Cara belajar</a></nav>
        <div className="landing-actions"><Link href="/login" className="nav-login">Masuk</Link><Link href="/register" className="button button-primary button-small">Daftar <ArrowRight size={16} /></Link></div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> RUANG BELAJAR WEB DEVELOPMENT · Peulco</div>
            <h1>Belajar lebih terarah.<br /><span>Melangkah lebih jauh.</span></h1>
            <p className="hero-lead">Temukan jalur belajar Web Lanjutan dan Basis Data yang jelas—dari materi inti, latihan, sampai progres yang bisa kamu lihat.</p>
            <div className="hero-buttons"><Link href="/register" className="button button-primary">Daftar sekarang <ArrowRight size={18} /></Link><a href="#alur-belajar" className="text-link">Lihat cara belajar <ArrowUpRight size={16} /></a></div>
            <div className="hero-proof"><div className="avatar-stack"><span>N</span><span>A</span><span>R</span></div><div><strong>Belajar langkah demi langkah</strong><small>Roadmap, materi, dan evaluasi dalam satu tempat</small></div></div>
          </div>
          <div className="hero-visual" aria-label="Pratinjau roadmap belajar Peulco">
            <div className="visual-glow" />
            <div className="visual-window">
              <div className="window-top"><div className="window-dots"><i /><i /><i /></div><span>peulco.co / learning-path</span><span className="window-user">NP</span></div>
              <div className="mini-dashboard">
                <aside className="mini-sidebar"><div className="mini-logo"><span className="mini-logo-icon"><Route size={14} /></span> Peulco</div><span className="mini-nav active"><BookOpenCheck size={14} /> Kurikulum</span><span className="mini-nav"><Layers3 size={14} /> Latihan</span><span className="mini-nav"><Sparkles size={14} /> Catatan</span></aside>
                <div className="mini-content"><div className="mini-greeting">KELAS PE TIK WEB A</div><h3>Jalur belajarmu</h3><div className="mini-progress-head"><span>Progres keseluruhan</span><b>38%</b></div><div className="progress-track"><span style={{ width: "38%" }} /></div><div className="mini-roadmap"><div className="road-step done"><span className="step-dot">✓</span><div><b>Komponen dan state</b><small>Web Lanjutan · selesai</small></div></div><div className="road-step current"><span className="step-dot">2</span><div><b>Rancang komponen</b><small>Materi berikutnya · 12 menit</small></div><span className="step-arrow">↗</span></div><div className="road-step future"><span className="step-dot">3</span><div><b>Menulis query SQL</b><small>Basis Data · 3 materi</small></div></div></div></div>
              </div>
            </div>
            <div className="floating-note note-top"><span className="note-icon mint"><BookOpenCheck size={16} /></span><span><b>Roadmap jelas</b><small>Tahu langkah selanjutnya</small></span></div>
            <div className="floating-note note-bottom"><span className="note-icon blue"><Sparkles size={16} /></span><span><b>Progress tersimpan</b><small>38% sudah tercapai</small></span></div>
          </div>
          <div className="hero-stamp">BELAJAR<br />DENGAN ARAH<span>✳</span></div>
        </section>

        <section className="subjects-section" id="mata-pelajaran">
          <div className="section-heading"><div><span className="section-kicker">MATERI INTI</span><h2>Dua mapel. Satu langkah lebih dekat.</h2></div><p>Fokus pada keterampilan yang membangun aplikasi web secara nyata.</p></div>
          <div className="subject-grid">{subjects.map(({ icon: Icon, title, text }, index) => <article className={`subject-card subject-${index + 1}`} key={title}><div className="subject-icon"><Icon size={22} /></div><div className="subject-index">0{index + 1}</div><h3>{title}</h3><p>{text}</p><Link href="/register" className="subject-link">Jelajahi materi <ArrowRight size={16} /></Link></article>)}</div>
        </section>

        <section className="benefits-section" id="keunggulan">
          <div className="section-heading benefits-heading"><div><span className="section-kicker">MANFAAT & KEUNGGULAN PEULCO</span><h2>Belajar terarah, progresnya terlihat.</h2></div><p>Peulco menyatukan roadmap, latihan, dan diskusi di satu ruang belajar yang mengikuti kelasmu.</p></div>
          <div className="benefit-grid">{benefits.map(({ icon: Icon, title, text }, index) => <article className="benefit-card" key={title}><span className="benefit-icon"><Icon size={21} /></span><div className="benefit-copy"><small>KEUNGGULAN 0{index + 1}</small><h3>{title}</h3><p>{text}</p></div><ArrowUpRight className="benefit-arrow" size={16} /></article>)}</div>
          <div className="benefits-callout"><span><Sparkles size={17} /></span><p>Bangun kemampuan Web Lanjutan dan Basis Data secara bertahap—satu materi, satu progres nyata.</p><Link href="/register">Daftar ke Peulco <ArrowRight size={15} /></Link></div>
        </section>

        <section className="learning-section" id="alur-belajar">
          <div className="learning-copy"><span className="section-kicker">BELAJAR DENGAN ARAH</span><h2>Selalu tahu apa yang sudah, sedang, dan akan kamu pelajari.</h2><p>Roadmap visual menghubungkan materi inti, latihan, dan umpan balik instructor supaya belajarmu terasa runtut.</p><Link href="/register" className="text-link">Lihat jalur belajarmu <ArrowRight size={16} /></Link></div>
          <div className="learning-steps"><div className="learning-step"><span>01</span><div><b>Pilih kelas PeTIK</b><small>Masuk ke ruang belajar yang sesuai.</small></div><span className="step-check">✓</span></div><div className="learning-step"><span>02</span><div><b>Ikuti roadmap</b><small>Pelajari Web Lanjutan dan Basis Data.</small></div><span className="step-check">↗</span></div><div className="learning-step"><span>03</span><div><b>Latihan dan bertanya</b><small>Uji pemahaman, catat, dan diskusikan.</small></div><span className="step-check">→</span></div></div>
        </section>
      </main>
      <footer className="landing-footer"><Link href="/" className="brand-lockup"><span className="brand-mark"><Route size={19} /></span><span><b>Peulco</b><small>ULTIMATE COURSE</small></span></Link><span>Jalur belajar yang jelas untuk setiap langkah.</span><Link href="/login">Masuk ke akun <ArrowRight size={15} /></Link></footer>
    </div>
  );
}
