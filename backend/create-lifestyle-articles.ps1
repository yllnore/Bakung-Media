$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIzZjYwYTg4OC1jMWU3LTQ0NWItOTA5MS0yMGUyNjM4OTc0YWUiLCJlbWFpbCI6InJlZGFrc2lAYmFrdW5nbWVkaWEuaWQiLCJyb2xlIjoic3VwZXJfYWRtaW4iLCJpYXQiOjE3Nzc0NTg3MTAsImV4cCI6MTc3NzQ2MjMxMH0.dUO0dmsa1LIifBmEZEM4cOfIISbKRWqIfOKzVwhPrXk"
$categoryId = "fe6f82c6-8ad3-49c6-aef7-eaa005ab84bc"
$baseUrl = "http://localhost:3001/api/articles"

$articles = @(
    @{
        title           = "Seni Menikmati Hidup: Mengapa Slow Living Jadi Tren Baru Anak Muda"
        content         = "<p>Slow living adalah gaya hidup yang mengajarkan kita untuk melambat, menikmati setiap momen, dan tidak terus-menerus terburu-buru. Di era digital yang serba cepat, banyak anak muda mulai menyadari bahwa kebahagiaan tidak selalu datang dari produktivitas tinggi atau kesibukan tanpa henti.</p><p>Gaya hidup ini bukan berarti malas atau tidak produktif, melainkan lebih pada kesadaran penuh terhadap apa yang kita lakukan. Manfaat slow living meliputi penurunan tingkat stres, peningkatan kualitas tidur, hubungan interpersonal yang lebih mendalam, dan rasa syukur yang lebih besar terhadap hidup.</p><p>Untuk menerapkannya, mulailah dengan mengurangi scrolling media sosial, menetapkan batasan waktu kerja, meluangkan waktu untuk hobi, dan belajar mengatakan tidak pada hal-hal yang tidak esensial. Dengan begitu, hidup terasa lebih bermakna dan tidak sekadar melewati hari.</p>"
        excerpt         = "Slow living menjadi pilihan banyak anak muda untuk hidup lebih tenang, sadar, dan tidak terjebak dalam ritme serba cepat."
        categoryId      = $categoryId
        featuredImageId = "fa02e83e-4585-41ea-b766-285a4c81b5d3"
        status          = "published"
        publishedAt     = "2026-04-29T10:00:00.000Z"
    },
    @{
        title           = "Rutinitas Pagi yang Membantu Hidup Lebih Produktif dan Seimbang"
        content         = "<p>Mempunyai rutinitas pagi yang konsisten dapat mengubah seluruh dinamika hari Anda. Bukan rahasia lagi bahwa cara kita memulai pagi sangat mempengaruhi tingkat energi, fokus, dan kesejahteraan sepanjang hari.</p><p>Beberapa kebiasaan pagi yang terbukti efektif antara lain bangun di jam yang sama setiap hari, melakukan peregangan atau olahraga ringan selama 10-15 menit, menulis jurnal untuk menyusun pikiran, dan menyantap sarapan bergizi seimbang. Mengurangi paparan layar ponsel pada jam-jam pertama bangun juga sangat dianjurkan agar otak tidak langsung diserbu informasi berlebih.</p><p>Dengan rutinitas pagi yang terstruktur, tubuh dan pikiran menjadi lebih siap menghadapi tantangan. Hasilnya, produktivitas meningkat tanpa harus mengorbankan kesehatan mental.</p>"
        excerpt         = "Rutinitas pagi yang sederhana dapat membantu meningkatkan fokus, suasana hati, dan produktivitas sepanjang hari."
        categoryId      = $categoryId
        featuredImageId = "65ae37bb-f476-4da6-b6e6-e97fef5b8760"
        status          = "published"
        publishedAt     = "2026-04-29T10:00:00.000Z"
    },
    @{
        title           = "Tren Fashion Minimalis: Tampil Rapi Tanpa Banyak Warna"
        content         = "<p>Fashion minimalis semakin digandrungi karena pendekatannya yang praktis, timeless, dan mudah dipadukan. Bukan hanya soal estetika, gaya ini juga mencerminkan filosofi hidup yang lebih sederhana dan sadar.</p><p>Kunci utama fashion minimalis terletak pada palet warna netral seperti putih, hitam, abu-abu, beige, dan navy. Pilihlah basic item berkualitas seperti kemeja berkerah, celana chino, blazer slim fit, dan sepatu kulit polos. Teknik layering sederhana juga sangat efektif untuk menambah kedalaman tampilan tanpa terlihat berlebihan.</p><p>Dengan konsep less is more, Anda tetap bisa tampil rapi dan profesional baik untuk kuliah, kantor, maupun acara semi-formal tanpa perlu lemari penuh pakaian.</p>"
        excerpt         = "Fashion minimalis semakin digemari karena mudah dipadukan, terlihat bersih, dan cocok untuk berbagai aktivitas."
        categoryId      = $categoryId
        featuredImageId = "d9a84f66-d252-4765-95c4-b0d67b930411"
        status          = "published"
        publishedAt     = "2026-04-29T10:00:00.000Z"
    },
    @{
        title           = "Kebiasaan Digital Detox untuk Mengurangi Stres Harian"
        content         = "<p>Di era di mana notifikasi dan media sosial menguasai perhatian kita, digital detox menjadi kebutuhan yang semakin penting. Terlalu banyak waktu di depan layar dapat menyebabkan kelelahan mental, gangguan tidur, dan penurunan fokus.</p><p>Digital detox tidak berarti harus membuang gadget sama sekali, tetapi lebih pada pengaturan batasan yang sehat. Cobalah untuk menetapkan jam bebas gadget, misalnya satu jam setelah bangun tidur dan satu jam sebelum tidur. Matikan notifikasi aplikasi yang tidak penting dan alokasikan waktu khusus untuk memeriksa pesan.</p><p>Manfaatnya sangat terasa: tidur lebih nyenyak, stres berkurang, dan Anda punya lebih banyak waktu untuk aktivitas nyata seperti membaca, berolahraga, atau berkumpul bersama keluarga.</p>"
        excerpt         = "Digital detox membantu mengurangi kelelahan mental akibat terlalu sering terpapar layar dan media sosial."
        categoryId      = $categoryId
        featuredImageId = "b2009b7a-79ba-4068-b1a7-0c59825b402c"
        status          = "published"
        publishedAt     = "2026-04-29T10:00:00.000Z"
    },
    @{
        title           = "Menata Kamar Kecil agar Terlihat Nyaman dan Estetik"
        content         = "<p>Kamar yang luas memang idaman, namun kamar kecil pun bisa diubah menjadi ruang yang nyaman dan estetik dengan strategi penataan yang tepat. Intinya adalah memaksimalkan fungsi setiap sudut ruangan tanpa membuatnya terasa sesak.</p><p>Mulailah dengan decluttering: buang atau donasikan barang yang sudah tidak dipakai. Pilih warna cat dinding terang seperti putih, krem, atau pastel untuk menciptakan kesan luas. Pencahayaan hangat dari lampu gantung atau string lights dapat menambah kesan cozy. Manfaatkan rak vertikal dan tempat tidur dengan laci penyimpanan untuk menghemat ruangan.</p><p>Dengan sentuhan dekorasi sederhana seperti tanaman hias kecil, bingkai foto, atau karpet lembut, kamar kecil Anda bisa menjadi tempat beristirahat yang sangat menyenangkan.</p>"
        excerpt         = "Kamar kecil tetap bisa terasa nyaman jika ditata dengan pencahayaan, warna, dan penyimpanan yang tepat."
        categoryId      = $categoryId
        featuredImageId = "3a8810ca-d5e3-4a6a-9ba5-44945013b2dc"
        status          = "published"
        publishedAt     = "2026-04-29T10:00:00.000Z"
    }
)

foreach ($article in $articles) {
    $json = $article | ConvertTo-Json -Depth 10
    Write-Host "Creating article: $($article.title)"
    try {
        $response = Invoke-RestMethod -Uri $baseUrl -Method POST -ContentType "application/json" -Headers @{"Authorization" = "Bearer $token" } -Body $json
        Write-Host "  -> Success: slug = $($response.slug)"
    }
    catch {
        Write-Host "  -> Error: $($_.Exception.Message)"
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $body = $reader.ReadToEnd()
            Write-Host "  -> Response: $body"
        }
    }
}
