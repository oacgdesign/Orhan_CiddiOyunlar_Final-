Karakter Mimik Görselleri (Opsiyonel Sprite Klasörü)
====================================================
Şu an uygulama her karakter için 6 farklı mimiği canlı oynatan dahili SVG portrelerle çalışır.
Kendi illüstrasyon / AI karakter mimiklerinizi eklemek istediğinizde, her senaryo için
ilgili alt klasöre şu 6 kareyi (tercihen .webp, 512x512 kare) koymanız yeterlidir:

images/s1/  (Mert)
images/s2/  (Selin)
images/s3/  (Kemal Bey)
images/s4/  (Deniz)
images/s5/  (Ece)

Her klasördeki 6 mimik karesi:
- talk_closed.webp : Konuşma arası kapalı ağız (başlangıç ruh haline uygun)
- talk_open.webp   : Konuşma anı açık ağız (talk_closed ile ritmik geçiş yapar)
- tense.webp       : Gergin / savunmacı vurgu mimiği
- hesitate.webp    : 4 saniyelik sessizlikte göz kaçıran, tereddüt eden mimik (kritik ipucu!)
- vulnerable.webp  : Sessizlik sonrası kırılgan / asıl duygusunu açan mimik
- withdrawn.webp   : Oyuncu sözü keserse "neyse boş ver" diye kapanan mimik

Görseller klasöre konulduğunda uygulama SVG yerine otomatik olarak gerçek görselleri oynatır.
