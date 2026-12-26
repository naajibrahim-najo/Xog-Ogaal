# XOG-OGAAL — Hagaha difaaca

## Ujeeddo
XOG-OGAAL wuxuu qofka ka caawiyaa qiyaasidda isticmaalka korontada, kharashka iyo kaydka.

## Qaybaha
- Dashboard: wuxuu soo bandhigaa kWh, kharashka iyo akhriskii ugu dambeeyey.
- Appliances: waxaa lagu daraa qalabka, watts, saacadaha iyo tirada.
- Calculation: akhriska hore iyo kan hadda ayaa la kala jaraa. Farqiga waxaa lagu dhuftaa qiimaha kWh.
- PaddleOCR: wuxuu browser-ka ka raadiyaa tirooyinka sawirka. Akhriska waa in lala barbar dhigo sawirka ka hor kaydinta.
- Reports: wuxuu muujiyaa taariikhda, garaafyada iyo talooyinka kaydka.
- AI Assistant: wuxuu adeegsan karaa jawaabaha gudaha. Marka OpenAI API la dejiyo oo online AI la doorto, wuxuu isticmaalaa backend-ka.
- Settings: magaca, qiimaha, luqadda, muuqaalka iyo badhamada database-ka wadaagga ah.

## Xisaab tusaale ah
Qaboojiye 1,400 W ah oo shaqeeya 6 saac maalintii: 1400 × 6 ÷ 1000 = 8.4 kWh. 30 maalmood waa 252 kWh. Haddii qiimuhu yahay $0.50/kWh, biilka qiyaasta ahi waa $126.

Akhris hore 1250 iyo akhris cusub 1375 waxay bixiyaan 125 kWh. Qiimaha $0.50/kWh wuxuu noqdaa $62.50.

## Qaabka code-ka
- src/App.jsx iyo src/App.css: React iyo muuqaalka.
- api/: waddooyinka AI, qalabka iyo akhrisyada.
- server/: code-ka PostgreSQL iyo AI.
- database/schema.sql: jadwalka PostgreSQL.
- vite.config.js: wuxuu isku xiraa API-ga iyo Vite marka kombiyuutarka lagu shaqaynayo.

## Dejinta
Terminal-ka ku bilow npm.cmd run dev. Database-ka wuxuu u baahan yahay DATABASE_URL iyo in schema.sql lagu socodsiiyo PostgreSQL. AI-ga online wuxuu u baahan yahay OPENAI_API_KEY. Labada qiime geli .env.local. Vercel marka la adeegsanayo geli qiimayaasha qaybta Environment Variables.

## Xaddidaadaha noocan
Koontooyinka hadda browser-ka ayay ku kaydsan yihiin. Database-ka PostgreSQL waa demo wadaag ah oo laga maamulo Settings. Xogta qof walba si gaar ah uguma kaydsana server-ka. Akhrinta sawirradu waxay ku xiran tahay tayada sawirka iyo soo dejinta model-ka PaddleOCR.
