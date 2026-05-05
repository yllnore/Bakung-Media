import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi - Bakung Media',
  description: 'Kebijakan ini menjelaskan bagaimana Bakung Media mengelola, melindungi, dan menggunakan informasi pengguna saat mengakses layanan kami.',
};

export default function KebijakanPrivasiPage() {
  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-b border-rule">
        <div className="mb-8 font-mono text-xs tracking-widest uppercase text-ink-muted">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink font-semibold">Kebijakan Privasi</span>
        </div>
        <h1 className="font-display font-black text-5xl md:text-6xl text-ink mb-6 tracking-tight">
          Kebijakan Privasi
        </h1>
        <p className="text-xl md:text-2xl font-serif text-ink-soft leading-relaxed">
          Kebijakan ini menjelaskan bagaimana Bakung Media mengelola, melindungi, dan menggunakan informasi pengguna saat mengakses layanan kami.
        </p>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="prose prose-lg max-w-none font-serif leading-relaxed text-ink-soft space-y-12">
          
          {/* Section 2: Pengantar */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Pengantar</h2>
            <p>
              Bakung Media sangat menghargai privasi pembaca dan berkomitmen untuk menjaga keamanan setiap informasi yang diberikan pengguna saat mengakses portal kami. Kebijakan ini disusun untuk memberikan transparansi mengenai data apa saja yang kami kumpulkan dan bagaimana kami memperlakukannya secara bertanggung jawab.
            </p>
          </div>

          {/* Section 3: Informasi yang Dikumpulkan */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Informasi yang Kami Kumpulkan</h2>
            <p className="mb-4">
              Dalam pengoperasian layanan berita digital kami, terdapat beberapa bentuk informasi yang mungkin dikumpulkan, antara lain:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-accent">
              <li>Informasi dasar yang Anda kirimkan secara sukarela melalui formulir kontak kami.</li>
              <li>Data teknis terkait perangkat dan browser yang Anda gunakan, serta aktivitas kunjungan di situs.</li>
              <li>Data alamat surel (email) jika Anda memilih untuk berlangganan layanan newsletter kami.</li>
            </ul>
            <p className="mt-4 italic text-sm text-ink-muted">
              *Catatan: Kami memastikan bahwa seluruh data yang terkumpul tidak akan digunakan untuk tujuan yang merugikan pengguna.
            </p>
          </div>

          {/* Section 4: Penggunaan Informasi */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Penggunaan Informasi</h2>
            <p className="mb-4">
              Informasi yang telah dikumpulkan secara hati-hati akan kami manfaatkan untuk keperluan berikut:
            </p>
            <ul className="list-disc pl-6 space-y-2 marker:text-accent">
              <li>Meningkatkan kualitas layanan dan performa portal Bakung Media secara berkelanjutan.</li>
              <li>Merespons pertanyaan, masukan, maupun pesan koreksi yang Anda kirimkan kepada redaksi.</li>
              <li>Mengirimkan pembaruan informasi atau buletin berkala jika Anda telah memberikan persetujuan (newsletter).</li>
              <li>Menganalisis performa konten artikel serta pengalaman membaca pengguna untuk menghadirkan jurnalisme yang lebih relevan.</li>
            </ul>
          </div>

          {/* Section 5: Perlindungan Data */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Perlindungan Data Anda</h2>
            <p>
              Bakung Media berupaya keras menerapkan langkah-langkah teknis dan administratif yang wajar untuk melindungi data pengguna dari akses yang tidak sah. Akses terhadap informasi pembaca dibatasi secara ketat hanya sesuai dengan kebutuhan operasional. Kami menegaskan bahwa <strong>kami tidak menjual, menyewakan, atau menukar data pribadi pengguna kepada pihak ketiga</strong> atau pihak yang tidak bertanggung jawab.
            </p>
          </div>

          {/* Section 6: Cookie dan Analitik */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Penggunaan Cookie dan Analitik</h2>
            <p>
              Situs Bakung Media menggunakan teknologi standar seperti <em>cookie</em> dan perangkat analitik pihak ketiga secara umum. Teknologi ini membantu kami memahami tren kunjungan, preferensi bacaan, serta area yang perlu diperbaiki demi memberikan pengalaman membaca (User Experience) yang lebih baik, cepat, dan nyaman di masa depan.
            </p>
          </div>

          {/* Section 7: Tautan Eksternal */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Tautan ke Situs Eksternal</h2>
            <p>
              Dalam artikel atau halaman tertentu, kami mungkin menyertakan tautan menuju situs web luar (eksternal) sebagai sumber rujukan tambahan. Perlu diingat bahwa Bakung Media tidak bertanggung jawab atas isi konten maupun praktik privasi dari situs-situs pihak ketiga tersebut. Kami menyarankan Anda untuk membaca kebijakan privasi mereka saat meninggalkan portal kami.
            </p>
          </div>

          {/* Section 8: Perubahan Kebijakan */}
          <div>
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Pembaruan Kebijakan Privasi</h2>
            <p>
              Kami memiliki hak untuk mengubah, memodifikasi, atau memperbarui Kebijakan Privasi ini sewaktu-waktu sesuai dengan kebutuhan pengembangan layanan, perubahan regulasi, atau standar hukum yang berlaku. Setiap perubahan yang signifikan akan selalu ditampilkan pada halaman ini.
            </p>
          </div>

          {/* Section 9: Kontak Privasi */}
          <div className="pt-8 border-t border-rule">
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Kontak Privasi</h2>
            <p className="mb-4">
              Jika Anda memiliki pertanyaan lebih lanjut mengenai kebijakan pengumpulan data ini, Anda dapat menghubungi tim kami:
            </p>
            <div className="bg-paper-warm p-6 border border-rule inline-block w-full sm:w-auto">
              <ul className="space-y-4">
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Email Redaksi</strong>
                  <a href="mailto:redaksi@bakungmedia.id" className="text-accent hover:underline transition-colors font-sans">redaksi@bakungmedia.id</a>
                </li>
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Lokasi</strong>
                  <span className="font-sans text-ink-soft">Samarinda, Kalimantan Timur, Indonesia</span>
                </li>
              </ul>
            </div>
          </div>
          
        </div>
      </section>
    </div>
  );
}
