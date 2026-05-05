import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pedoman Media Siber - Bakung Media',
  description: 'Pedoman ini menjadi acuan Bakung Media dalam menyajikan informasi digital yang bertanggung jawab, akurat, dan menghormati kepentingan publik.',
};

export default function PedomanMediaSiberPage() {
  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-b border-rule">
        <div className="mb-8 font-mono text-xs tracking-widest uppercase text-ink-muted">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink font-semibold">Pedoman Media Siber</span>
        </div>
        <h1 className="font-display font-black text-5xl md:text-6xl text-ink mb-6 tracking-tight">
          Pedoman Media Siber
        </h1>
        <p className="text-xl md:text-2xl font-serif text-ink-soft leading-relaxed">
          Pedoman ini menjadi acuan Bakung Media dalam menyajikan informasi digital yang bertanggung jawab, akurat, dan menghormati kepentingan publik.
        </p>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="prose prose-lg max-w-none font-serif leading-relaxed text-ink-soft space-y-12">
          
          {/* Section 2: Pengantar */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Pengantar</h2>
            <p>
              Di tengah arus informasi digital yang bergerak cepat, Bakung Media berkomitmen untuk selalu menjalankan praktik jurnalistik yang sehat, profesional, dan dapat diandalkan. Kami memegang teguh integritas dalam menjaga akurasi informasi, menjunjung tinggi kode etik jurnalistik, serta memberikan ruang koreksi yang terbuka bagi publik demi terwujudnya informasi yang jernih dan bermanfaat.
            </p>
          </div>

          {/* Section 3: Prinsip Pemberitaan */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Prinsip Pemberitaan</h2>
            <p className="mb-4">
              Setiap karya jurnalistik yang tayang di portal Bakung Media dilandasi oleh prinsip-prinsip utama berikut:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-accent">
              <li>Menyajikan informasi secara akurat dan berimbang.</li>
              <li>Tidak didasari oleh itikad buruk atau kepentingan sepihak.</li>
              <li>Menghormati hak privasi narasumber maupun individu terkait.</li>
              <li>Menghindari penyebaran fitnah, informasi bohong (hoaks), prasangka buruk, serta ujaran kebencian.</li>
              <li>Selalu mengedepankan kepentingan publik di atas segalanya.</li>
            </ul>
          </div>

          {/* Section 4: Verifikasi dan Keberimbangan Berita */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Verifikasi dan Keberimbangan Berita</h2>
            <p className="mb-4">
              Ketepatan fakta adalah esensi dari jurnalisme. Oleh sebab itu:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-accent">
              <li>Setiap informasi harus melalui proses pengecekan silang (verifikasi) sebelum dipublikasikan.</li>
              <li>Sumber berita perlu dicantumkan dan disebutkan secara jelas bila hal itu memiliki relevansi terhadap konteks liputan.</li>
              <li>Segala bentuk informasi yang belum terverifikasi secara tuntas tidak boleh disajikan sebagai sebuah fakta final tanpa atribusi yang tepat.</li>
              <li>Redaksi secara proaktif akan memperbarui atau melakukan penambahan pada sebuah artikel apabila terdapat perkembangan informasi terbaru.</li>
            </ul>
          </div>

          {/* Section 5: Konten Buatan Pengguna */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Konten Buatan Pengguna</h2>
            <p>
              Kami menyambut baik partisipasi pembaca dalam ekosistem informasi Bakung Media. Namun, setiap bentuk komentar, kiriman pembaca, atau kontribusi pengguna wajib untuk tetap mematuhi etika publikasi. Tim redaksi Bakung Media memiliki hak prerogatif untuk menyortir, memoderasi, hingga menghapus setiap konten buatan pengguna yang terindikasi melanggar hukum, mengandung ujaran kebencian, menyertakan <em>spam</em>, maupun menyebarkan informasi yang berpotensi menyesatkan.
            </p>
          </div>

          {/* Section 6: Koreksi, Ralat, dan Hak Jawab */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Koreksi, Ralat, dan Hak Jawab</h2>
            <p className="mb-4">
              Dalam menjaga transparansi dan prinsip keadilan, Bakung Media sangat terbuka terhadap ralat dari masyarakat. Pembaca memiliki kebebasan untuk mengajukan koreksi apabila menemukan adanya kesalahan dalam penyajian fakta di suatu berita. Tim redaksi kami akan secara saksama meninjau laporan yang masuk.
            </p>
            <p className="mb-6">
              Pengajuan koreksi, keberatan, maupun hak jawab atas suatu konten yang tayang dapat langsung disampaikan kepada redaksi secara tertulis.
            </p>
            <Link 
              href="/kontak"
              className="inline-block bg-paper-warm border border-rule hover:bg-paper-dark text-ink font-mono text-sm tracking-widest uppercase px-6 py-3 transition-colors"
            >
              Ajukan Hak Jawab
            </Link>
          </div>

          {/* Section 7: Iklan dan Sponsor */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Iklan dan Sponsor</h2>
            <p>
              Demi keberlanjutan media, Bakung Media menyediakan ruang bagi mitra komersial untuk menempatkan pesan mereka. Meskipun demikian, seluruh konten iklan, advertorial, maupun sponsor akan disajikan sedemikian rupa agar dapat dibedakan secara tegas dari konten produk redaksi. Seluruh materi periklanan dilarang keras mengandung unsur yang ilegal, menyesatkan, atau berpotensi merugikan keamanan dan kenyamanan pembaca. Kami menjaga dengan ketat independensi pemisahan antara kepentingan keredaksian dan kepentingan komersial.
            </p>
          </div>

          {/* Section 8: Penutup */}
          <div className="pt-8 border-t border-rule">
            <p className="font-serif text-lg text-ink-soft leading-relaxed italic text-center">
              “Pedoman ini menjadi bagian dari komitmen Bakung Media untuk membangun ruang informasi digital yang sehat, terbuka, dan dapat dipercaya.”
            </p>
          </div>
          
        </div>
      </section>
    </div>
  );
}
