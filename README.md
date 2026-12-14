# Eşitlik Mümkün

Toplumsal cinsiyet eşitliği üzerine, tarayıcıda çalışan bir kart eşleştirme oyunu prototipi.

Arayüz, masaüstünde üçlü kart destesi biçimindedir. On iki senaryonun her biri proje için özel olarak üretilmiş, çocuk kitabı estetiğinde bir illüstrasyon kullanır.

## Çalıştırma

Dosyalar bağımlılıksızdır. `index.html` dosyasını doğrudan açabilir veya klasörde basit bir yerel sunucu başlatabilirsiniz:

```powershell
python -m http.server 8000
```

Ardından `http://localhost:8000` adresini açın.

## Oynanış

- Her senaryo için bir mavi **mekân** ve bir mercan **durum** gücü seçin.
- Doğru eşleşme 5 puan kazandırır.
- Her üç doğru yanıtta bir haber kartı açılır.
- İki adet “Destek al” hakkı, kartı güç harcamadan dönüştürür.
- On iki senaryonun tamamını renklendirmek oyunu bitirir.

## Görsel varlıklar

Kart illüstrasyonları `assets/cards/` klasöründedir. Web için 720 piksel genişliğe ve sıkıştırılmış JPEG biçimine dönüştürülmüşlerdir; toplam boyut yaklaşık 2,4 MB'tır.

Tasarım ve uygulama sıfırdan hazırlanmıştır; referans oyunun özgün görselleri veya kaynak kodu projeye kopyalanmamıştır.
