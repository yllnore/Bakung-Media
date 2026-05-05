import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer - Bakung Media',
  description: 'Halaman ini menjelaskan batasan tanggung jawab Bakung Media terhadap informasi, tautan, dan konten yang tersedia di portal.',
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-b border-rule">
        <div className="mb-8 font-mono text-xs tracking-widest uppercase text-ink-muted">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink font-semibold">Disclaimer</span>
        </div>
        <h1 className="font-display font-black text-5xl md:text-6xl text-ink mb-6 tracking-tight">
          Disclaimer
        </h1>
        <p className="text-xl md:text-2xl font-serif text-ink-soft leading-relaxed">
          Halaman ini menjelaskan batasan tanggung jawab Bakung Media terhadap informasi, tautan, dan konten yang tersedia di portal ini.
        </p>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="prose prose-lg max-w-none font-serif leading-relaxed text-ink-soft space-y-12">
          
          {/* Section 2: Informasi Umum */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Informasi Umum</h2>
            <p>
              Bakung Media senantiasa berupaya menyajikan informasi jurnalistik yang akurat, relevan, dan mudah dipahami oleh pembaca. Kendati demikian, berbagai dinamika dan perkembangan situasi dapat menyebabkan beberapa informasi berubah seiring berjalannya waktu. Kami menyajikan berita "sebagaimana adanya" (<em>as is</em>) saat berita tersebut dipublikasikan.
            </p>
          </div>

          {/* Section 3: Batasan Tanggung Jawab */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Batasan Tanggung Jawab</h2>
            <p className="mb-4">
              Setiap konten berita yang kami terbitkan disusun berdasarkan sumber dan data yang tersedia pada saat proses publikasi berlangsung. Oleh karena itu:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-accent">
              <li>Bakung Media tidak memikul tanggung jawab hukum atas kerugian, baik langsung maupun tidak langsung, yang mungkin timbul akibat penggunaan informasi di dalam portal ini tanpa verifikasi lanjutan.</li>
              <li>Bagi para pembaca, kami sangat menyarankan untuk selalu memeriksa dan melakukan pengecekan ulang terhadap informasi yang bersifat krusial (seperti jadwal, kebijakan publik, atau keputusan finansial) melalui sumber-sumber resmi yang berwenang.</li>
            </ul>
          </div>

          {/* Section 4: Opini dan Artikel Kontributor */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Opini dan Artikel Kontributor</h2>
            <p>
              Beberapa bagian dari portal ini mungkin memuat artikel opini, kolom khusus, atau tulisan yang dikirimkan oleh kontributor dari luar redaksi. Setiap pandangan, gagasan, maupun penilaian yang tertuang dalam tulisan tersebut sepenuhnya merupakan opini dan tanggung jawab penulis pribadi. Pandangan tersebut tidak selalu mencerminkan sikap, pandangan, atau kebijakan resmi dari redaksi Bakung Media.
            </p>
          </div>

          {/* Section 5: Tautan Eksternal */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Tautan Eksternal (Link ke Pihak Ketiga)</h2>
            <p>
              Dalam menyajikan konteks berita, portal kami mungkin mencantumkan tautan (<em>link</em>) yang mengarah ke situs web pihak ketiga. Penting untuk dipahami bahwa Bakung Media tidak memiliki kendali atas isi, praktik privasi, maupun keamanan situs-situs eksternal tersebut. Seluruh risiko yang muncul saat mengakses tautan luar menjadi tanggung jawab penuh masing-masing pengguna.
            </p>
          </div>

          {/* Section 6: Perubahan Informasi */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Perubahan Informasi</h2>
            <p>
              Sebagai media digital yang responsif terhadap fakta terbaru, Bakung Media berhak untuk memperbarui, mengubah, memperbaiki, atau bahkan menghapus informasi pada halaman maupun artikel tertentu sewaktu-waktu apabila dipandang perlu, guna mematuhi prinsip keakuratan.
            </p>
          </div>

          {/* Section 7: Koreksi Informasi */}
          <div className="pt-8 border-t border-rule">
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Koreksi Informasi</h2>
            <p className="mb-6">
              Kami senantiasa memegang teguh pedoman jurnalistik dan keterbukaan. Apabila Anda menemukan adanya kekeliruan informasi, kesalahan fakta, atau hal lain yang perlu diklarifikasi dalam artikel kami, Anda dipersilakan untuk menghubungi tim redaksi melalui layanan kontak.
            </p>
            <Link 
              href="/kontak"
              className="inline-block bg-paper-warm border border-rule hover:bg-paper-dark text-ink font-mono text-sm tracking-widest uppercase px-6 py-3 transition-colors"
            >
              Hubungi Redaksi
            </Link>
          </div>
          
        </div>
      </section>
    </div>
  );
}
