# Laptop Word lane: records still rejected for changed numbers (2026-12-04)

After the number-check fix (digit_strings.py), these records still differ between the source page and the Word translation: a number is missing or changed. They are not landed.

| Language | Records still failing |
|---|---|
| ur | 392 |
| tr | 327 |
| id | 245 |
| en | 167 |
| fr | 248 |
| es | 463 |

| Language | Id | Source only | Translation only |
|---|---|---|---|
| ur | building/ashkelon-grand-mosque | ['0', '0'] | ['155'] |
| ur | building/hatuniye-medresesi-karaman | ['783014'] | ['14', '17', '783'] |
| ur | building/imamzadeh-abbas-sari | ['1424', '827'] | [] |
| ur | building/jama-masjid-gulbarga | ['769013'] | ['13', '769'] |
| ur | building/mausoleum-of-anas | ['783005', '783006'] | ['5', '6', '783', '783'] |
| ur | building/mausoleum-of-yunus-al-dawadar | ['783007'] | ['7', '783'] |
| ur | building/mosque-mausoleum-imam-al-layth | ['1'] | [] |
| ur | building/muwaylih-castle | ['1', '36'] | ['1036'] |
| ur | building/pir-sucaeddin-ilyas-turbe | ['116', '4'] | ['4116'] |
| ur | building/po-i-kalyan | ['0', '0', '0', '0', '18', '27'] | ['18000', '27000', '36000', '81000'] |
| ur | building/tomb-of-sumbul-baba | ['691'] | ['1291'] |
| ur | concept/asma-al-alim | ['19'] | [] |
| ur | concept/asma-al-bari | ['12'] | [] |
| ur | concept/asma-al-malik | ['3'] | [] |
| ur | concept/asma-al-mujib | ['44'] | [] |
| ur | concept/asma-al-mumin | ['6'] | [] |
| ur | concept/asma-al-qabid | ['20'] | [] |
| ur | concept/asma-al-rahim | ['2'] | [] |
| ur | concept/asma-al-salam | ['5'] | [] |
| ur | concept/asma-al-sami | ['26'] | [] |
| ur | concept/ayyam-al-tashriq | [] | ['11', '11', '12', '12', '13', '13'] |
| ur | concept/buyanis | [] | ['3'] |
| ur | concept/diwan-fiqh | ['5'] | ['0', '5000'] |
| ur | concept/diwdar | [] | ['3'] |
| ur | concept/diyat-fiqh | ['10', '30', '300', '400', '630'] | ['10000', '300000', '30630', '400000'] |
| ur | concept/laylat-al-ghatas | [] | ['11', '6'] |
| ur | concept/mamluk-carpets | ['15', '16', '16'] | [] |
| ur | concept/masjid | ['65'] | ['1965'] |
| ur | concept/oriental-carpets-renaissance | ['13', '13', '14', '14', '15', '15'] | ['1660'] |
| ur | concept/qanabiri | [] | ['1'] |
| ur | concept/sebka | ['13', '14', '14', '15', '16'] | [] |
| ur | concept/siyam-muharram-ma-yuharram-sawmuh | [] | ['11', '12', '13'] |
| ur | concept/transylvanian-rugs | ['15', '16'] | [] |
| ur | course/ca-on-g11-avi3m-a-2 | ['1100'] | [] |
| ur | course/ca-on-g11-hrt3m-f-2 | ['2025'] | [] |
| ur | course/ca-on-g12-hnb4m-b-2 | ['10'] | [] |
| ur | event/aden-unrest-2015 | ['1'] | [] |
| ur | event/al-hadi-sets-out-for-najran-with-abdallah-ibn-al-khattab-al-hakami-294 | ['294'] | [] |
| ur | event/arbitration-of-siffin | ['37'] | [] |
| ur | event/conquest-of-cordoba-92 | ['92'] | [] |
| ur | event/death-ibn-fadl-allah-umari-749 | ['1'] | [] |
| ur | event/jahiz-imamate-works-200 | ['6'] | ['816'] |
| ur | event/muhyi-al-din-yahya-death-738 | [] | ['738', '9'] |
| ur | event/somnath-raid-416 | ['416'] | [] |
| ur | event/yaqut-mujam-definitive-625 | ['1'] | [] |
| ur | group/hadaf-production | ['200', '521'] | ['200000', '521000'] |
| ur | group/safiirka-islaamka | ['299', '505', '578', '621'] | ['299000', '505000', '578000', '621000'] |
| ur | group/warbahinta-nolosha-islaamka | ['461'] | ['2000', '461000'] |
| ur | group/zaydiyya | ['1962'] | ['1', '962'] |
| ur | invention/arabic-fiscal-register-reform | ['466'] | ['5'] |
| ur | invention/haytham-incoming-light-vision | ['0', '1', '2', '8'] | [] |
| ur | invention/ibn-muadh-twilight-height | ['2', '52'] | [] |
| ur | invention/tusi-linear-astrolabe | ['10'] | [] |
| ur | listing/al-baraka-group | [] | ['1'] |
| ur | listing/iium | ['1', '26'] | ['26000'] |
| ur | listing/iqraa-tv | ['1'] | [] |
| ur | listing/muzz | ['200', '356', '500'] | ['200000', '356000', '500000'] |
| ur | listing/quraish-game | [] | ['3'] |
| ur | listing/unearthed-trail-of-ibn-battuta | ['3'] | [] |
| ur | object/hisal-album | ['11', '7'] | ['117', '4', '73', '8'] |
| ur | object/ibriq-12-wajh | ['27'] | [] |
| ur | object/ibriq-harabish | ['6'] | ['13', '65', '8'] |
| ur | object/ibriq-marsus | ['15', '7'] | ['153', '2', '4', '71'] |
| ur | object/ibriq-mosul-1223 | ['11'] | [] |
| ur | object/ibriq-qitt | ['7'] | [] |
| ur | object/ibriq-zahri-hayawan | [] | ['10', '9'] |
| ur | object/inna-tayr | [] | ['12'] |
| ur | object/jali | ['16'] | [] |
| ur | object/jamal-rai | ['1944', '37', '38'] | [] |
| ur | object/jarra-iran-10 | [] | ['10', '10'] |
| ur | object/jarra-samarqand | [] | ['10'] |
| ur | object/jibril-amr | ['1994'] | [] |
| ur | object/jinas-isfandiyar | ['1330'] | [] |
| ur | object/kas-azraq | [] | ['8', '9'] |
| ur | object/khabiya-saljuqiyya | ['12', '12'] | [] |
| ur | object/khamsa-nizami-tabriz | ['15'] | [] |
| ur | object/khanjar-haywani | ['16'] | [] |
| ur | object/khanjar-mughali-1600 | ['17', '17'] | [] |
| ur | object/kubayya-sham | ['1250'] | [] |
| ur | object/kuuz-mina | ['14'] | [] |
| ur | object/kuz-baghdad-900 | ['22'] | [] |
| ur | object/kuz-basra-azraq | [] | ['9', '9'] |
| ur | object/kuz-fatimi | ['1080', '1100'] | ['1650'] |
| ur | object/kuz-nishabur-saljuq | ['12', '1984'] | [] |
| ur | object/kuz-rayy-1100 | ['1969', '1978'] | [] |
| ur | object/kuz-tanin | ['16'] | [] |
| ur | object/lawh-izniq-zahriyya | ['2000', '2005'] | [] |
| ur | object/lawh-khatt | ['14', '17'] | [] |
| ur | object/lawh-kitaba-1693 | ['1'] | [] |
| ur | object/lawh-musajj | ['8'] | [] |
| ur | object/lawh-rawada | ['16'] | [] |
| ur | object/lawh-ruus-khayl | ['11'] | [] |
| ur | object/loha-fatimi-1 | ['1000', '1100'] | [] |
| ur | object/loha-fatimi-2 | ['1000', '1100'] | [] |
| ur | object/loha-fatimi-3 | ['1000', '1100'] | [] |
| ur | object/loha-fatimi-4 | ['1000', '1100'] | [] |
| ur | object/loha-fatimi-5 | ['1000', '1100'] | [] |
| ur | object/loha-ispania-1400 | ['15'] | [] |
| ur | object/loha-khashab-1296 | ['1296'] | [] |
| ur | object/luhrasp-yajlis | ['1501', '1722', '1966', '1969', '1978', '24'] | [] |
| ur | object/maarakat-sarnal | ['1572'] | [] |
| ur | object/mallaqa-hilal | ['1', '1'] | ['13', '13', '4', '8'] |
| ur | object/mandil-usmani | ['1750', '1795', '18', '19'] | ['1820'] |
| ur | object/manqal-ispaniya | [] | ['15', '15', '16', '16'] |
| ur | object/mashhad-ustad | ['10', '1501', '1722'] | [] |
| ur | object/mibkhara-mamlukiyya | ['1250', '1300'] | ['1', '1910', '2', '709'] |
| ur | object/mibkhara-sayf | ['32', '33'] | ['2', '2', '321', '331'] |
| ur | object/mibkhara-sinnawriyya | ['1000', '1100', '1150', '1200'] | [] |
| ur | object/mihrab-kashan-1307 | ['1307', '707', '707'] | [] |
| ur | object/mihrab-qahira-1700 | ['18'] | [] |
| ur | object/mijmar-rasulid | ['13'] | [] |
| ur | object/minbar-mamluki | [] | ['15'] |
| ur | object/mosque-lamp-va-802 | ['14'] | [] |
| ur | object/nusba-izniqiyya | ['1560', '1600'] | ['1660', '1850'] |
| ur | object/nushirwan-mihran | ['25'] | [] |
| ur | object/physician-elixir | ['1913'] | [] |
| ur | object/qaeda-huqqa | [] | ['17'] |
| ur | object/qaeda-raas-asad | ['1150', '1220', '1884', '1975'] | [] |
| ur | object/qaeda-raas-tinnin | ['1977', '8'] | [] |
| ur | object/qalamdan-safawi-1667 | ['1855', '1931'] | [] |
| ur | object/qalamdan-shah | ['19'] | [] |
| ur | object/qalyan | ['1650', '1700', '1873'] | [] |
| ur | object/qamisha-bursa-1550 | ['1550', '1600'] | [] |
| ur | object/qamisha-mushakkal | ['16'] | [] |
| ur | object/qamisha-usmani-1550 | ['1550', '1599'] | [] |
| ur | object/qamishat-azhar | ['17'] | [] |
| ur | object/qarura-iran-800 | [] | ['10', '10', '10', '10', '9', '9'] |
| ur | object/qarura-mina | ['13'] | [] |
| ur | object/qarura-mubakkira | ['4'] | ['7', '9'] |
| ur | object/qarura-safawiyya-1523 | ['1523', '24'] | [] |
| ur | object/qasa-800 | [] | ['10', '10', '10', '9', '9', '9'] |
| ur | object/qasa-amul | [] | ['1'] |
| ur | object/qasa-faqir | ['1500'] | [] |
| ur | object/qasa-ghifin | [] | ['12'] |
| ur | object/qasa-handasi | ['133', '33', '7'] | [] |
| ur | object/qasa-kashan-1250 | [] | ['13', '13'] |
| ur | object/qasa-kitaba | ['10', '10'] | [] |
| ur | object/qasa-luster-faras | ['12'] | [] |
| ur | object/qasa-nishabur-900 | [] | ['10', '10'] |
| ur | object/qasa-nisr | ['1000'] | [] |
| ur | object/qasa-qaid-1100 | [] | ['12', '12', '13', '13'] |
| ur | object/qasa-rashaqa | ['10', '10'] | [] |
| ur | object/qasa-sahn-hindi | ['18', '18'] | [] |
| ur | object/qasa-saljuqiyya | ['26', '6'] | ['12', '12', '13', '13'] |
| ur | object/qasa-sini | ['9', '9'] | [] |
| ur | object/qasa-siyada | ['10', '10'] | [] |
| ur | object/qasa-tayrayn-samanid | ['10'] | ['100'] |
| ur | object/qindil-va-1342 | ['5'] | ['1345'] |
| ur | object/qita-jidar-samarra-1 | ['9'] | [] |
| ur | object/qita-kamkha | ['16', '16'] | [] |
| ur | object/qita-qaftan | ['16', '16'] | [] |
| ur | object/qurs-maadani | ['1916'] | [] |
| ur | object/rasim-bijapur-1600 | [] | ['1600'] |
| ur | object/rasm-shabb | ['132', '1501', '1722'] | [] |
| ur | object/rumh-hanjar | ['19'] | [] |
| ur | object/ruquq-sanaa | ['7', '8'] | [] |
| ur | object/safha-quran-1100 | [] | ['12', '12'] |
| ur | object/sahn-ghaznawi | ['12', '12'] | [] |
| ur | object/sahn-izniq-1550 | ['1', '39'] | [] |
| ur | object/sahn-kharshuf | ['1299', '17', '1922'] | [] |
| ur | object/sahn-lajvard-kashan | ['13', '13'] | [] |
| ur | object/sahn-tinaynayn | ['1965'] | [] |
| ur | object/sajjada-anhalt | ['16', '16', '16'] | [] |
| ur | object/sajjada-bashmina | [] | ['415', '9'] |
| ur | object/sajjada-bellini | ['17'] | [] |
| ur | object/sajjada-hayawan | ['16', '16'] | [] |
| ur | object/sajjada-hayawan-muqabil | ['14'] | [] |
| ur | object/sajjada-mamlukiyya | ['16', '1922'] | [] |
| ur | object/sajjada-salur | ['18', '18', '18', '19', '19', '19'] | [] |
| ur | object/sajjada-thalath | ['68'] | [] |
| ur | object/sajjada-ushak | ['17', '17', '17', '1922'] | [] |
| ur | object/sajjadat-imbatur | ['16', '16', '16', '1943'] | [] |
| ur | object/sajjadat-kashan | ['16', '16', '16'] | [] |
| ur | object/sajjadat-lotto | ['16', '1908'] | [] |
| ur | object/sanduq-siqilli | ['13', '13'] | [] |
| ur | object/saqf-16 | ['16', '16', '16'] | [] |
| ur | object/sayf-awrangzib | ['17', '17', '17'] | [] |
| ur | object/sayf-dakni | ['17', '17', '17', '17'] | [] |
| ur | object/shah-jahan-shirfa | ['1627', '1628', '1955'] | ['17'] |
| ur | object/sibha-aqiq | ['1948'] | ['10', '12', '12', '12', '9', '9'] |
| ur | object/sunduq-zuhur | ['17'] | ['16'] |
| ur | object/suwar-kawakib-met | [] | ['25', '8'] |
| ur | object/swan-neck-bottle-met | ['19', '19'] | [] |
| ur | object/tahmuras-div | ['23'] | [] |
| ur | object/taj-amud-zahra | ['4'] | [] |
| ur | object/tamthal-taj | ['12', '13'] | ['143', '5', '5', '56'] |
| ur | object/tanbur-shami | ['1800', '1800'] | [] |
| ur | object/tayr-abyad-aswad | ['84'] | ['1740', '1930'] |
| ur | object/tayr-mantiq | ['11', '1963'] | [] |
| ur | object/tinni-saz | ['17', '3'] | [] |
| ur | object/ulba-aj-964 | ['964'] | [] |
| ur | object/ulba-suriyya | ['11', '11', '11', '12', '12', '12'] | [] |
| ur | object/ulbat-morgan | ['11', '11', '11', '12', '12', '12'] | [] |
| ur | object/usturlab-farsi-1667 | ['1667', '1667'] | [] |
| ur | object/waraqa-diosqurid-1224 | ['13'] | [] |
| ur | object/waraqa-quran-13 | ['13', '13', '13', '13', '14', '14'] | [] |
| ur | object/waraqa-quran-9 | ['10', '10', '10', '9'] | [] |
| ur | object/waraqa-quran-9th-cle | ['9'] | [] |
| ur | object/waraqa-quran-9th-misr | [] | ['9'] |
| ur | object/waraqa-quran-harat | ['1501', '1722'] | ['15'] |
| ur | object/waraqa-quran-saljuq | [] | ['12', '12', '12'] |
| ur | object/waraqat-mushaf-10 | ['10'] | [] |
| ur | object/waraqat-mushaf-9 | ['9', '9'] | [] |
| ur | object/warda-shah-jahan | ['1955'] | [] |
| ur | object/watad-ribat | [] | ['13', '13', '13'] |
| ur | object/yunus-hut | ['1933'] | [] |
| ur | person/abd-al-aziz-al-alawi | [] | ['4'] |
| ur | person/abd-al-ghani-al-maqdisi | ['1204'] | ['500', '541', '595', '604', '66'] |
| ur | person/abd-al-hamid-ibn-badis | ['1931'] | [] |
| ur | person/abd-al-latif-al-baghdadi | ['585'] | ['5', '557', '588'] |
| ur | person/abd-al-rahman-ibn-awf | ['100', '80'] | ['100000', '80000'] |
| ur | person/abd-al-razzaq-al-bitar | ['1916'] | [] |
| ur | person/abd-allah-ibn-rawaha | ['8'] | [] |
| ur | person/abd-el-krim | ['1', '250'] | ['250000'] |
| ur | person/abdelaziz-thaalbi | ['1'] | [] |
| ur | person/abdul-habib-attari | [] | ['24', '7'] |
| ur | person/abdullah-ibn-abbas | ['68'] | ['688'] |
| ur | person/abdullah-ibn-al-zubayr | ['2', '72', '72'] | [] |
| ur | person/abu-al-rabi-sulayman-marinid | ['23'] | [] |
| ur | person/abu-ishaq-ibrahim-al-marwazi | ['340'] | [] |
| ur | person/abu-khalifa-al-jumhi | ['305'] | [] |
| ur | person/abu-l-ala-al-maarri | ['363'] | [] |
| ur | person/abu-nadra-al-abdi | [] | ['108', '90'] |
| ur | person/abu-talib | ['578'] | [] |
| ur | person/abu-ubayd-ibn-masud | ['13'] | [] |
| ur | person/abu-umar-al-duri | ['324'] | [] |
| ur | person/ahmedin-jebel | [] | ['3', '5'] |
| ur | person/ahmet-davutoglu | ['1'] | ['100', '26', '51'] |
| ur | person/al-abraqawhi-ahmad | ['701'] | [] |
| ur | person/al-amjad-bahram-shah | ['628'] | [] |
| ur | person/al-bisati | ['842'] | [] |
| ur | person/al-bukhari-makki-ahmad | ['948'] | [] |
| ur | person/al-ghamidiyya | ['9'] | [] |
| ur | person/al-hajjaj-ibn-yusuf | ['40'] | [] |
| ur | person/al-husayn-ibn-ali-al-maghribi | ['370'] | [] |
| ur | person/al-kiya-al-harrasi-ali-ibn-muhammad | ['504'] | [] |
| ur | person/al-malik-al-amjad-hasan | ['670'] | [] |
| ur | person/al-miswar-ibn-makhrama | ['8'] | [] |
| ur | person/al-zahir-qansuh | ['13'] | [] |
| ur | person/ali-al-fusayhi | [] | ['13'] |
| ur | person/ali-al-mirghani | ['1'] | [] |
| ur | person/ali-ibn-al-furat | ['18'] | [] |
| ur | person/ali-ibn-isa-ibn-mahan | ['40'] | ['40000'] |
| ur | person/alireza-panahian | ['1344', '28'] | ['17', '1965'] |
| ur | person/asad-al-din-shirkuh-homs | [] | ['9'] |
| ur | person/dasad-latif | ['1'] | [] |
| ur | person/devlet-bahceli | ['1', '1'] | ['40'] |
| ur | person/farouk-el-baz | ['1'] | [] |
| ur | person/fawad-ahmed | ['109'] | ['20'] |
| ur | person/firdaus-wong-wai-hung | ['15', '20', '350', '350', '540', '540'] | ['15000', '20000', '350000', '350000', '540000', '540000'] |
| ur | person/french-montana | ['500'] | ['500000'] |
| ur | person/hamad-bin-khalifa-al-thani | ['1'] | ['100'] |
| ur | person/hamza-yusuf | ['1', '1'] | ['500'] |
| ur | person/hassan-i-of-morocco | ['25'] | ['25000'] |
| ur | person/hussein-bin-ali-al-hashimi | ['1'] | [] |
| ur | person/ibn-al-khayyat | [] | ['11'] |
| ur | person/ibn-al-latti | ['635'] | [] |
| ur | person/ibn-al-zahiri | ['696'] | [] |
| ur | person/ibn-awn-hanafi | ['916'] | [] |
| ur | person/ibn-fahd-jar-allah-muhibb-al-din-muhammad | ['954'] | [] |
| ur | person/ibn-hamdun-bahaa-al-din | ['462'] | [] |
| ur | person/ibn-khaldun | ['808'] | ['732'] |
| ur | person/ibn-qudama-al-maqdisi | ['2', '2'] | ['620'] |
| ur | person/ibrahim-ibn-al-mahdi | ['201'] | [] |
| ur | person/inzamam-ul-haq | ['83'] | ['100', '100', '33'] |
| ur | person/jaber-ii-al-sabah | [] | ['3', '30'] |
| ur | person/junaid-jamshed | ['500'] | ['1980', '1990'] |
| ur | person/kabiru-gombe | ['1'] | [] |
| ur | person/khabib-nurmagomedov | ['19'] | [] |
| ur | person/khadija | ['605'] | [] |
| ur | person/khadim-hussain-rizvi | ['200'] | ['200000', '2189'] |
| ur | person/khalid-basalamah | ['1'] | [] |
| ur | person/khamzat-chimaev | ['1'] | [] |
| ur | person/knaan | ['1'] | [] |
| ur | person/korra-the-taymi | ['121'] | ['121000'] |
| ur | person/mahathir-mohamad | ['1'] | ['100', '100', '1940'] |
| ur | person/maher-zain | ['1', '1'] | [] |
| ur | person/maymuna-bint-al-harith | [] | ['7'] |
| ur | person/meer-mosharraf-hossain | ['1912'] | [] |
| ur | person/mehmet-oz | ['630'] | ['1980', '2000', '630000'] |
| ur | person/mirsaid-sultan-galiev | ['20', '25'] | ['20000', '25000'] |
| ur | person/mizz-nina | ['1'] | [] |
| ur | person/mohamed-salah | ['1', '300'] | ['100', '16', '300000'] |
| ur | person/mohammad-hossein-pouyanfar | ['24'] | ['14'] |
| ur | person/mohammad-nabi | ['1', '1', '116'] | ['100', '1920', '20', '21', '3', '4'] |
| ur | person/muawiya-ibn-abi-sufyan | ['100000', '200000'] | ['100000200000', '1950', '53'] |
| ur | person/muhammad | ['11'] | [] |
| ur | person/muhammad-ibn-malikshah | ['14'] | [] |
| ur | person/muhammad-yunus | ['1', '1', '28', '39'] | ['28000', '39000'] |
| ur | person/nadia-emara | ['1'] | [] |
| ur | person/naftawayh | ['307'] | ['3', '7'] |
| ur | person/nasib-bey-yusifbeyli | ['1'] | [] |
| ur | person/necip-fazil-kisakurek | ['1'] | ['1970', '1970'] |
| ur | person/norhafizah-musa | ['200'] | ['200000'] |
| ur | person/nour-el-sherbini | ['1'] | ['18', '2', '2017', '45'] |
| ur | person/oki-setiana-dewi | ['2025'] | ['13', '1989'] |
| ur | person/osman-hamdi-bey | ['1881'] | [] |
| ur | person/ousmane-sembene | ['1'] | [] |
| ur | person/rashida-tlaib | ['2018'] | ['12', '6'] |
| ur | person/riz-ahmed | ['1'] | ['1970', '9'] |
| ur | person/riza-kayaalp | ['1'] | [] |
| ur | person/rokeya-sakhawat-hossain | ['1'] | [] |
| ur | person/said-bin-misfer | ['1'] | [] |
| ur | person/saleh-al-maghamsi | ['2026', '21'] | [] |
| ur | person/saleh-al-osaimi | ['1', '1413'] | [] |
| ur | person/samia-suluhu-hassan | ['21'] | [] |
| ur | person/samori-ture | ['1873'] | ['1860', '1960'] |
| ur | person/shabana-mahmood | ['55', '7'] | [] |
| ur | person/shukri-al-quwatli | ['1', '1'] | ['63'] |
| ur | person/sultan-jahan | ['1'] | [] |
| ur | person/tamim-al-dari | [] | ['9', '9'] |
| ur | person/turki-bin-said | ['1'] | [] |
| ur | person/umar-ibn-al-khattab | ['16', '622'] | ['1662'] |
| ur | person/uthman-ibn-affan | ['12', '150', '35', '8'] | ['100000', '12000', '150000', '35000', '8000'] |
| ur | person/wadi-annuar | ['1', '3', '3', '4', '40', '40'] | ['40000', '40000'] |
| ur | person/walid-al-muallem | ['2'] | [] |
| ur | person/waqar-younis | ['2003'] | ['2000'] |
| ur | person/yahya-kemal-beyatli | ['1', '1', '1'] | [] |
| ur | person/yasser-al-dosari | ['1995'] | [] |
| ur | person/yazid-ibn-al-qaqa | ['129'] | [] |
| ur | person/youssou-ndour | ['1'] | [] |
| ur | person/yusuf-dikec | ['1'] | [] |
| ur | person/yusuf-mansur | ['75', '8'] | ['1990', '75800'] |
| ur | person/zainul-abedin | ['1943', '1974'] | ['105', '1940'] |
| ur | person/zakaullah-of-dehli | ['1'] | [] |
| ur | person/zayd-ibn-haritha | ['629', '8'] | [] |
| ur | place/al-qamashiyya-yemen | ['4'] | ['288', '288'] |
| ur | place/al-uyayn-yemen | ['10'] | [] |
| ur | place/al-zurayba | ['1'] | [] |
| ur | place/arjish | ['4'] | [] |
| ur | place/arzan-al-rum | ['2'] | ['5600', '605'] |
| ur | place/awdaghast | ['10'] | [] |
| ur | place/awrangabad-sayyid | ['2'] | [] |
| ur | place/bab-al-hadid | ['15'] | [] |
| ur | place/bahr-al-zulumat | ['15'] | [] |
| ur | place/basta | ['5'] | [] |
| ur | place/bilzama | ['10', '15'] | [] |
| ur | place/buhayrat-tinnis | ['10'] | [] |
| ur | place/bunah | ['10'] | [] |
| ur | place/chamchamal | [] | ['1'] |
| ur | place/dar-al-miqyas | ['10'] | [] |
| ur | place/dayarat-wadi-al-natrun | ['5'] | [] |
| ur | place/dimhara | ['15'] | [] |
| ur | place/djerba | ['344440'] | ['34440'] |
| ur | place/dras | ['83285'] | [] |
| ur | place/dutch-east-indies | ['25'] | ['5'] |
| ur | place/ghayara | ['5'] | [] |
| ur | place/ghent | ['10'] | [] |
| ur | place/hisn-al-zaynabi | ['2'] | [] |
| ur | place/hormuz-kirman | ['10'] | [] |
| ur | place/inkalas | ['15'] | [] |
| ur | place/jabal-al-lakkam | ['5'] | [] |
| ur | place/khaniqin | ['1'] | [] |
| ur | place/kharkhir | ['20'] | [] |
| ur | place/khaymakhith | ['15'] | [] |
| ur | place/lankabalus | ['10'] | [] |
| ur | place/lipari | ['15'] | [] |
| ur | place/maqna | ['1'] | [] |
| ur | place/mecca | ['191', '200', '300', '300', '70'] | ['191000', '1960', '200000', '300000', '300000', '70000'] |
| ur | place/mihrajan-khurasan | ['10'] | [] |
| ur | place/nahr-al-mara | ['2'] | [] |
| ur | place/nahr-al-sila | ['2'] | [] |
| ur | place/nahr-al-ubulla | ['15'] | [] |
| ur | place/nahr-bugu | ['40'] | ['8'] |
| ur | place/orleans | ['5'] | [] |
| ur | place/qashmir | ['15'] | [] |
| ur | place/rishahr | ['10'] | [] |
| ur | place/rushiya | ['10'] | [] |
| ur | place/sala | ['10'] | [] |
| ur | place/samannud | ['15', '15'] | [] |
| ur | place/sanbat | ['10'] | [] |
| ur | place/sarfand | ['5'] | [] |
| ur | place/sirjan | ['10'] | [] |
| ur | place/suq-al-ahwaz | ['15', '16'] | [] |
| ur | place/surqusa | ['15', '20'] | [] |
| ur | place/tabas | ['10'] | [] |
| ur | place/tashmis | ['5'] | [] |
| ur | place/tha-laba | ['5'] | [] |
| ur | place/tibat | ['15'] | [] |
| ur | place/tuha | ['5'] | [] |
| ur | place/tumushkat | ['88'] | ['888'] |
| ur | place/turupi | ['5'] | [] |
| ur | place/tuyuyn | ['10'] | [] |
| ur | place/zaila | ['10', '15'] | [] |
| ur | place/zawada | ['15'] | [] |
| ur | practice/hajj | ['11', '13', '1908'] | ['12'] |
| ur | screen/al-massir-1997 | [] | ['12', '1990'] |
| ur | source/al-jihad-fi-al-islam | ['1', '4'] | [] |
| ur | work/forgive-me-maher-zain | ['1'] | [] |
| ur | work/islamonline | ['120'] | ['120000', '6'] |
| ur | work/life-of-the-last-prophet-yusuf-islam | ['1'] | [] |
| ur | work/quran-liberation-and-pluralism | ['1'] | [] |
| tr | building/al-muwaffaqiyya | ['267'] | [] |
| tr | building/ashkelon-grand-mosque | ['0', '0'] | [] |
| tr | building/hatuniye-medresesi-karaman | ['783014'] | ['14', '17', '783'] |
| tr | building/imamzadeh-abbas-sari | ['827'] | ['1'] |
| tr | building/jama-masjid-gulbarga | ['769013'] | ['13', '769'] |
| tr | building/kiraly-bath-buda | [] | ['19'] |
| tr | building/mausoleum-of-anas | ['783005', '783006'] | ['5', '6', '783', '783'] |
| tr | building/mausoleum-of-yunus-al-dawadar | ['783007'] | ['7', '783'] |
| tr | building/muwaylih-castle | ['1', '36'] | ['1036'] |
| tr | building/pir-sucaeddin-ilyas-turbe | ['116', '4'] | ['4116'] |
| tr | building/po-i-kalyan | ['0', '0', '0', '0', '18', '27'] | ['18000', '27000', '36000', '81000'] |
| tr | building/quwwat-ul-islam-mosque-delhi | ['91', '92'] | ['587'] |
| tr | building/sehzade-mahmud-turbesi-bursa | ['105', '1992'] | [] |
| tr | building/turabek-khanym-mausoleum | [] | ['14', '14'] |
| tr | concept/aniconism-in-islam | [] | ['2', '8'] |
| tr | concept/ashariyya | [] | ['11', '8'] |
| tr | concept/asma-al-rahim | ['2'] | [] |
| tr | concept/asma-al-rahman | ['1'] | [] |
| tr | concept/asma-al-salam | ['5'] | [] |
| tr | concept/ayyam-al-tashriq | [] | ['11', '11', '12', '12', '13', '13'] |
| tr | concept/buddhism-islamenc | [] | ['5'] |
| tr | concept/buyanis | [] | ['3'] |
| tr | concept/diwan-fiqh | ['12', '5'] | ['12000', '5000'] |
| tr | concept/diwdar | [] | ['3'] |
| tr | concept/diyat-fiqh | ['10', '30', '300', '400', '630'] | ['10000', '300000', '30630', '400000'] |
| tr | concept/hedwig-glass | [] | ['11', '12', '5', '6'] |
| tr | concept/hinduism-islamenc | [] | ['15', '15'] |
| tr | concept/laylat-al-ghatas | [] | ['11', '6'] |
| tr | concept/masjid | ['65'] | ['1965'] |
| tr | concept/mukataba | [] | ['2', '3'] |
| tr | concept/nafr-hajj | [] | ['12', '12', '13', '13'] |
| tr | concept/nisab | ['2', '975'] | ['2975'] |
| tr | concept/oriental-carpets-renaissance | ['16'] | ['1660'] |
| tr | concept/qanabiri | [] | ['1'] |
| tr | concept/siyam-muharram-ma-yuharram-sawmuh | [] | ['11', '12', '13'] |
| tr | concept/tariqa | [] | ['6'] |
| tr | event/ahmad-ibn-yahya-dies-at-saada-in-jumada-ii-322-ah-and-hassan-ibn-uthman-enters-with-a-pledge-of-safety | ['322'] | [] |
| tr | event/ibn-dhi-al-tawq-is-killed-by-abd-allah-ibn-abi-al-faraat-in-dhu-al-hijja-299-ah | ['299'] | [] |
| tr | event/jahiz-imamate-works-200 | ['6'] | ['16'] |
| tr | event/mongol-raids-multan-643 | [] | ['13', '7'] |
| tr | event/siege-of-multan-1398 | ['1526'] | [] |
| tr | group/bani-al-ahmar | ['730'] | [] |
| tr | group/banu-yafran | ['347'] | [] |
| tr | group/ibadiyya | [] | ['4'] |
| tr | group/mutazila | [] | ['11', '3', '5', '9'] |
| tr | object/al-qamis-al-tilismi | [] | ['15', '16', '17', '18'] |
| tr | object/hirz-irani | [] | ['16', '17'] |
| tr | object/hisal-album | ['11', '7'] | ['117', '4', '73', '8'] |
| tr | object/hushang-majma | [] | ['15'] |
| tr | object/ibriq-12-wajh | [] | ['12'] |
| tr | object/ibriq-harabish | ['6'] | ['13', '65', '8'] |
| tr | object/ibriq-marsus | ['15', '7'] | ['153', '2', '4', '71'] |
| tr | object/ibriq-qitt | [] | ['7', '7'] |
| tr | object/ibriq-zahri-hayawan | [] | ['10', '10', '9', '9'] |
| tr | object/inna-murasas | [] | ['13'] |
| tr | object/inna-tayr | [] | ['12', '12'] |
| tr | object/iskandar-sharaf | [] | ['16'] |
| tr | object/jali | [] | ['16'] |
| tr | object/jamal-rai | ['1944'] | [] |
| tr | object/jarra-iran-10 | [] | ['10', '10', '10'] |
| tr | object/jarra-samarqand | [] | ['10', '10'] |
| tr | object/jibril-amr | ['1570', '1620', '1994'] | ['1595', '1595'] |
| tr | object/jild-quran-usmani | [] | ['15', '15'] |
| tr | object/jinas-isfandiyar | ['1330'] | [] |
| tr | object/kas-al-wad | [] | ['12'] |
| tr | object/kas-azraq | [] | ['8', '8', '9', '9'] |
| tr | object/khabiya-saljuqiyya | [] | ['12', '12', '12', '12', '12'] |
| tr | object/khanjar-haywani | [] | ['16'] |
| tr | object/khanjar-mughali-1600 | [] | ['17'] |
| tr | object/kubayya-sham | ['1250'] | [] |
| tr | object/kuz-basra-azraq | [] | ['9', '9', '9'] |
| tr | object/kuz-fatimi | ['1080', '1100'] | ['1650'] |
| tr | object/kuz-nishabur-saljuq | ['1984'] | ['12', '12', '12'] |
| tr | object/kuz-rayy-1100 | ['1969', '1978'] | ['12', '12'] |
| tr | object/kuz-tanin | [] | ['16', '16'] |
| tr | object/lawh-izniq-zahriyya | ['2000', '2005'] | [] |
| tr | object/lawh-khatt | [] | ['16', '17', '17'] |
| tr | object/lawh-kitaba-1693 | ['56'] | [] |
| tr | object/lawh-kunya-1381 | ['1381', '2'] | [] |
| tr | object/lawh-rawada | [] | ['16', '16'] |
| tr | object/lawh-ruus-khayl | [] | ['11', '11'] |
| tr | object/lawh-sunduq-aj | [] | ['10', '10', '10', '11', '11', '11'] |
| tr | object/loha-fatimi-4 | ['1000', '1100'] | [] |
| tr | object/loha-fatimi-5 | ['1000', '1100'] | [] |
| tr | object/loha-ispania-1400 | ['1894', '216'] | ['15'] |
| tr | object/luhrasp-yajlis | ['1019', '1025', '1501', '1722', '1966', '1969'] | [] |
| tr | object/maarakat-sarnal | ['1572'] | [] |
| tr | object/maktaba-al-zaydani | ['4000'] | [] |
| tr | object/mallaqa-hilal | ['1', '1'] | ['11', '13', '13', '4', '8'] |
| tr | object/manafi-nisr | [] | ['13', '13'] |
| tr | object/mandil-usmani | ['123', '1750', '1795', '1929', '1988', '57'] | ['18', '1820'] |
| tr | object/manqal-ispaniya | [] | ['15', '15', '16', '16'] |
| tr | object/mashhad-ustad | ['10', '1501', '1570', '1590', '1722'] | [] |
| tr | object/mazhariyya-mubakkira | [] | ['6', '7', '8'] |
| tr | object/mibkhara-mamlukiyya | ['1250', '1300'] | ['1910', '2', '709'] |
| tr | object/mibkhara-sayf | ['118', '32', '33'] | ['2', '2', '321', '331'] |
| tr | object/mibkhara-sinnawriyya | ['1150', '1200'] | ['10', '11'] |
| tr | object/mihrab-kashan-1307 | ['1307', '1307', '707', '707'] | [] |
| tr | object/minbar-mamluki | [] | ['15'] |
| tr | object/mira-4-awraq | [] | ['12', '12', '13', '13'] |
| tr | object/mira-sfinks | [] | ['13', '13'] |
| tr | object/mirqad-shami | [] | ['13', '13', '14', '14'] |
| tr | object/misba-turkiyya | ['1557'] | [] |
| tr | object/munis-ahrar | [] | ['1330', '1340', '41', '741'] |
| tr | object/mushaf-al-dam | ['1996'] | [] |
| tr | object/mushaf-samarkand | ['378'] | ['19', '2', '8', '9'] |
| tr | object/mushaf-timuri | ['110', '49', '5', '8'] | ['14', '15'] |
| tr | object/mushaf-topkapi | ['32'] | [] |
| tr | object/nat-al-hayawan | [] | ['13'] |
| tr | object/nusba-izniqiyya | ['1560', '1600'] | ['1660', '1850'] |
| tr | object/physician-elixir | ['1913'] | [] |
| tr | object/plate-va-86454 | [] | ['19'] |
| tr | object/qaeda-amud-zahra | ['5', '960', '976'] | [] |
| tr | object/qaeda-huqqa | [] | ['17', '17'] |
| tr | object/qaeda-huqqa-dakni | [] | ['17', '17', '17'] |
| tr | object/qaeda-raas-asad | ['1150', '1220', '1884', '1975'] | ['13'] |
| tr | object/qaeda-raas-tinnin | ['1977', '8'] | ['13', '13'] |
| tr | object/qalamdan-safawi-1667 | ['1855', '1931'] | [] |
| tr | object/qalamdan-shah | [] | ['19'] |
| tr | object/qalyan | ['1650', '1700', '1873'] | [] |
| tr | object/qamisha-bursa-1550 | ['1550', '1600'] | [] |
| tr | object/qamisha-mushakkal | [] | ['16', '16'] |
| tr | object/qamisha-usmani-1550 | ['1550', '1599'] | [] |
| tr | object/qarura-iran-800 | [] | ['10', '10', '10', '10', '9', '9'] |
| tr | object/qarura-mina | [] | ['13', '13'] |
| tr | object/qarura-mubakkira | ['4'] | ['7', '7', '7', '9', '9', '9'] |
| tr | object/qarura-safawiyya-1523 | ['1523', '24'] | [] |
| tr | object/qasa-800 | [] | ['10', '10', '10', '9', '9', '9'] |
| tr | object/qasa-amul | [] | ['11', '11', '11', '12', '12', '12'] |
| tr | object/qasa-faqir | ['1500'] | ['18'] |
| tr | object/qasa-ghazal | [] | ['11', '11', '11'] |
| tr | object/qasa-ghifin | [] | ['12', '12'] |
| tr | object/qasa-handasi | ['33', '7'] | [] |
| tr | object/qasa-kashan-1250 | [] | ['13', '13', '13', '13'] |
| tr | object/qasa-luster-faras | [] | ['12'] |
| tr | object/qasa-nishabur-900 | [] | ['10', '10', '10'] |
| tr | object/qasa-nishabur-shakhs | [] | ['10', '10'] |
| tr | object/qasa-nisr | ['1000'] | [] |
| tr | object/qasa-qaid-1100 | [] | ['12', '12', '12', '13', '13', '13'] |
| tr | object/qasa-rashaqa | [] | ['10'] |
| tr | object/qasa-saljuqiyya | ['109', '26', '6'] | ['12', '12', '13', '13'] |
| tr | object/qasa-siyada | [] | ['10', '10', '9', '9'] |
| tr | object/qasa-tayrayn-samanid | [] | ['10', '10', '100'] |
| tr | object/qasa-waal | [] | ['11', '11'] |
| tr | object/qindil-aydakin | ['1285'] | [] |
| tr | object/qindil-va-1309 | ['10', '1309'] | [] |
| tr | object/qindil-va-1340 | ['1340'] | [] |
| tr | object/qindil-va-1342 | ['1342', '5'] | [] |
| tr | object/qita-harir-14 | [] | ['14'] |
| tr | object/qita-jidar-samarra-1 | [] | ['3', '9', '9'] |
| tr | object/qita-jidar-samarra-2 | [] | ['9', '9'] |
| tr | object/qita-kashan-1200 | [] | ['13', '13', '13', '14'] |
| tr | object/qurs-maadani | ['1916'] | [] |
| tr | object/rasim-mughali-1610 | ['1605', '1627'] | [] |
| tr | object/rasm-shabb | ['1501', '1722'] | [] |
| tr | object/rumh-hanjar | [] | ['19'] |
| tr | object/ruquq-sanaa | [] | ['7', '7', '8', '8'] |
| tr | object/safha-quran-1100 | [] | ['12', '12'] |
| tr | object/sahn-ghaznawi | ['1100'] | ['11', '11', '11', '11', '11', '12'] |
| tr | object/sahn-izniq-1550 | ['1', '39'] | ['16'] |
| tr | object/sahn-kharshuf | ['1299', '1535', '1540', '1922'] | [] |
| tr | object/sahn-tayran | ['2', '3', '8'] | [] |
| tr | object/sahn-tinaynayn | ['1965'] | [] |
| tr | object/sajjada-bellini | [] | ['16', '16', '16', '16', '17', '17'] |
| tr | object/sajjada-hayawan | [] | ['16'] |
| tr | object/sajjada-hayawan-muqabil | [] | ['13'] |
| tr | object/sajjada-mamlukiyya | ['1922'] | ['16'] |
| tr | object/sajjada-nakhl | [] | ['16', '17'] |
| tr | object/sajjada-salur | [] | ['18', '18', '19', '19'] |
| tr | object/sajjada-thalath | ['68'] | [] |
| tr | object/sajjada-ushak | ['1922'] | ['17'] |
| tr | object/sajjadat-imbatur | ['1943'] | [] |
| tr | object/sajjadat-kashan | ['16', '16'] | [] |
| tr | object/sajjadat-lotto | ['1908'] | ['16', '16'] |
| tr | object/sanduq-siqilli | [] | ['13'] |
| tr | object/satl-hammam | [] | ['1501', '1722'] |
| tr | object/sayf-awrangzib | ['1680'] | ['17', '17'] |
| tr | object/shah-jahan-shirfa | ['1627', '1628', '1955'] | ['17'] |
| tr | object/shamaadan-anatul | ['21', '21', '3', '3', '3', '3'] | ['24', '4', '5', '9'] |
| tr | object/sharit-balat-1215 | ['1215', '1215'] | [] |
| tr | object/sibha-aqiq | ['1948'] | ['10', '12', '12', '12', '9', '9'] |
| tr | object/siniya-ayyubiyya | ['5', '5'] | ['3', '53'] |
| tr | object/siniya-mamlukiyya | [] | ['13', '1340', '14'] |
| tr | object/sprinkler-va-182895 | [] | ['17'] |
| tr | object/sprinkler-va-182896 | [] | ['17', '1850'] |
| tr | object/sunduq-zuhur | [] | ['16'] |
| tr | object/suwar-kawakib-met | [] | ['15'] |
| tr | object/swan-neck-bottle-met | [] | ['19'] |
| tr | object/tahmuras-div | ['23'] | ['16'] |
| tr | object/tamthal-taj | [] | ['11', '12', '12', '12', '12', '13'] |
| tr | object/tankard-va-1177248 | [] | ['17', '19', '19', '19'] |
| tr | object/tayr-mantiq | ['11', '1963'] | [] |
| tr | object/tinni-saz | ['17', '3'] | [] |
| tr | object/ulba-suriyya | [] | ['11', '11'] |
| tr | object/ulbat-morgan | ['1917'] | ['11', '11', '12', '12'] |
| tr | object/usturlab-farsi-1667 | ['1667', '1667', '1667'] | [] |
| tr | object/usturlab-farsi-17 | [] | ['17', '17'] |
| tr | object/usturlab-farsi-1715 | ['1715'] | ['10', '16'] |
| tr | object/waraqa-diosqurid-1224 | [] | ['8'] |
| tr | object/waraqa-gulistan | ['1213', '1291'] | [] |
| tr | object/waraqa-quran-13 | [] | ['13', '14', '14'] |
| tr | object/waraqa-quran-9 | [] | ['10', '10'] |
| tr | object/waraqa-quran-9th-cle | [] | ['9'] |
| tr | object/waraqa-quran-9th-misr | [] | ['9'] |
| tr | object/waraqa-quran-andalus | [] | ['13', '13', '14'] |
| tr | object/waraqa-quran-harat | ['1501', '1722'] | ['15', '16', '16'] |
| tr | object/waraqa-quran-mamluk | ['1300'] | ['14', '14', '14'] |
| tr | object/waraqa-quran-qahira-1300 | ['1300'] | ['14', '14', '7'] |
| tr | object/waraqa-quran-saljuq | [] | ['12', '12', '12'] |
| tr | object/waraqat-mushaf-10 | [] | ['10', '9'] |
| tr | object/warda-shah-jahan | ['1955'] | [] |
| tr | object/watad-ribat | [] | ['13', '13', '13', '13'] |
| tr | object/yunus-hut | ['1933'] | [] |
| tr | object/zarf-finjan | [] | ['17'] |
| tr | object/zayyina-jigha | [] | ['18', '18'] |
| tr | person/abd-al-aziz-al-alawi | [] | ['4'] |
| tr | person/abd-al-ghani-al-maqdisi | ['1204', '22'] | ['500', '541', '595', '604'] |
| tr | person/abd-al-ghani-al-rafii | ['1223'] | [] |
| tr | person/abd-al-hamid-ibn-badis | ['1931'] | [] |
| tr | person/abd-al-latif-al-baghdadi | ['585'] | ['557', '5855'] |
| tr | person/abd-al-malik-ibn-salih | ['196'] | [] |
| tr | person/abd-al-qadir-al-jilani | ['2'] | [] |
| tr | person/abd-al-rahman-ibn-awf | ['100', '80'] | ['100000', '80000'] |
| tr | person/abu-ishaq-al-adidabi | [] | ['11', '11', '5', '5'] |
| tr | person/abu-ishaq-ibrahim-al-marwazi | ['340'] | [] |
| tr | person/abu-khalifa-al-jumhi | ['305'] | [] |
| tr | person/abu-l-layth-al-samarqandi | [] | ['10', '4'] |
| tr | person/abu-mansur-al-azhari | ['3'] | ['171', '282', '282', '311', '370', '370'] |
| tr | person/abu-nadra-al-abdi | [] | ['108', '90'] |
| tr | person/ahmad-al-bashbishi | ['1040'] | [] |
| tr | person/al-abbas-ibn-al-walid | ['707', '88'] | [] |
| tr | person/al-abbas-ibn-muhammad | ['6'] | ['776'] |
| tr | person/al-amjad-bahram-shah | ['628'] | [] |
| tr | person/al-bisati | ['842'] | [] |
| tr | person/al-bukhari-makki-ahmad | ['948'] | [] |
| tr | person/al-malik-al-amjad-hasan | ['670'] | [] |
| tr | person/al-rabi-ibn-anas | [] | ['139'] |
| tr | person/al-tabari | ['7'] | [] |
| tr | person/ali-al-fusayhi | [] | ['13'] |
| tr | person/ali-ibn-al-furat | ['18'] | [] |
| tr | person/ali-ibn-isa-ibn-mahan | ['40'] | ['40000'] |
| tr | person/ali-ibn-jafar-al-madini | ['234'] | [] |
| tr | person/ali-ibn-muhammad-ibn-ghanim | ['1004', '1514', '1596', '920'] | [] |
| tr | person/ali-ibn-yahya-al-zayri | ['13'] | [] |
| tr | person/asad-al-din-shirkuh-homs | [] | ['9'] |
| tr | person/attab-ibn-usayd | [] | ['6'] |
| tr | person/daysim-ibn-ibrahim-al-kurdi | [] | ['4'] |
| tr | person/ibn-al-akhram-muhammad-ibn-yaqub | [] | ['4'] |
| tr | person/ibn-al-husayri | ['636'] | [] |
| tr | person/ibn-al-mallah-al-ramli | ['923'] | [] |
| tr | person/ibn-awn-hanafi | ['916'] | [] |
| tr | person/ibn-fahd-jar-allah-muhibb-al-din-muhammad | ['954'] | [] |
| tr | person/ibn-hamdun-bahaa-al-din | ['462'] | [] |
| tr | person/ibn-ruslan | ['844'] | [] |
| tr | person/ibrahim-ibn-al-mahdi | ['201'] | [] |
| tr | person/imam-al-haramayn-al-juwayni | ['419'] | ['1400', '25'] |
| tr | person/ismail-ibn-ayyash | [] | ['2'] |
| tr | person/izz-al-din-ibn-al-saigh | ['683'] | [] |
| tr | person/khaled-montaser | ['2011'] | ['1', '10', '10', '7'] |
| tr | person/khalil-ibn-muhammad-al-aqfahsi-abu-al-safa | ['359', '365'] | ['1995', '1997', '763', '802'] |
| tr | person/khawat-ibn-jubayr | ['40'] | ['74'] |
| tr | person/mansa-musa | ['1312', '1337'] | [] |
| tr | person/maymuna-bint-al-harith | [] | ['7'] |
| tr | person/mujahid-al-din-ibn-adnba | ['654'] | [] |
| tr | person/sahnun-ibn-said | ['160'] | [] |
| tr | person/shehu-shagari | ['1951'] | [] |
| tr | person/sufyan-al-thawri | ['716', '778'] | ['2', '4', '64', '8', '9'] |
| tr | person/talha-ibn-ubaydullah | ['365'] | ['365000'] |
| tr | person/tamim-al-dari | [] | ['9', '9'] |
| tr | person/ukaydir-ibn-abd-al-malik | ['169'] | [] |
| tr | person/umm-al-khayr-fatima | ['532'] | [] |
| tr | person/uthman-ibn-affan | ['12', '150', '35', '8'] | ['100000', '12000', '150000', '35000', '8000'] |
| tr | person/walid-regragui | [] | ['11', '2'] |
| tr | person/yahya-ibn-watthab | ['103'] | [] |
| tr | person/yazid-ibn-al-qaqa | ['129'] | [] |
| tr | place/al-zurayba | ['1'] | [] |
| tr | place/arzan-al-rum | ['2'] | ['5600', '605'] |
| tr | place/awdaghast | ['10'] | [] |
| tr | place/bab-al-hadid | ['15'] | [] |
| tr | place/bahr-al-zulumat | ['15'] | [] |
| tr | place/banjar-kimak | ['10'] | [] |
| tr | place/basta | ['5'] | [] |
| tr | place/bilzama | ['10', '15'] | [] |
| tr | place/buhayrat-tinnis | ['10'] | [] |
| tr | place/bunah | ['10'] | [] |
| tr | place/chamchamal | [] | ['1'] |
| tr | place/dar-al-miqyas | ['10'] | [] |
| tr | place/dayarat-wadi-al-natrun | ['5'] | [] |
| tr | place/dimhara | ['15'] | [] |
| tr | place/djerba | ['344440'] | ['34440'] |
| tr | place/dutch-east-indies | [] | ['1934', '5'] |
| tr | place/faran | ['346'] | [] |
| tr | place/ghent | ['10'] | [] |
| tr | place/hormuz-kirman | ['10'] | [] |
| tr | place/jabal-al-lakkam | ['5'] | [] |
| tr | place/khaniqin | ['1'] | [] |
| tr | place/kharkhir | ['20'] | [] |
| tr | place/khaymakhith | ['15'] | [] |
| tr | place/lipari | ['15'] | [] |
| tr | place/mihrajan-khurasan | ['10'] | [] |
| tr | place/mina | [] | ['11', '12', '13'] |
| tr | place/nahr-al-asawira | ['519'] | [] |
| tr | place/nahr-al-mara | ['2'] | [] |
| tr | place/nahr-al-sila | ['2'] | [] |
| tr | place/nahr-al-ubulla | ['15'] | [] |
| tr | place/nahr-bugu | ['40'] | ['8'] |
| tr | place/orleans | ['5'] | [] |
| tr | place/qandabil | [] | ['1', '3'] |
| tr | place/qashmir | ['15'] | [] |
| tr | place/rushiya | ['10'] | [] |
| tr | place/sala | ['10'] | [] |
| tr | place/samannud | ['15', '15'] | [] |
| tr | place/sarajevo | [] | ['15', '16'] |
| tr | place/sarfand | ['5'] | [] |
| tr | place/sirjan | ['10'] | [] |
| tr | place/surqusa | ['15', '20'] | [] |
| tr | place/tabas | ['10'] | [] |
| tr | place/tibat | ['15'] | [] |
| tr | place/tuha | ['5'] | [] |
| tr | place/tumushkat | ['88'] | ['888'] |
| tr | place/turupi | ['5'] | [] |
| tr | place/tuyuyn | ['10'] | [] |
| tr | place/xian | [] | ['8'] |
| tr | place/zawada | ['15'] | [] |
| tr | practice/hajj | ['1908'] | ['13', '7'] |
| tr | screen/al-massir-1997 | [] | ['12', '1990'] |
| tr | work/fatwa-islamenc-102-26371 | [] | ['0', '13'] |
| id | award/swiss-albums-chart | [] | ['81'] |
| id | building/ashkelon-grand-mosque | ['0', '0'] | [] |
| id | building/hatuniye-medresesi-karaman | ['783014'] | ['14', '17', '783'] |
| id | building/jama-masjid-gulbarga | ['769013'] | ['13', '769'] |
| id | building/kiraly-bath-buda | [] | ['19'] |
| id | building/mausoleum-of-anas | ['783005', '783006'] | ['5', '6', '783', '783'] |
| id | building/mausoleum-of-yunus-al-dawadar | ['783007'] | ['7', '783'] |
| id | building/muwaylih-castle | ['1', '36'] | ['1036'] |
| id | building/pir-sucaeddin-ilyas-turbe | ['116', '4'] | ['4116'] |
| id | building/po-i-kalyan | ['0', '0', '0', '0', '18', '27'] | ['18000', '27000', '36000', '81000'] |
| id | building/turabek-khanym-mausoleum | [] | ['14', '14'] |
| id | concept/aniconism-in-islam | [] | ['2', '8'] |
| id | concept/asma-al-malik | ['3'] | [] |
| id | concept/asma-al-mumin | ['6'] | [] |
| id | concept/asma-al-rahim | ['2'] | [] |
| id | concept/asma-al-salam | ['5'] | [] |
| id | concept/ayyam-al-tashriq | [] | ['11', '11', '12', '12', '13', '13'] |
| id | concept/buddhism-islamenc | [] | ['5'] |
| id | concept/buyanis | [] | ['3'] |
| id | concept/diwdar | [] | ['3'] |
| id | concept/diyat-fiqh | ['10', '30', '300', '400', '630'] | ['10000', '300000', '30630', '400000'] |
| id | concept/hedwig-glass | [] | ['11', '12', '5', '6'] |
| id | concept/hinduism-islamenc | [] | ['15', '15'] |
| id | concept/laylat-al-ghatas | [] | ['11', '6'] |
| id | concept/masjid | ['65'] | ['1965'] |
| id | concept/mukataba | [] | ['2', '3'] |
| id | concept/nafr-hajj | [] | ['12', '12', '13', '13'] |
| id | concept/oriental-carpets-renaissance | ['16'] | ['1660'] |
| id | concept/qanabiri | [] | ['1'] |
| id | concept/siyam-muharram-ma-yuharram-sawmuh | [] | ['11', '12', '13'] |
| id | concept/tariqa | [] | ['6'] |
| id | concept/zij-sabi-equation-tables-for-the-planets | [] | ['6'] |
| id | event/battle-of-nughash-on-the-first-of-ramadan-307-ah-leaves-1500-qarmatians-dead | [] | ['1'] |
| id | event/mongol-raids-multan-643 | [] | ['13', '7'] |
| id | group/mutazila | [] | ['11', '3', '5', '9'] |
| id | object/al-qamis-al-tilismi | [] | ['15', '16', '17', '18'] |
| id | object/hirz-irani | [] | ['16', '17'] |
| id | object/hisal-album | ['11', '7'] | ['117', '4', '73', '8'] |
| id | object/ibriq-12-wajh | [] | ['12'] |
| id | object/ibriq-harabish | ['6'] | ['13', '65', '8'] |
| id | object/ibriq-marsus | ['15', '7'] | ['153', '2', '4', '71'] |
| id | object/ibriq-qitt | [] | ['7', '7'] |
| id | object/ibriq-zahri-hayawan | [] | ['10', '10', '9', '9'] |
| id | object/inna-murasas | [] | ['13'] |
| id | object/inna-tayr | [] | ['12', '12'] |
| id | object/iskandar-sharaf | [] | ['16', '16'] |
| id | object/jamal-rai | ['1944'] | [] |
| id | object/jarra-iran-10 | [] | ['10', '10', '10'] |
| id | object/jarra-samarqand | [] | ['10'] |
| id | object/jibril-amr | ['1994'] | [] |
| id | object/jild-quran-usmani | [] | ['15', '15'] |
| id | object/jinas-isfandiyar | ['1330'] | [] |
| id | object/kas-al-wad | [] | ['12'] |
| id | object/kas-azraq | [] | ['8', '8', '9', '9'] |
| id | object/khabiya-saljuqiyya | [] | ['12', '12', '12', '12'] |
| id | object/khanjar-haywani | [] | ['16'] |
| id | object/khanjar-mughali-1600 | [] | ['17'] |
| id | object/kuz-nishabur-saljuq | ['1984'] | ['12', '12', '12'] |
| id | object/kuz-rayy-1100 | ['1969', '1978'] | ['12', '12'] |
| id | object/kuz-tanin | [] | ['16'] |
| id | object/lawh-izniq-zahriyya | ['2000', '2005'] | [] |
| id | object/lawh-khatt | [] | ['16', '17', '17'] |
| id | object/lawh-rawada | [] | ['16', '16'] |
| id | object/lawh-ruus-khayl | [] | ['11', '11'] |
| id | object/lawh-sunduq-aj | [] | ['10', '10', '10', '11', '11', '11'] |
| id | object/loha-fatimi-1 | ['1000', '1100'] | [] |
| id | object/loha-fatimi-2 | ['1000', '1100'] | [] |
| id | object/loha-fatimi-3 | ['1000', '1100'] | [] |
| id | object/loha-fatimi-4 | ['1000', '1100'] | [] |
| id | object/loha-fatimi-5 | ['1000', '1100'] | [] |
| id | object/luhrasp-yajlis | ['1501', '1722', '1966', '1969', '1978'] | [] |
| id | object/maarakat-sarnal | ['1572'] | [] |
| id | object/mallaqa-hilal | ['1', '1'] | ['11', '13', '13', '4', '8'] |
| id | object/manafi-nisr | [] | ['13', '13'] |
| id | object/mandil-usmani | ['1750', '1795'] | ['1820'] |
| id | object/manqal-ispaniya | [] | ['15', '15', '16', '16'] |
| id | object/mashhad-ustad | ['10', '1501', '1570', '1590', '1722'] | [] |
| id | object/mazhariyya-mubakkira | [] | ['6', '7', '8'] |
| id | object/mibkhara-mamlukiyya | ['1250', '1300'] | [] |
| id | object/mibkhara-sayf | ['32', '33'] | ['2', '2', '321', '331'] |
| id | object/mibkhara-sinnawriyya | ['1150', '1200'] | ['10', '11'] |
| id | object/mihrab-kashan-1307 | ['1307', '707', '707'] | [] |
| id | object/minbar-mamluki | [] | ['15'] |
| id | object/mira-4-awraq | [] | ['12', '12', '13', '13'] |
| id | object/mira-sfinks | [] | ['13', '13'] |
| id | object/mirqad-shami | [] | ['13', '13', '14', '14'] |
| id | object/mushaf-samarkand | ['378'] | ['19', '2', '8', '9'] |
| id | object/mushaf-timuri | [] | ['14', '15'] |
| id | object/nusba-izniqiyya | ['1560', '1600'] | ['1660', '1850'] |
| id | object/physician-elixir | ['1913'] | [] |
| id | object/qaeda-huqqa | [] | ['17'] |
| id | object/qaeda-huqqa-dakni | [] | ['17', '17', '17'] |
| id | object/qaeda-raas-asad | ['1150', '1220', '1884', '1975'] | ['13'] |
| id | object/qaeda-raas-tinnin | ['1977'] | ['13', '13'] |
| id | object/qalamdan-safawi-1667 | ['1855', '1931'] | [] |
| id | object/qalamdan-shah | [] | ['19'] |
| id | object/qalyan | ['1650', '1700', '1873'] | [] |
| id | object/qamisha-bursa-1550 | ['1550', '1600'] | [] |
| id | object/qamisha-mushakkal | [] | ['16', '16'] |
| id | object/qamisha-usmani-1550 | ['1550', '1599'] | [] |
| id | object/qarura-bulur | [] | ['10'] |
| id | object/qarura-iran-800 | [] | ['10', '10', '10', '10', '9', '9'] |
| id | object/qarura-mina | [] | ['13', '13'] |
| id | object/qarura-mubakkira | ['4'] | ['7', '7', '7', '9', '9', '9'] |
| id | object/qasa-800 | [] | ['10', '10', '10', '9', '9', '9'] |
| id | object/qasa-amul | [] | ['11', '11', '11', '12', '12', '12'] |
| id | object/qasa-faqir | ['1500'] | [] |
| id | object/qasa-ghazal | [] | ['11', '11', '11'] |
| id | object/qasa-ghifin | [] | ['12', '12'] |
| id | object/qasa-handasi | ['33', '7'] | [] |
| id | object/qasa-kashan-1250 | [] | ['13', '13', '13', '13'] |
| id | object/qasa-luster-faras | [] | ['12'] |
| id | object/qasa-nishabur-900 | [] | ['10', '10', '10'] |
| id | object/qasa-nisr | ['1000'] | [] |
| id | object/qasa-qaid-1100 | [] | ['12', '12', '12', '13', '13', '13'] |
| id | object/qasa-saljuqiyya | ['26', '6'] | ['12', '12', '13', '13'] |
| id | object/qasa-siyada | [] | ['10', '10', '9', '9'] |
| id | object/qasa-tayrayn-samanid | [] | ['10', '10', '100'] |
| id | object/qasa-waal | [] | ['11', '11'] |
| id | object/qita-harir-14 | [] | ['14'] |
| id | object/qita-jidar-samarra-1 | [] | ['3', '9', '9'] |
| id | object/qita-jidar-samarra-2 | [] | ['9', '9'] |
| id | object/qita-kashan-1200 | [] | ['13', '13', '13', '14'] |
| id | object/qurs-maadani | ['1916'] | [] |
| id | object/rasm-shabb | ['1501', '1722'] | [] |
| id | object/rumh-hanjar | [] | ['19'] |
| id | object/ruquq-sanaa | [] | ['7', '7', '8', '8'] |
| id | object/safha-quran-1100 | [] | ['12', '12'] |
| id | object/sahn-ghaznawi | ['1100'] | ['11', '11', '11', '11', '11', '12'] |
| id | object/sahn-izniq-1550 | ['1', '39'] | ['16'] |
| id | object/sahn-kharshuf | ['1299', '1922'] | [] |
| id | object/sahn-lajvard-kashan | [] | ['13', '13', '13'] |
| id | object/sahn-tinaynayn | ['1965'] | [] |
| id | object/sajjada-bellini | [] | ['16', '16', '16', '16', '17', '17'] |
| id | object/sajjada-hayawan | [] | ['16'] |
| id | object/sajjada-hayawan-muqabil | [] | ['13'] |
| id | object/sajjada-mamlukiyya | ['1922'] | ['16', '16'] |
| id | object/sajjada-nakhl | [] | ['16', '17'] |
| id | object/sajjada-salur | [] | ['18', '18', '19', '19'] |
| id | object/sajjada-thalath | ['68'] | [] |
| id | object/sajjada-ushak | ['1922'] | ['17'] |
| id | object/sajjadat-imbatur | ['1943'] | [] |
| id | object/sajjadat-kashan | ['16'] | [] |
| id | object/sajjadat-lotto | ['1908'] | ['16', '16'] |
| id | object/sanduq-siqilli | [] | ['13'] |
| id | object/sayf-awrangzib | [] | ['17', '17'] |
| id | object/shah-jahan-shirfa | ['1627', '1628', '1955'] | ['17'] |
| id | object/sibha-aqiq | ['1948'] | ['10', '12', '12', '12', '9', '9'] |
| id | object/siniya-mamlukiyya | [] | ['13', '1340', '14'] |
| id | object/sunduq-zuhur | [] | ['16'] |
| id | object/suwar-kawakib-met | [] | ['15'] |
| id | object/swan-neck-bottle-met | [] | ['18', '19', '19'] |
| id | object/tahmuras-div | ['23'] | ['16'] |
| id | object/tamthal-taj | [] | ['11', '12', '12', '12', '13', '13'] |
| id | object/tankard-va-1177248 | [] | ['17', '19', '19', '19'] |
| id | object/tayr-mantiq | ['11', '1963'] | [] |
| id | object/ulbat-morgan | ['1917'] | ['11', '11', '12', '12'] |
| id | object/usturlab-farsi-1667 | ['1667', '1667'] | [] |
| id | object/usturlab-farsi-17 | [] | ['17', '17', '17'] |
| id | object/usturlab-farsi-1715 | [] | ['10', '16'] |
| id | object/waraqa-quran-13 | [] | ['13', '14', '14'] |
| id | object/waraqa-quran-9 | [] | ['10', '10', '9'] |
| id | object/waraqa-quran-9th-cle | [] | ['9'] |
| id | object/waraqa-quran-9th-misr | [] | ['9'] |
| id | object/waraqa-quran-andalus | [] | ['13', '13', '14'] |
| id | object/waraqa-quran-harat | ['1501', '1722'] | ['15', '16', '16'] |
| id | object/waraqa-quran-mamluk | [] | ['14', '14', '14'] |
| id | object/waraqa-quran-qahira-1300 | [] | ['14', '14', '14', '7'] |
| id | object/waraqa-quran-saljuq | [] | ['12', '12', '12'] |
| id | object/waraqat-mushaf-10 | [] | ['10', '9'] |
| id | object/warda-shah-jahan | ['1955'] | [] |
| id | object/watad-ribat | [] | ['13', '13', '13', '13'] |
| id | object/yunus-hut | ['1933'] | [] |
| id | person/abd-al-aziz-al-alawi | [] | ['4'] |
| id | person/abd-al-ghani-al-maqdisi | ['1204'] | ['500', '541', '595', '604'] |
| id | person/abd-al-latif-al-baghdadi | ['585'] | ['5', '557', '5888'] |
| id | person/abdullah-ibn-abbas | ['68'] | ['688'] |
| id | person/abu-al-rabi-sulayman-marinid | ['23'] | [] |
| id | person/abu-ali-al-shalubin | ['645'] | ['562'] |
| id | person/abu-sulayman-al-sijistani | ['300', '300', '328', '364', '375', '375'] | ['11', '132', '266397', '746', '806'] |
| id | person/abu-zura-al-razi-al-saghir | ['375', '375', '84', '985'] | ['88'] |
| id | person/ali-al-fusayhi | [] | ['13'] |
| id | person/ali-ibn-al-furat | ['18'] | [] |
| id | person/ali-ibn-isa-ibn-mahan | ['40'] | ['40000'] |
| id | person/asad-al-din-shirkuh-homs | [] | ['9'] |
| id | person/daysim-ibn-ibrahim-al-kurdi | [] | ['4'] |
| id | person/ibn-al-akhram-muhammad-ibn-yaqub | [] | ['4'] |
| id | person/ibn-al-athir-al-jazri | ['565'] | [] |
| id | person/ibn-al-mandai | [] | ['8'] |
| id | person/ibn-awn-hanafi | ['916'] | [] |
| id | person/ibn-fahd-jar-allah-muhibb-al-din-muhammad | ['954'] | [] |
| id | person/ibn-hamdun-bahaa-al-din | ['462'] | [] |
| id | person/ismail-ibn-ayyash | [] | ['2'] |
| id | person/khaled-montaser | ['2011'] | ['1', '10', '10', '7'] |
| id | person/maymuna-bint-al-harith | [] | ['7'] |
| id | person/naftawayh | ['307'] | ['300', '7'] |
| id | person/tamim-al-dari | [] | ['9', '9'] |
| id | person/umm-al-khayr-fatima | ['532'] | [] |
| id | person/yazid-ibn-al-qaqa | ['129'] | [] |
| id | place/al-zurayba | ['1'] | [] |
| id | place/arzan-al-rum | ['2'] | ['5600', '605'] |
| id | place/awdaghast | ['10'] | [] |
| id | place/bab-al-hadid | ['15'] | [] |
| id | place/bahr-al-zulumat | ['15'] | [] |
| id | place/basta | ['5'] | [] |
| id | place/bilzama | ['10', '15'] | [] |
| id | place/buhayrat-tinnis | ['10'] | [] |
| id | place/bunah | ['10'] | [] |
| id | place/chamchamal | [] | ['1'] |
| id | place/dar-al-miqyas | ['10'] | [] |
| id | place/dayarat-wadi-al-natrun | ['5'] | [] |
| id | place/dimhara | ['15'] | [] |
| id | place/djerba | ['344440'] | ['34440'] |
| id | place/ghent | ['10'] | [] |
| id | place/hormuz-kirman | ['10'] | [] |
| id | place/jabal-al-lakkam | ['5'] | [] |
| id | place/khaniqin | ['1'] | [] |
| id | place/kharkhir | ['20'] | [] |
| id | place/khaymakhith | ['15'] | [] |
| id | place/lipari | ['15'] | [] |
| id | place/mihrajan-khurasan | ['10'] | [] |
| id | place/mina | [] | ['11', '12', '13'] |
| id | place/nahr-al-ubulla | ['15'] | [] |
| id | place/nahr-bugu | ['40'] | ['8'] |
| id | place/orleans | ['5'] | [] |
| id | place/qandabil | [] | ['1', '3'] |
| id | place/qashmir | ['15'] | [] |
| id | place/rushiya | ['10'] | [] |
| id | place/sala | ['10'] | [] |
| id | place/samannud | ['15', '15'] | [] |
| id | place/sarajevo | [] | ['15', '16'] |
| id | place/sarfand | ['5'] | [] |
| id | place/sirjan | ['10'] | [] |
| id | place/surqusa | ['15'] | [] |
| id | place/tabas | ['10'] | [] |
| id | place/tibat | ['15'] | [] |
| id | place/tomislavgrad | ['4585353'] | ['455353'] |
| id | place/tuha | ['5'] | [] |
| id | place/tumushkat | ['88'] | ['888'] |
| id | place/turupi | ['5'] | [] |
| id | place/tuyuyn | ['10'] | [] |
| id | place/xian | [] | ['8'] |
| id | place/zawada | ['15'] | [] |
| id | practice/hajj | ['1908'] | ['13', '7'] |
| id | screen/al-massir-1997 | [] | ['12', '1990'] |
| en | building/cinili-kosk | [] | ['12', '14', '19'] |
| en | building/hagia-sophia | ['360'] | ['10', '360000', '6'] |
| en | building/kiraly-bath-buda | [] | ['19'] |
| en | building/muradiye-mosque-edirne | [] | ['15', '19'] |
| en | building/shajarat-al-durr-tomb | [] | ['19'] |
| en | concept/ahdath | [] | ['10', '12', '4', '6', '6'] |
| en | concept/ahmadnagar-painting | ['1600'] | ['14', '15', '1990'] |
| en | concept/arpalik | [] | ['10', '12', '16', '18'] |
| en | concept/asma-al-malik | ['3'] | [] |
| en | concept/asma-al-rahim | ['2'] | [] |
| en | concept/ayyam-al-tashriq | [] | ['11', '11', '12', '12', '13', '13'] |
| en | concept/ayyar | [] | ['12', '3', '6', '9'] |
| en | concept/bad-i-hawa | [] | ['15', '9'] |
| en | concept/buddhism-islamenc | [] | ['5'] |
| en | concept/buyanis | [] | ['3'] |
| en | concept/diwdar | [] | ['3'] |
| en | concept/gold-leaf-glass-tesserae | [] | ['6', '8'] |
| en | concept/harakat-al-tarjama | [] | ['2', '3', '8', '9'] |
| en | concept/hinduism-islamenc | [] | ['15', '15'] |
| en | concept/inlaid-metalwork | [] | ['14'] |
| en | concept/lajvardina-ware | [] | ['13', '13'] |
| en | concept/laylat-al-ghatas | [] | ['11', '6'] |
| en | concept/masjid | ['65'] | ['1965'] |
| en | concept/nafr-hajj | [] | ['12', '12', '13', '13'] |
| en | concept/pre-islamic-arabian-coinage | [] | ['1', '2', '4'] |
| en | concept/qanabiri | [] | ['1'] |
| en | concept/siyam-muharram-ma-yuharram-sawmuh | [] | ['11', '12', '13'] |
| en | concept/tariqa | [] | ['6'] |
| en | concept/zij-sabi-equation-tables-for-the-planets | [] | ['6'] |
| en | event/hujr-ibn-al-harith-killing | [] | ['6'] |
| en | event/mongol-raids-multan-643 | [] | ['13', '7'] |
| en | group/akhi-associations | [] | ['13', '14'] |
| en | group/antemoro | [] | ['10', '13', '16', '7'] |
| en | group/babai | [] | ['13', '7'] |
| en | group/banu-asad-tribe | [] | ['14', '15', '16', '19', '1940'] |
| en | group/mutazila | [] | ['11', '3', '5', '9'] |
| en | group/qadariyya | ['64'] | [] |
| en | object/mandil-usmani | ['1750', '1795'] | ['1820'] |
| en | object/mibkhara-mamlukiyya | ['1250', '1300'] | [] |
| en | object/mibkhara-sinnawriyya | ['1150', '1200'] | ['10', '11'] |
| en | object/physician-elixir | ['1913'] | [] |
| en | object/qasa-ghifin | [] | ['12', '12'] |
| en | object/qasa-kashan-1250 | [] | ['13', '13', '13', '13'] |
| en | object/qasa-luster-faras | [] | ['12'] |
| en | object/qasa-qaid-1100 | [] | ['12', '12', '12', '13', '13', '13'] |
| en | object/qasa-saljuqiyya | ['26', '6'] | ['12', '12', '13', '13'] |
| en | object/sajjada-bellini | [] | ['16', '16', '16', '16', '17', '17'] |
| en | object/sajjada-hayawan | [] | ['16'] |
| en | object/shah-jahan-shirfa | ['1627', '1628', '1955'] | ['17'] |
| en | object/warda-shah-jahan | ['1955'] | [] |
| en | person/abd-al-ghani-al-maqdisi | ['1204'] | ['500', '541', '595', '604'] |
| en | person/abdul-habib-attari | [] | ['24', '7'] |
| en | person/abdullah-ibn-abbas | ['68'] | ['688'] |
| en | person/abu-dulaf-misar-ibn-muhalhil | [] | ['4'] |
| en | person/abu-ghanim-bishr-al-khurasani | [] | ['14', '2', '3', '8', '8', '9'] |
| en | person/abu-ishaq-al-adidabi | [] | ['11', '11', '5', '5'] |
| en | person/abu-yaqub-ishaq-al-sijzi | [] | ['4', '4'] |
| en | person/abu-yaqub-yusuf-an-nasr | ['1299'] | ['7'] |
| en | person/abu-zakariya-al-wardilani | [] | ['13', '7'] |
| en | person/abubakar-gumi | [] | ['11', '1970', '1980', '5', '7'] |
| en | person/ahmad-baba-al-timbukti | [] | ['15', '16'] |
| en | person/ahmad-ibn-muhammad-khwarazmshah | [] | ['6', '7'] |
| en | person/ahmadi-taj-al-din-ibrahim-ibn-khidr | [] | ['14', '14', '8'] |
| en | person/al-akhdari-abd-al-rahman | [] | ['10', '16'] |
| en | person/al-asmai | ['123', '828'] | [] |
| en | person/al-zain-muhammad-ahmad | [] | ['10', '25', '30'] |
| en | person/alauddin-riayat-syah-al-qahhar | ['15', '28'] | ['15000'] |
| en | person/ali-ibn-al-furat | ['18'] | [] |
| en | person/baba-farid | [] | ['12', '13'] |
| en | person/babak-al-khurrami | [] | ['11', '223', '3', '5', '9'] |
| en | person/daysim-ibn-ibrahim-al-kurdi | [] | ['4'] |
| en | person/enis-rama | ['237', '237', '25', '51', '8'] | ['237000', '237000', '25000', '8510'] |
| en | person/faisal-islam | [] | ['4', '4'] |
| en | person/farida-zomorod | [] | ['3'] |
| en | person/halil-konakci | ['140', '206', '206'] | ['140000', '206000', '206000'] |
| en | person/hassan-i-of-morocco | ['25'] | ['25000'] |
| en | person/hassan-mohi-ud-din-qadri | ['104', '104'] | ['104000', '104000'] |
| en | person/hawa-abdi | ['90'] | ['1980', '1990', '90000'] |
| en | person/hulagu | ['651'] | [] |
| en | person/ibn-hamdun-bahaa-al-din | ['462'] | [] |
| en | person/ibn-hawqal | [] | ['10', '4'] |
| en | person/il-arslan-khwarazmshah | ['8'] | [] |
| en | person/inzamam-ul-haq | ['83'] | ['100', '100'] |
| en | person/ismail-ibn-ayyash | [] | ['2'] |
| en | person/jaber-ii-al-sabah | [] | ['3', '30'] |
| en | person/junaid-jamshed | ['500'] | ['1980', '1990'] |
| en | person/khabib-nurmagomedov | ['19'] | [] |
| en | person/khaled-montaser | ['2011'] | ['1', '10', '10', '7'] |
| en | person/khan-abdul-jabbar-khan | [] | ['30', '8'] |
| en | person/maymuna-bint-al-harith | [] | ['7'] |
| en | person/meer-mosharraf-hossain | ['1912'] | [] |
| en | person/mehdi-hasan | [] | ['4'] |
| en | person/mirsaid-sultan-galiev | ['20', '25'] | ['20000', '25000'] |
| en | person/mohammad-mosaddegh | ['14'] | ['4'] |
| en | person/muhammad-shafee-okarvi | ['1985'] | [] |
| en | person/muhammad-siddiq-al-minshawi | ['1', '2026'] | ['1930', '1960'] |
| en | person/mustafa-al-zarqa | ['1947'] | ['1960'] |
| en | person/nasser-hussain | ['30'] | ['1990', '30000'] |
| en | person/nazir-ahmad-dehlvi | ['1830', '6'] | [] |
| en | person/nourhan-el-sheikh | ['176'] | ['176000', '30', '6', '8'] |
| en | person/osman-hamdi-bey | ['1881'] | [] |
| en | person/rashid-khan | ['17'] | ['1920', '1920', '1920', '1920', '20', '20'] |
| en | person/rizwana-hasan | ['500'] | [] |
| en | person/ruth-pfau | ['19'] | [] |
| en | person/sal-khan | ['16'] | ['100', '16000'] |
| en | person/saleh-al-osaimi | ['1413'] | [] |
| en | person/sami-said | ['2013'] | [] |
| en | person/samira-ahmed | [] | ['4', '4', '4'] |
| en | person/samori-ture | ['1873'] | ['1860', '1960'] |
| en | person/shefqet-krasniqi | ['113', '3', '409', '409', '71'] | ['113000', '409000', '409000', '71300'] |
| en | person/sultan-majid-afandiyev | [] | ['13', '22'] |
| en | person/tamim-al-dari | [] | ['9', '9'] |
| en | person/tariq-jameel | ['500'] | ['12', '16'] |
| en | person/thami-el-glaoui | [] | ['19'] |
| en | person/walid-al-muallem | ['2'] | [] |
| en | person/waqar-younis | ['2003'] | ['2000'] |
| en | person/yazid-ibn-al-mundhir | ['20200217'] | ['20200', '217'] |
| en | person/yousaf-raza-gillani | [] | ['18'] |
| en | person/yusuf-mansur | ['75', '8'] | ['1990', '75800'] |
| en | place/abadah | [] | ['14'] |
| en | place/abarkuh | [] | ['10', '14', '4'] |
| en | place/adiyaman | [] | ['12', '6'] |
| en | place/afyon | [] | ['13'] |
| en | place/ahaggar | ['200'] | ['200000'] |
| en | place/al-abbasiyya-kairouan | [] | ['11', '5'] |
| en | place/al-arid | [] | ['12', '18'] |
| en | place/alaba-wa-l-kila | [] | ['2', '3', '8', '9'] |
| en | place/almaligh | [] | ['13', '7'] |
| en | place/amasya | [] | ['11', '11', '5'] |
| en | place/andijan | ['42'] | ['10', '4', '5', '6', '7', '8'] |
| en | place/arakan | [] | ['10', '12', '13', '14', '18', '18'] |
| en | place/ardjish | [] | ['11', '13', '13', '14', '19', '5'] |
| en | place/arshgul | [] | ['10', '11', '12', '13', '16', '4'] |
| en | place/assam | [] | ['8'] |
| en | place/atek | [] | ['10', '11', '16', '17'] |
| en | place/atrek | [] | ['10', '4'] |
| en | place/azamgarh | [] | ['12', '18'] |
| en | place/bab-al-mandab | [] | ['6'] |
| en | place/babadagi | [] | ['16', '17', '7'] |
| en | place/djerba | ['344440'] | ['34440'] |
| en | place/jabal-awras | [] | ['10', '16', '8'] |
| en | place/mina | [] | ['11', '12', '13'] |
| en | place/sarajevo | [] | ['15', '16'] |
| en | place/timbuktu | ['400'] | ['11', '400000', '5'] |
| en | place/xian | [] | ['8'] |
| en | polity/artukids | [] | ['12', '13', '14', '14', '6', '7'] |
| en | polity/baban-dynasty | [] | ['11', '12', '17', '18'] |
| en | polity/mali-empire | [] | ['11'] |
| en | polity/mamluk-sultanate | [] | ['10', '7'] |
| en | polity/mamunid-dynasty-khwarazm | [] | ['10', '11'] |
| en | polity/marinid-dynasty | ['10', '3', '3', '5', '6', '8'] | ['10000', '3000', '3000', '5000', '6000', '8000'] |
| en | polity/zayyanid-tlemcen | [] | ['10', '13', '16', '7'] |
| en | practice/hajj | ['1908'] | ['13', '7'] |
| en | practice/manuscript-paper-and-gold-sprinkling | [] | ['14'] |
| en | practice/miswak | ['12423'] | ['124', '23'] |
| en | screen/al-massir-1997 | [] | ['12', '1990'] |
| en | source/fihrist-ibn-al-nadim | [] | ['4'] |
| en | source/itqan-suyuti | ['4'] | [] |
| en | source/muntazam-ibn-al-jawzi | [] | ['258', '349'] |
| en | source/sira-nabawiyya-sallabi | [] | ['7'] |
| en | work/al-tartib-al-idariyya | [] | ['7'] |
| en | work/alpamish | [] | ['10', '11', '16', '17'] |
| en | work/britton-early-islamic-textiles-mfa-boston | [] | ['10', '10', '11', '13', '8', '8'] |
| en | work/fadil-ibn-natiq | [] | ['13'] |
| en | work/fatwa-dar-alifta-consolation-gift-for-a-wife-divorced-for-harm | ['63'] | ['1963'] |
| en | work/fatwa-dar-alifta-intellectual-property-of-research-after-death | ['140'] | [] |
| en | work/xorazmshohlar-davri-tangalari | [] | ['13', '8'] |
| fr | building/al-aqsa-mosque | ['10', '11', '16', '5', '8'] | [] |
| fr | building/hammam-darwaza-mosque-jaunpur | ['6'] | ['68'] |
| fr | building/haseki-hurrem-mosque | ['9', '9'] | ['1539', '49'] |
| fr | building/qalat-dimashq | ['13', '7'] | [] |
| fr | building/sehzade-mahmud-turbesi-bursa | ['913'] | ['13', '9'] |
| fr | concept/ashariyya | ['11'] | [] |
| fr | concept/asma-al-salam | ['5'] | [] |
| fr | concept/jainism-islamenc | ['6'] | [] |
| fr | concept/mamluk-carpets | ['15', '16', '16'] | [] |
| fr | concept/mukataba | ['2', '3'] | [] |
| fr | concept/oriental-carpets-renaissance | ['13', '13', '14', '14', '14', '15'] | [] |
| fr | concept/sebka | ['13', '14', '14', '15', '16'] | [] |
| fr | concept/sikhism-islamenc | ['15', '16'] | [] |
| fr | concept/transylvanian-rugs | ['15', '16', '16', '17', '17'] | [] |
| fr | event/conquest-of-al-bahnasa | ['12', '13'] | ['10'] |
| fr | event/death-al-ashari-324 | ['6'] | ['936'] |
| fr | event/ibn-al-abbar-embassy-tunis-635 | [] | ['4'] |
| fr | event/jahiz-imamate-works-200 | ['6'] | ['816'] |
| fr | event/safadi-brother-death-742 | [] | ['4'] |
| fr | event/siege-of-damietta-1169 | ['565'] | [] |
| fr | group/al-alami-family | ['14'] | [] |
| fr | group/al-alusi-family | ['11', '12', '13', '17', '19', '2'] | ['52'] |
| fr | journey/journey-to-taif | ['10'] | [] |
| fr | object/hirz-irani | ['16', '17'] | [] |
| fr | object/hisal-album | ['6'] | ['1606'] |
| fr | object/hushang-majma-2 | ['50'] | ['1450'] |
| fr | object/ibriq-kashan | ['9'] | [] |
| fr | object/ibriq-khurasan-1200 | ['12'] | [] |
| fr | object/ibriq-khurasan-1220 | ['13', '14'] | [] |
| fr | object/ibriq-qitt | ['7'] | [] |
| fr | object/ibriq-zahri-hayawan | ['10', '9'] | [] |
| fr | object/ibzim-qubrusi | ['18'] | [] |
| fr | object/inna-tayr | ['12'] | [] |
| fr | object/iskandar-sharaf | ['16'] | [] |
| fr | object/jali | ['16', '16'] | [] |
| fr | object/jarra-iran-10 | ['10', '10', '10', '10'] | [] |
| fr | object/jarra-samarqand | ['10'] | [] |
| fr | object/jild-quran-usmani | ['15'] | [] |
| fr | object/jug-va-84385 | ['15', '15', '16', '16', '17'] | [] |
| fr | object/juz-30-iran | ['19'] | [] |
| fr | object/kabaa-sayd | ['17', '17'] | [] |
| fr | object/kas-azraq | ['8', '8', '9', '9'] | [] |
| fr | object/kas-mughali-1650 | ['58'] | ['1658'] |
| fr | object/khabiya-saljuqiyya | ['12', '12', '12', '12', '9'] | [] |
| fr | object/khamsa-nizami-tabriz | ['15'] | [] |
| fr | object/khanjar-haywani | ['16', '16'] | [] |
| fr | object/khanjar-irani | ['19', '19'] | [] |
| fr | object/khanjar-mughali-1600 | ['17', '17', '17', '17', '17'] | [] |
| fr | object/krishna-jabal | ['95'] | ['1595'] |
| fr | object/kuuz-mina | ['14'] | [] |
| fr | object/kuz-basra-azraq | ['9', '9'] | [] |
| fr | object/kuz-izniq-1600 | ['16', '19', '20'] | [] |
| fr | object/kuz-nishabur-saljuq | ['12', '12'] | [] |
| fr | object/kuz-tanin | ['16', '16'] | [] |
| fr | object/lawh-balatat-1262 | ['9'] | [] |
| fr | object/lawh-khatt | ['16', '17', '17', '17'] | [] |
| fr | object/lawh-kitaba-1693 | ['93'] | ['1693'] |
| fr | object/lawh-musajj | ['8', '8'] | [] |
| fr | object/lawh-rawada | ['16', '16'] | [] |
| fr | object/lawh-ruus-khayl | ['11', '11'] | [] |
| fr | object/lawh-sunduq-aj | ['10', '10', '10', '11', '11', '11'] | [] |
| fr | object/loha-ispania-1400 | ['15', '15'] | [] |
| fr | object/loha-khashab-1296 | ['5', '9'] | ['1885'] |
| fr | object/mallaqa-hilal | ['11', '11'] | [] |
| fr | object/manafi-nisr | ['13', '13'] | [] |
| fr | object/mandil-usmani | ['18', '19'] | [] |
| fr | object/manqal-ispaniya | ['15', '15', '16', '16'] | [] |
| fr | object/mazhariyya-saghira | ['2'] | [] |
| fr | object/mihrab-qahira-1700 | ['18'] | [] |
| fr | object/mijmar-rasulid | ['13'] | [] |
| fr | object/mosque-lamp-va-802 | ['14'] | [] |
| fr | object/mushaf-bnf-328c | ['1'] | [] |
| fr | object/mushaf-isfahan | ['11'] | [] |
| fr | object/mushaf-mashhad | ['1', '5'] | [] |
| fr | object/mushaf-paris-pitriburgh | ['1', '18', '7'] | [] |
| fr | object/mushaf-samarkand | ['19', '2', '8', '9'] | [] |
| fr | object/mushaf-timuri | ['14', '15'] | [] |
| fr | object/mushaf-topkapi | ['1', '2'] | [] |
| fr | object/nat-al-hayawan | ['13'] | [] |
| fr | object/qaeda-huqqa | ['17'] | [] |
| fr | object/qaeda-huqqa-dakni | ['17', '17'] | [] |
| fr | object/qaftan-usmani-16 | ['16'] | [] |
| fr | object/qaftan-usmani-2 | ['16', '16'] | [] |
| fr | object/qalamdan-shah | ['19'] | [] |
| fr | object/qamisha-harir-bursa | ['17', '17'] | ['1'] |
| fr | object/qamisha-mushakkal | ['16'] | [] |
| fr | object/qamishat-azhar | ['17'] | [] |
| fr | object/qarura-bulur | ['10', '11'] | [] |
| fr | object/qarura-iran-800 | ['10', '9'] | [] |
| fr | object/qarura-mina | ['13', '13'] | [] |
| fr | object/qasa-amul | ['11', '11', '12', '12'] | [] |
| fr | object/qasa-ghazal | ['11'] | [] |
| fr | object/qasa-ghifin | ['12', '12'] | [] |
| fr | object/qasa-handasi | ['15'] | [] |
| fr | object/qasa-izniq-1545 | ['15'] | [] |
| fr | object/qasa-kitaba | ['10', '10'] | [] |
| fr | object/qasa-luster-faras | ['12', '12'] | [] |
| fr | object/qasa-nishabur-900 | ['10', '10'] | [] |
| fr | object/qasa-nishabur-shakhs | ['10'] | [] |
| fr | object/qasa-qaid-1100 | ['12', '13'] | [] |
| fr | object/qasa-rashaqa | ['10', '10'] | [] |
| fr | object/qasa-sahn-hindi | ['18', '18'] | [] |
| fr | object/qasa-sini | ['9', '9'] | [] |
| fr | object/qasa-siyada | ['10', '10', '9', '9'] | [] |
| fr | object/qasa-tayrayn-samanid | ['10', '10', '10'] | [] |
| fr | object/qasa-waal | ['1171', '909'] | [] |
| fr | object/qindil-va-1340 | ['14', '40'] | ['1340'] |
| fr | object/qindil-va-1342 | ['5', '5'] | ['1345', '1345'] |
| fr | object/qita-harir-14 | ['14', '14', '14'] | [] |
| fr | object/qita-jidar-samarra-1 | ['9', '9'] | [] |
| fr | object/qita-jidar-samarra-2 | ['9', '9'] | [] |
| fr | object/qita-kamkha | ['16', '16', '16'] | [] |
| fr | object/qita-kashan-1200 | ['13', '13'] | [] |
| fr | object/qita-qaftan | ['16', '16', '16'] | [] |
| fr | object/rumh-hanjar | ['19', '19', '19'] | [] |
| fr | object/ruquq-sanaa | ['7', '7', '8', '8'] | [] |
| fr | object/safha-quran-1100 | ['12'] | [] |
| fr | object/sahn-basra-830 | ['9'] | [] |
| fr | object/sahn-ghaznawi | ['11', '12', '12', '12'] | [] |
| fr | object/sahn-lajvard-kashan | ['13', '13', '13', '9'] | [] |
| fr | object/sajjada-anhalt | ['16', '16', '16'] | [] |
| fr | object/sajjada-bellini | ['16', '16', '16', '16', '17', '17'] | [] |
| fr | object/sajjada-hayawan | ['16', '16', '16'] | [] |
| fr | object/sajjada-hayawan-muqabil | ['13', '14', '14', '14'] | [] |
| fr | object/sajjada-mamlukiyya | ['16', '16', '16', '16'] | [] |
| fr | object/sajjada-nakhl | ['16', '16', '16', '17', '17', '17'] | [] |
| fr | object/sajjada-salur | ['18', '18', '18', '19', '19', '19'] | [] |
| fr | object/sajjada-ushak | ['17', '17', '17'] | [] |
| fr | object/sajjadat-imbatur | ['16', '16', '16'] | [] |
| fr | object/sajjadat-kashan | ['16', '16', '16'] | [] |
| fr | object/sajjadat-lotto | ['16', '16'] | [] |
| fr | object/sanduq-siqilli | ['13', '13'] | [] |
| fr | object/sanja-fatimi-996 | ['1021', '996'] | [] |
| fr | object/saqf-16 | ['16', '16', '16'] | [] |
| fr | object/saqf-mamluki | ['15', '15', '15', '15'] | [] |
| fr | object/sayf-awrangzib | ['17', '17', '17'] | [] |
| fr | object/sayf-dakni | ['17', '17', '17', '17'] | [] |
| fr | object/shah-jahan-shirfa | ['17'] | [] |
| fr | object/shamaadan-khurasan | ['12'] | [] |
| fr | object/sharit-balat-1215 | ['13'] | [] |
| fr | object/sibha-aqiq | ['10', '12', '12', '12', '9', '9'] | [] |
| fr | object/siniya-mamlukiyya | ['13', '14'] | [] |
| fr | object/siniya-mosul-1233 | ['13'] | [] |
| fr | object/sprinkler-va-182895 | ['17', '18'] | [] |
| fr | object/sprinkler-va-182896 | ['17'] | [] |
| fr | object/sunduq-kitaba | ['13', '3', '3'] | ['1303', '1303'] |
| fr | object/sunduq-zuhur | ['16', '17', '17', '17'] | [] |
| fr | object/suwar-29-33 | ['15'] | [] |
| fr | object/suwar-kawakib-met | ['15', '15', '15'] | [] |
| fr | object/swan-neck-bottle-met | ['18', '19', '19', '19', '19'] | [] |
| fr | object/taaliq-usmani | ['16', '17'] | [] |
| fr | object/tamthal-taj | ['12', '12', '12', '12', '13', '13'] | [] |
| fr | object/tankard-va-1177248 | ['17', '19', '19', '19'] | [] |
| fr | object/tile-va-199695 | ['2'] | ['1382'] |
| fr | object/ulba-suriyya | ['11', '11', '11', '12', '12', '12'] | [] |
| fr | object/ulbat-morgan | ['11', '11', '11', '12', '12', '12'] | [] |
| fr | object/usturlab-farsi-1600 | ['17'] | [] |
| fr | object/usturlab-farsi-17 | ['17', '17', '17', '17'] | [] |
| fr | object/usturlab-farsi-1715 | ['10', '16', '16', '17', '18'] | [] |
| fr | object/waraqa-diosqurid-1224 | ['1', '13'] | [] |
| fr | object/waraqa-quran-13 | ['13', '13', '13', '14', '14', '14'] | [] |
| fr | object/waraqa-quran-9 | ['10', '10', '10', '9', '9', '9'] | [] |
| fr | object/waraqa-quran-9th-cle | ['9', '9'] | [] |
| fr | object/waraqa-quran-harat | ['16'] | [] |
| fr | object/waraqa-quran-mamluk | ['14'] | [] |
| fr | object/waraqa-quran-qahira-1300 | ['14'] | [] |
| fr | object/waraqa-quran-saljuq | ['12'] | [] |
| fr | object/waraqat-mushaf-10 | ['10', '10', '10', '10'] | [] |
| fr | object/waraqat-mushaf-9 | ['9', '9', '9'] | [] |
| fr | object/watad-ribat | ['1200', '13'] | ['12'] |
| fr | object/zarf-finjan | ['17'] | [] |
| fr | person/abd-al-halim-mahmud | ['14'] | [] |
| fr | person/abd-al-wahid-al-marrakushi | ['9'] | ['1209'] |
| fr | person/abderrahmane-youssoufi | ['1949'] | [] |
| fr | person/abdullah-ibn-muflih | [] | ['2'] |
| fr | person/abdullah-khan-ii | ['33'] | ['1533'] |
| fr | person/abdurreshid-ibrahim | ['1925'] | [] |
| fr | person/akhi-zade-yusuf-efendi | ['10'] | [] |
| fr | person/akram-afif | ['16'] | [] |
| fr | person/al-abbas-ibn-al-walid | ['132'] | [] |
| fr | person/al-asadi-ahmad-al-sammaki | ['11'] | [] |
| fr | person/al-barinbari | ['832'] | ['11', '1832'] |
| fr | person/al-dahhak-ibn-muzahim | ['102'] | [] |
| fr | person/al-khujandi-abu-mahmud-hamid-ibn-al-khidr | ['4'] | [] |
| fr | person/al-nasai | ['1', '6'] | ['1891', '1906'] |
| fr | person/al-raghib-al-isfahani | ['12', '6'] | [] |
| fr | person/ali-farag | ['1'] | [] |
| fr | person/alpha-yaya-diallo | ['19', '19'] | [] |
| fr | person/amir-ibn-al-tufayl | ['7'] | [] |
| fr | person/aqa-riza-jahangiri | ['10'] | ['1610'] |
| fr | person/arman-kuanyshbayev | ['814', '814'] | ['814000', '814000'] |
| fr | person/asad-al-din-shirkuh-homs | [] | ['9', '9'] |
| fr | person/atsiz-khwarazmshah | ['4'] | ['44'] |
| fr | person/awhadi | ['2', '3', '7'] | ['1307', '22', '33'] |
| fr | person/azzan-bin-qais | ['19', '19', '19'] | [] |
| fr | person/baba-tahir-uryan | ['4'] | ['44'] |
| fr | person/barkatullah-bhopali | ['20'] | [] |
| fr | person/engin-altan-duzyatan | ['13', '13'] | [] |
| fr | person/ghulam-rasul-alampuri | ['19'] | [] |
| fr | person/guru-nanak | ['19'] | [] |
| fr | person/habib-tanvir | ['18'] | [] |
| fr | person/hammad-al-dabbas | [] | ['5'] |
| fr | person/hassan-taqizadeh | ['1949'] | [] |
| fr | person/junayd-of-aydin | ['6'] | ['1425', '1426'] |
| fr | person/khadim-hussain-rizvi | ['8'] | ['20'] |
| fr | person/khawla-bint-al-azwar | ['12', '13'] | [] |
| fr | person/mohamed-salah | ['16'] | [] |
| fr | person/mohammad-nabi | ['20', '2022'] | [] |
| fr | person/muhammad-husayn-haykal | ['39'] | ['1939'] |
| fr | person/mustafa-suleyman | ['21'] | [] |
| fr | person/neveen-mokhtar | ['8'] | ['8000'] |
| fr | person/nuriddin-khaliqnazar | ['1998'] | [] |
| fr | person/orhan-pamuk | ['16', '22'] | [] |
| fr | person/roshanara-begum | ['8'] | ['68'] |
| fr | person/shah-rukh-khan | ['9'] | [] |
| fr | person/siti-walidah | ['1'] | ['13'] |
| fr | person/sulaiman-nadvi | ['2'] | [] |
| fr | person/urwa-ibn-al-zubayr | ['4'] | ['44'] |
| fr | person/wafaa-abdel-salam | ['9'] | ['9000'] |
| fr | person/younes-el-aynaoui | ['16'] | [] |
| fr | person/yuqanna-of-aleppo | ['12', '13'] | [] |
| fr | place/afghanistan | ['10', '4', '9', '9'] | ['1499', '1819'] |
| fr | place/bab-al-abwab | ['10', '4'] | [] |
| fr | place/bab-al-lan | ['10', '4'] | [] |
| fr | place/orleans | ['5'] | [] |
| fr | place/tinjas | ['5'] | [] |
| fr | place/tughma | ['10'] | [] |
| fr | practice/dhikr | ['12', '13', '6', '8'] | [] |
| fr | question/what-is-sira | ['2'] | [] |
| fr | source/al-adab-al-mufrad | ['1'] | [] |
| fr | source/al-jihad-fi-al-islam | ['1'] | [] |
| fr | source/al-rawd-al-unf | ['1'] | [] |
| fr | source/al-sira-al-halabiyya | ['1'] | [] |
| fr | source/bulugh-al-maram | ['1'] | [] |
| fr | source/isti-ab-ibn-abd-al-barr | ['1'] | [] |
| fr | source/khulasat-al-siyar | ['1'] | [] |
| fr | source/marifat-sahaba-abu-nuaym | ['1'] | [] |
| fr | source/musannaf-abd-al-razzaq | ['1'] | [] |
| fr | source/musnad-abu-yaala | ['1'] | [] |
| fr | source/musnad-al-darimi | ['1'] | [] |
| fr | source/mustadrak-al-hakim | ['1'] | [] |
| fr | source/sharh-shudhur-al-dhahab | ['1'] | [] |
| fr | source/siyar-alam-nubala-abyari | ['1'] | [] |
| fr | source/sunan-ibn-maja | ['1'] | [] |
| fr | source/tajrid-asma-sahaba-dhahabi | ['1'] | [] |
| fr | source/tarikh-baghdad-khatib | ['1'] | [] |
| fr | work/fatwa-islamenc-102-26371 | ['1'] | ['13'] |
| fr | work/whyislam | ['20'] | ['2000'] |
| es | building/al-aqsa-mosque | ['10', '11', '16', '5', '8'] | [] |
| es | building/atik-valide-mosque | ['1'] | ['1571'] |
| es | building/beylerbeyi-palace | ['5'] | ['65'] |
| es | building/bursa-ulu-cami | ['9'] | ['99'] |
| es | building/choto-sona-mosque | ['52'] | ['2', '521'] |
| es | building/eski-mosque-edirne | ['4'] | ['54'] |
| es | building/gul-baba-turbe | ['48'] | ['1548'] |
| es | building/haseki-hurrem-mosque | ['1970', '9', '9'] | ['39', '49', '70'] |
| es | building/ibrahim-pasha-mosque-fatih | ['1960'] | ['60'] |
| es | building/kilic-ali-pasha-mosque | ['1'] | ['1581'] |
| es | building/lattan-mosque-gaur | ['72'] | ['2', '721'] |
| es | building/mosque-of-al-hakim | ['1980'] | ['80'] |
| es | building/muradiye-mosque-bursa | ['6'] | ['26'] |
| es | building/qalat-dimashq | ['13', '7'] | [] |
| es | building/semsi-pasha-mosque | ['1'] | ['1581'] |
| es | building/tomb-of-hayreddin-barbarossa | ['1960'] | ['60'] |
| es | building/turbe-of-idris-baba | ['1960'] | ['60'] |
| es | building/yildirim-bayezid-mosque-bursa | ['6'] | ['1396'] |
| es | concept/adwiya | ['10'] | [] |
| es | concept/afyun | ['13', '19', '19', '7'] | [] |
| es | concept/ahl-al-kitab | ['10', '3', '4', '9'] | [] |
| es | concept/aljamia | ['17', '9'] | [] |
| es | concept/amir | ['10', '11', '4', '5'] | [] |
| es | concept/ashariyya | ['11'] | [] |
| es | concept/asma-al-bari | ['12'] | [] |
| es | concept/asma-al-mumin | ['6'] | [] |
| es | concept/asma-al-qabid | ['20'] | [] |
| es | concept/asma-al-salam | ['5'] | [] |
| es | concept/bada | ['3', '9'] | [] |
| es | concept/badj | ['15'] | [] |
| es | concept/jainism-islamenc | ['24', '6'] | [] |
| es | concept/mamluk-carpets | ['15', '16', '16'] | [] |
| es | concept/mukataba | ['2', '3'] | [] |
| es | concept/nazariyyat-al-dafiyya | ['1970'] | ['70'] |
| es | concept/nazariyyat-al-muamara | ['1980'] | ['80'] |
| es | concept/oriental-carpets-renaissance | ['13', '13', '14', '14', '14', '15'] | [] |
| es | concept/sebka | ['13', '14', '14', '15', '16', '50'] | ['1350'] |
| es | concept/sikhism-islamenc | ['15', '16'] | [] |
| es | concept/tafsir | ['1950', '1960'] | ['50', '60'] |
| es | concept/tarbiya | ['1950'] | ['50'] |
| es | concept/transylvanian-rugs | ['15', '16', '16', '17', '17'] | [] |
| es | event/beyazidiye-edirne-890 | ['8'] | ['1488'] |
| es | event/conquest-of-al-bahnasa | ['12', '13'] | ['10'] |
| es | event/fez-sacred-music-festival | ['1990'] | ['90'] |
| es | event/ibn-al-abbar-embassy-tunis-635 | [] | ['4'] |
| es | event/kulayni-moves-baghdad | ['4'] | [] |
| es | event/kulayni-studies-qumm | ['3'] | [] |
| es | event/mulahiz-dies-at-zabid-in-early-rabi-i-303-ah-and-the-city-passes-to-ibn-abi-al-faraat-then-al-harmali | ['303'] | [] |
| es | event/murcia-surrender-643 | [] | ['10'] |
| es | group/al-alami-family | ['14'] | [] |
| es | group/al-alusi-family | ['11', '12', '13', '17', '19', '2'] | ['52'] |
| es | group/holy-tune | ['3', '6'] | ['3060'] |
| es | journey/buwat-expedition | ['2'] | [] |
| es | journey/dhu-al-ushayra-expedition | ['2'] | [] |
| es | journey/hamza-sayf-al-bahr | ['1'] | [] |
| es | journey/journey-to-taif | ['10', '10'] | [] |
| es | journey/nakhla-expedition-ibn-jahsh | ['2'] | [] |
| es | listing/kfh | ['1', '11', '4', '4', '42', '7'] | ['11400', '4100', '42700'] |
| es | listing/tajbank | ['150'] | ['150000'] |
| es | object/chandayana-prince-of-wales-museum | ['78'] | ['1378'] |
| es | object/himar-nuzhat | ['1400'] | [] |
| es | object/hirz-irani | ['16', '17'] | [] |
| es | object/hushang-majma | ['1400'] | [] |
| es | object/hushang-majma-2 | ['50', '50'] | ['1450', '1450'] |
| es | object/ibriq-12-wajh | ['1100'] | [] |
| es | object/ibriq-kashan | ['9'] | [] |
| es | object/ibriq-khurasan-1200 | ['12'] | [] |
| es | object/ibriq-khurasan-1220 | ['13', '14'] | [] |
| es | object/ibriq-qitt | ['7', '7'] | [] |
| es | object/ibriq-zahri-hayawan | ['10', '10', '9', '9'] | [] |
| es | object/ibzim-qubrusi | ['18'] | [] |
| es | object/inna-murasas | ['1200'] | [] |
| es | object/inna-tayr | ['12'] | [] |
| es | object/iskandar-sharaf | ['16'] | [] |
| es | object/jali | ['16', '16'] | [] |
| es | object/jarra-iran-10 | ['10', '10', '10', '10'] | [] |
| es | object/jarra-samarqand | ['10'] | [] |
| es | object/jild-quran-usmani | ['1400', '15'] | [] |
| es | object/jug-va-84385 | ['15', '15', '16', '16', '17'] | [] |
| es | object/juz-30-iran | ['19', '2'] | [] |
| es | object/kabaa-sayd | ['17', '17'] | [] |
| es | object/kas-al-wad | ['1100'] | [] |
| es | object/kas-azraq | ['8', '8', '9', '9'] | [] |
| es | object/kas-jahangir-jade | ['8'] | [] |
| es | object/khabiya-saljuqiyya | ['12', '12', '12', '12'] | [] |
| es | object/khamsa-nizami-tabriz | ['15'] | [] |
| es | object/khanjar-haywani | ['16', '16'] | [] |
| es | object/khanjar-irani | ['19', '19'] | [] |
| es | object/khanjar-mughali-1600 | ['17', '17', '17', '17', '17'] | [] |
| es | object/kuuz-mina | ['14'] | [] |
| es | object/kuz-baghdad-900 | ['900'] | [] |
| es | object/kuz-basra-azraq | ['9', '9'] | [] |
| es | object/kuz-izniq-1600 | ['16', '19', '20'] | [] |
| es | object/kuz-nishabur-saljuq | ['12', '12'] | [] |
| es | object/kuz-rayy-1100 | ['1100', '1100'] | [] |
| es | object/kuz-tanin | ['16', '16'] | [] |
| es | object/lawh-balatat-1262 | ['9'] | [] |
| es | object/lawh-bustan | ['50'] | ['1650'] |
| es | object/lawh-khatt | ['16', '17', '17', '17'] | [] |
| es | object/lawh-kunya-1381 | ['82'] | ['1382'] |
| es | object/lawh-musajj | ['8', '8'] | [] |
| es | object/lawh-rawada | ['16', '16'] | [] |
| es | object/lawh-ruus-khayl | ['11', '11'] | [] |
| es | object/lawh-sunduq-aj | ['10', '10', '10', '11', '11', '11'] | [] |
| es | object/loha-ispania-1400 | ['15', '15'] | [] |
| es | object/loha-khashab-1296 | ['5', '9'] | ['885'] |
| es | object/malik-walida | ['98'] | ['1598'] |
| es | object/mallaqa-hilal | ['11', '11'] | [] |
| es | object/manafi-nisr | ['1200', '13', '13'] | [] |
| es | object/mandil-usmani | ['18', '19'] | [] |
| es | object/manqal-ispaniya | ['15', '15', '16', '16'] | [] |
| es | object/mibkhara-sinnawriyya | ['1100'] | [] |
| es | object/mihrab-qahira-1700 | ['18'] | [] |
| es | object/mijmar-rasulid | ['13'] | [] |
| es | object/mira-sfinks | ['1200'] | [] |
| es | object/mosque-lamp-va-802 | ['14'] | [] |
| es | object/mushaf-bnf-328c | ['1'] | [] |
| es | object/mushaf-isfahan | ['11'] | [] |
| es | object/mushaf-mashhad | ['1', '5'] | [] |
| es | object/mushaf-paris-pitriburgh | ['1', '18', '7'] | [] |
| es | object/mushaf-samarkand | ['19', '2', '8', '9'] | [] |
| es | object/mushaf-timuri | ['14', '15'] | [] |
| es | object/mushaf-topkapi | ['1', '2'] | [] |
| es | object/nat-al-hayawan | ['13'] | [] |
| es | object/qaeda-huqqa | ['17'] | [] |
| es | object/qaeda-huqqa-dakni | ['17', '17'] | [] |
| es | object/qaeda-raas-asad | ['1200'] | [] |
| es | object/qaftan-usmani-16 | ['16'] | [] |
| es | object/qaftan-usmani-2 | ['16', '16'] | [] |
| es | object/qalamdan-safawi-1667 | ['98'] | ['1698'] |
| es | object/qalamdan-shah | ['19'] | [] |
| es | object/qamisha-harir-bursa | ['17', '17'] | ['1'] |
| es | object/qamisha-mushakkal | ['16'] | [] |
| es | object/qamishat-azhar | ['17'] | [] |
| es | object/qarura-bulur | ['10', '11'] | [] |
| es | object/qarura-iran-800 | ['10', '9'] | [] |
| es | object/qarura-mina | ['13', '13'] | [] |
| es | object/qasa-amul | ['11', '11', '12', '12'] | [] |
| es | object/qasa-ghazal | ['11'] | [] |
| es | object/qasa-ghifin | ['1100', '1100', '12', '12'] | [] |
| es | object/qasa-handasi | ['15'] | [] |
| es | object/qasa-izniq-1545 | ['15', '1950'] | ['50'] |
| es | object/qasa-kashan-1250 | ['1200', '1200', '1200', '1200'] | [] |
| es | object/qasa-kitaba | ['10', '10'] | [] |
| es | object/qasa-luster-faras | ['12', '12'] | [] |
| es | object/qasa-nishabur-900 | ['10', '10'] | [] |
| es | object/qasa-nishabur-shakhs | ['10'] | [] |
| es | object/qasa-qaid-1100 | ['1100', '1100', '12', '1200', '1200', '13'] | [] |
| es | object/qasa-raqqa | ['1200', '1200'] | [] |
| es | object/qasa-rashaqa | ['10', '10'] | [] |
| es | object/qasa-sahn-hindi | ['18', '18'] | [] |
| es | object/qasa-saljuqiyya | ['1100', '1100', '1200', '1200'] | [] |
| es | object/qasa-sini | ['9', '9'] | [] |
| es | object/qasa-siyada | ['10', '10', '9', '9'] | [] |
| es | object/qasa-tayrayn-samanid | ['10', '10', '10'] | [] |
| es | object/qindil-va-1340 | ['14', '40'] | ['1340'] |
| es | object/qita-harir-14 | ['14', '14', '14'] | [] |
| es | object/qita-jidar-samarra-1 | ['9', '9'] | [] |
| es | object/qita-jidar-samarra-2 | ['9', '9'] | [] |
| es | object/qita-kamkha | ['16', '16', '16'] | [] |
| es | object/qita-kashan-1200 | ['13', '13'] | [] |
| es | object/qita-qaftan | ['16', '16', '16'] | [] |
| es | object/rumh-hanjar | ['19', '19', '19'] | [] |
| es | object/ruquq-sanaa | ['7', '7', '8', '8'] | [] |
| es | object/safha-quran-1100 | ['1100', '12'] | [] |
| es | object/sahn-basra-830 | ['800', '9'] | [] |
| es | object/sahn-ghaznawi | ['11', '1100', '1100', '12', '12', '12'] | [] |
| es | object/sahn-lajvard-kashan | ['13', '13', '13', '9'] | [] |
| es | object/sajjada-anhalt | ['16', '16', '16'] | [] |
| es | object/sajjada-bellini | ['16', '16', '16', '16', '17', '17'] | [] |
| es | object/sajjada-hayawan | ['16', '16', '16'] | ['1575'] |
| es | object/sajjada-hayawan-muqabil | ['13', '14', '14', '14'] | [] |
| es | object/sajjada-mamlukiyya | ['16', '16', '16', '16'] | [] |
| es | object/sajjada-nakhl | ['16', '16', '16', '17', '17', '17'] | [] |
| es | object/sajjada-salur | ['18', '18', '18', '19', '19', '19'] | [] |
| es | object/sajjada-ushak | ['17', '17', '17'] | [] |
| es | object/sajjadat-imbatur | ['16', '16', '16'] | [] |
| es | object/sajjadat-kashan | ['16', '16', '16'] | [] |
| es | object/sajjadat-lotto | ['16', '16', '16'] | [] |
| es | object/sajjadat-lotto-1600 | ['1600'] | [] |
| es | object/sanduq-siqilli | ['13', '13'] | [] |
| es | object/saqf-16 | ['16', '16', '16'] | [] |
| es | object/saqf-mamluki | ['15', '15', '15', '15'] | [] |
| es | object/sayf-awrangzib | ['17', '17', '17'] | [] |
| es | object/sayf-dakni | ['17', '17', '17', '17'] | [] |
| es | object/shah-jahan-shirfa | ['17', '28'] | ['1628'] |
| es | object/shamaadan-khurasan | ['12'] | [] |
| es | object/sharit-balat-1215 | ['13'] | [] |
| es | object/sibha-aqiq | ['10', '12', '12', '12', '9', '9'] | [] |
| es | object/siniya-mamlukiyya | ['13', '14'] | [] |
| es | object/siniya-mosul-1233 | ['13'] | [] |
| es | object/sprinkler-va-182895 | ['17', '18'] | [] |
| es | object/sprinkler-va-182896 | ['17'] | [] |
| es | object/sunduq-kitaba | ['13'] | [] |
| es | object/sunduq-zuhur | ['16', '17', '17', '17'] | [] |
| es | object/suwar-29-33 | ['15'] | [] |
| es | object/suwar-kawakib-met | ['15', '15', '15'] | [] |
| es | object/swan-neck-bottle-met | ['18', '19', '19', '19', '19'] | [] |
| es | object/taaliq-usmani | ['16', '17'] | [] |
| es | object/tamthal-taj | ['12', '12', '12', '12', '13', '13'] | [] |
| es | object/tanbur-shami | ['1800', '1800', '1800'] | [] |
| es | object/tankard-va-1177248 | ['17', '19', '19', '19'] | [] |
| es | object/ulba-suriyya | ['11', '11', '11', '12', '12', '12'] | [] |
| es | object/ulbat-morgan | ['11', '11', '11', '12', '12', '12'] | [] |
| es | object/usturlab-farsi-1600 | ['17'] | [] |
| es | object/usturlab-farsi-17 | ['17', '17', '17', '17'] | [] |
| es | object/usturlab-farsi-1715 | ['10', '16', '16', '17', '18'] | [] |
| es | object/waraqa-diosqurid-1224 | ['1', '13', '800'] | [] |
| es | object/waraqa-quran-13 | ['13', '13', '13', '14', '14', '14'] | [] |
| es | object/waraqa-quran-707 | ['1300'] | [] |
| es | object/waraqa-quran-9 | ['10', '10', '10', '9', '9', '9'] | [] |
| es | object/waraqa-quran-9th-cle | ['800', '9', '9'] | [] |
| es | object/waraqa-quran-harat | ['16'] | [] |
| es | object/waraqa-quran-mamluk | ['14'] | [] |
| es | object/waraqa-quran-qahira-1300 | ['14', '600'] | [] |
| es | object/waraqa-quran-saljuq | ['12'] | [] |
| es | object/waraqat-mushaf-10 | ['10', '10', '10', '10'] | [] |
| es | object/waraqat-mushaf-9 | ['9', '9', '9'] | [] |
| es | object/watad-ribat | ['1200', '13'] | [] |
| es | object/windsor-padshahnama | ['1657', '58'] | [] |
| es | object/zarf-finjan | ['17'] | [] |
| es | person/abbas-kiarostami | ['1960', '1960', '1970'] | ['60', '60', '70'] |
| es | person/abd-al-halim-mahmud | ['14'] | [] |
| es | person/abdalhaqq-bewley | ['1980', '1990'] | ['80', '90'] |
| es | person/abdul-basit-abd-us-samad | ['1970'] | ['70'] |
| es | person/abdul-latif-rashid | ['1960'] | ['60'] |
| es | person/abdullah-ibn-muflih | [] | ['2'] |
| es | person/abdulrazak-gurnah | ['1960'] | ['60'] |
| es | person/abida-parvin | ['1970'] | ['70'] |
| es | person/abir-el-saghir | ['1920'] | ['20'] |
| es | person/aboflah | ['500'] | [] |
| es | person/abu-marthad-al-ghanawi | ['12'] | [] |
| es | person/abubakar-tafawa-balewa | ['1970'] | ['70'] |
| es | person/adel-al-ali | ['1', '1', '6', '6'] | ['1600', '1600'] |
| es | person/adi-hidayat | ['30', '83'] | ['30830'] |
| es | person/adil-rashid | ['1920'] | ['20'] |
| es | person/adnan-nawaz | ['1990', '1990'] | ['90', '90'] |
| es | person/ahmad-bukhatir | ['1990'] | ['90'] |
| es | person/ahmad-shalabi-historian | ['1960'] | ['60'] |
| es | person/ahmad-urabi | ['1950'] | ['50'] |
| es | person/ahmed-zewail | ['1980'] | ['80'] |
| es | person/akhi-zade-yusuf-efendi | ['10'] | [] |
| es | person/akram-afif | ['16'] | [] |
| es | person/al-albani-muhammad-nasir-al-din | ['1970'] | ['70'] |
| es | person/al-asadi-ahmad-al-sammaki | ['11'] | [] |
| es | person/al-barinbari | [] | ['11'] |
| es | person/al-farbari | [] | ['3'] |
| es | person/al-khujandi-abu-mahmud-hamid-ibn-al-khidr | ['4'] | [] |
| es | person/al-nasai | ['1'] | ['1891'] |
| es | person/al-raghib-al-isfahani | ['11', '12', '5', '6'] | [] |
| es | person/al-yaqubi | ['1970'] | ['70'] |
| es | person/ali-farka-toure | ['1970', '1970', '1980'] | ['70', '70', '80'] |
| es | person/ali-mahdi-muhammad | ['1990'] | [] |
| es | person/alpha-yaya-diallo | ['19', '19'] | [] |
| es | person/amina-cachalia | ['1950', '1990'] | ['50', '90'] |
| es | person/amir-ibn-al-tufayl | ['7'] | [] |
| es | person/ansar-burney | ['1970'] | ['70'] |
| es | person/apj-abdul-kalam | ['1970', '1980', '3', '88'] | ['3880', '70', '80'] |
| es | person/aq-shams-al-din | ['863'] | [] |
| es | person/arash-ferdowsi | ['2', '9'] | ['9200'] |
| es | person/aruna-asaf-ali | ['1950'] | ['50'] |
| es | person/ashraf-ali-thanwi | ['1940'] | ['40'] |
| es | person/asif-ali-zardari | ['1970', '1990'] | ['70', '90'] |
| es | person/asma-jahangir | ['1980'] | ['80'] |
| es | person/atsiz-khwarazmshah | ['4'] | ['44'] |
| es | person/awhadi | ['3'] | ['33'] |
| es | person/ayman-hariri | ['1', '4'] | ['1400'] |
| es | person/azim-premji | ['10', '11', '2', '21', '21', '6'] | ['10000', '11600', '2000', '21000', '21000'] |
| es | person/aziz-akhannouch | ['1', '4'] | ['1400'] |
| es | person/aziz-mian | ['1970'] | ['70'] |
| es | person/azurda | ['1285'] | [] |
| es | person/azzan-bin-qais | ['19', '19', '19'] | [] |
| es | person/babar-azam | ['10'] | [] |
| es | person/babrak-karmal | ['1970'] | ['70'] |
| es | person/bakili-muluzi | ['1', '7'] | ['1700'] |
| es | person/barkatullah-bhopali | ['20'] | [] |
| es | person/bawa-muhaiyaddeen | ['1940'] | ['40'] |
| es | person/bulent-ersoy | ['1980'] | ['80'] |
| es | person/busta-rhymes | ['1980'] | ['80'] |
| es | person/chairul-tanjung | ['2', '5'] | ['5200'] |
| es | person/cheikh-ahmed-tidiane-sy | ['1940'] | ['40'] |
| es | person/daniyal-mueenuddin | ['1950'] | ['50'] |
| es | person/deddy-corbuzier | ['2', '31'] | ['2310'] |
| es | person/emine-erdogan | ['1990'] | ['90'] |
| es | person/engin-altan-duzyatan | ['13', '13'] | [] |
| es | person/farouk-el-baz | ['63', '65'] | ['1963', '1965'] |
| es | person/fatema-mernissi | ['1970', '1980'] | ['70', '80'] |
| es | person/fatima-meer | ['1970'] | ['70'] |
| es | person/fazlur-rahman-khan | ['20'] | [] |
| es | person/fehmida-mirza | ['16'] | [] |
| es | person/gamal-abdel-nasser | ['1960', '6'] | ['18', '60'] |
| es | person/ghada-al-samman | ['1960', '1960', '1980'] | ['60', '60', '80'] |
| es | person/ghulam-rasul-alampuri | ['19'] | [] |
| es | person/gita-wirjawan | ['2', '21', '4', '9'] | ['21200', '4900'] |
| es | person/guru-nanak | ['19'] | [] |
| es | person/halil-mutlu | ['1990'] | ['90'] |
| es | person/hamad-bin-isa-al-khalifa | ['1990'] | ['90'] |
| es | person/hamza-el-din | ['1960', '1960', '1980'] | ['60', '60', '80'] |
| es | person/hamza-yusuf | ['9'] | [] |
| es | person/hashim-jalilul-alam-aqamaddin | ['25'] | [] |
| es | person/hosni-mubarak | ['1990'] | ['90'] |
| es | person/hussein-bin-abdullah | ['21'] | [] |
| es | person/hussein-sajwani | ['15', '20', '20', '3'] | ['15300', '20000', '20000'] |
| es | person/iajuddin-ahmed | ['1990'] | ['90'] |
| es | person/ibn-abdun | ['11', '5'] | [] |
| es | person/ibn-arabi-muhyi-al-din | ['2'] | ['22'] |
| es | person/ibn-e-insha | ['1940', '1980'] | ['40', '80'] |
| es | person/ibn-majah | ['1100'] | [] |
| es | person/ibrahim-hanano | ['1930'] | ['30'] |
| es | person/ibrahim-ismail | ['1980'] | ['80'] |
| es | person/ilig-khan-sulayman | [] | ['10'] |
| es | person/iman | ['1970', '1980'] | ['70', '80'] |
| es | person/imran-khan | ['1970', '1980', '1990'] | ['70', '80', '90'] |
| es | person/ishrat-husain | ['1970'] | ['70'] |
| es | person/izz-al-din-aybak-sarkhad | ['2'] | ['22'] |
| es | person/jihad-hammadeh | ['1980'] | ['80'] |
| es | person/junayd-of-aydin | [] | ['1425'] |
| es | person/kani-karaca | ['1950'] | ['50'] |
| es | person/kasman-singodimedjo | ['1950'] | ['50'] |
| es | person/keith-ellison | ['5'] | [] |
| es | person/khadim-hussain-rizvi | ['8'] | ['20'] |
| es | person/khalifa-bin-zayed-al-nahyan | ['1990'] | ['90'] |
| es | person/khawla-bint-al-azwar | ['12', '13'] | [] |
| es | person/khwaja-ghulam-farid | ['19'] | [] |
| es | person/kudsi-erguner | ['1970', '1980'] | ['70', '80'] |
| es | person/lamine-diack | ['1970'] | ['70'] |
| es | person/lansana-conte | ['1990'] | [] |
| es | person/low-tuck-kwong | ['27', '6', '6'] | ['27000', '6600'] |
| es | person/madani-el-glaoui | ['19', '20'] | [] |
| es | person/mahathir-mohamad | ['9'] | [] |
| es | person/mahbub-ul-haq | ['1960'] | ['60'] |
| es | person/mahmud-ali-al-banna | ['1940', '1950'] | ['40', '50'] |
| es | person/mansur-shah-malacca | ['6'] | [] |
| es | person/mehmet-oz | ['1980'] | ['80'] |
| es | person/mirza-kuchik-khan | ['21'] | ['1921'] |
| es | person/mo-ibrahim | ['3', '3', '4', '4'] | ['3400', '3400'] |
| es | person/modibo-keita | ['1960'] | ['60'] |
| es | person/mohamed-salah | ['16'] | [] |
| es | person/mohammad-khatami | ['1970'] | ['70'] |
| es | person/mohammad-khodabanda-safavi | ['1595'] | [] |
| es | person/mohammed-shahabuddin | ['1960'] | ['60'] |
| es | person/mohammed-shia-al-sudani | ['2', '5'] | ['2500'] |
| es | person/molla-khosrow | ['36'] | ['1436'] |
| es | person/muammar-gaddafi | ['1960', '1980'] | ['60', '80'] |
| es | person/muhammad-ali | ['1960', '1960', '1960', '1960', '1970'] | ['60', '60', '60', '60', '70'] |
| es | person/muhammad-husayn-haykal | ['1930', '1930'] | ['30', '30'] |
| es | person/muhammad-ibn-al-jayyib-al-alami | ['12', '18'] | [] |
| es | person/muhammad-jamalul-alam-ii | ['26'] | [] |
| es | person/muhammad-sayyid-tantawi | ['1960'] | ['60'] |
| es | person/muhammad-shaybani | ['9'] | ['1509'] |
| es | person/muhammad-yunus | ['38', '4', '6', '7'] | ['6380', '7400'] |
| es | person/musa-bigiev | ['20'] | [] |
| es | person/mustafa-ceric | ['1990'] | ['90'] |
| es | person/mustafa-hamsho | ['1970'] | ['70'] |
| es | person/mustafa-suleyman | ['21'] | [] |
| es | person/nadiem-makarim | ['1', '1', '10', '10', '3'] | ['1000', '10000', '10000', '1300'] |
| es | person/naim-frasheri | ['71', '77'] | ['1871', '1877'] |
| es | person/nariman-narimanov | ['1930'] | ['30'] |
| es | person/nashwa-al-ruwaini | ['1990'] | ['90'] |
| es | person/nawaz-sharif | ['1990'] | ['90'] |
| es | person/necmettin-erbakan | ['1970'] | ['70'] |
| es | person/nizam-al-din-ahmad-al-husayni | ['35'] | ['1635'] |
| es | person/nurdeen-kishki | ['2'] | ['14'] |
| es | person/nuri-al-said | ['1950', '1950'] | ['50', '50'] |
| es | person/nuri-bilge-ceylan | ['1980'] | ['80'] |
| es | person/nusrat-fatih-ali-khan | ['1980'] | ['80'] |
| es | person/omar-ali-saifuddien-ii | ['23'] | [] |
| es | person/omar-sharif | ['1950', '23'] | ['50'] |
| es | person/omar-yaghi | ['1990'] | ['90'] |
| es | person/omer-seyfettin | ['1911'] | [] |
| es | person/orhan-pamuk | ['16'] | [] |
| es | person/ousmane-madani-haidara | ['1990'] | ['90'] |
| es | person/ozlem-tureci | ['1', '1', '14', '3', '4'] | ['1300', '1400', '14000'] |
| es | person/q-tip | ['1980', '1990', '1990', '1990'] | ['80', '90', '90', '90'] |
| es | person/qays-ibn-al-husayn-dhu-al-ghussa | ['10'] | [] |
| es | person/rabia-yalcin | ['1990', '1990', '1990', '1990'] | ['90', '90', '90', '90'] |
| es | person/rafi-ahmed-kidwai | ['1930'] | ['30'] |
| es | person/raja-pervaiz-ashraf | ['17'] | [] |
| es | person/rania-al-abdullah | ['1', '6'] | ['1600'] |
| es | person/robert-of-ketton | [] | ['1141', '1143'] |
| es | person/roshanara-begum | ['8'] | ['68'] |
| es | person/saad-eldin-el-hilali | ['1990'] | ['90'] |
| es | person/sabri-mudallal | ['1990'] | ['90'] |
| es | person/sadiq-khan | ['1', '6'] | ['1600'] |
| es | person/sadri-maksudi-arsal | ['1900'] | [] |
| es | person/salif-keita | ['1970'] | ['70'] |
| es | person/shah-rukh-khan | ['1', '1990', '4', '9'] | ['1400', '90'] |
| es | person/shaukat-aziz | ['15'] | [] |
| es | person/shaykh-midin-ashmuni | ['892'] | [] |
| es | person/sheikh-mansur | ['1990'] | ['90'] |
| es | person/shoqan-walikhanov | ['61'] | ['1861'] |
| es | person/shukri-al-quwatli | ['18', '18'] | [] |
| es | person/siad-barre | ['1970'] | [] |
| es | person/sir-sayyid-ahmad-khan | ['70'] | ['1870'] |
| es | person/sri-mulyani-indrawati | ['8', '9'] | ['8900'] |
| es | person/sulis | ['1990'] | [] |
| es | person/sunny-varkey | ['3', '5'] | ['3500'] |
| es | person/susilo-bambang-yudhoyono | ['1990'] | ['90'] |
| es | person/syed-ameer-ali | ['73'] | ['1873'] |
| es | person/syed-modasser-ali | ['50'] | [] |
| es | person/syed-mokhtar-albukhary | ['1990', '3', '5'] | ['3500', '90'] |
| es | person/tajuddin-ahmad | ['1960'] | ['60'] |
| es | person/tariq-ali | ['1960', '1960'] | ['60', '60'] |
| es | person/tez-ilyas | ['13', '13'] | ['133', '133', '4', '4'] |
| es | person/ugur-sahin | ['22', '7'] | ['7220'] |
| es | person/umaru-musa-yaradua | ['1970'] | ['70'] |
| es | person/urwa-ibn-al-zubayr | ['4'] | ['44'] |
| es | person/uwaymir-al-ajlani | ['9'] | [] |
| es | person/uzma-aslam-khan | ['1990'] | ['90'] |
| es | person/wahba-zuhayli | ['1960'] | ['60'] |
| es | person/william-tanuwijaya | ['1', '1'] | ['1100'] |
| es | person/yacouba-sylla | ['1950'] | ['50'] |
| es | person/yasin-bey | ['21'] | [] |
| es | person/yasir-qadhi | ['20'] | [] |
| es | person/younes-el-aynaoui | ['16'] | [] |
| es | person/yuqanna-of-aleppo | ['12', '13'] | [] |
| es | person/yusuf-islam | ['1990'] | ['90'] |
| es | person/zaghloul-el-naggar | ['1960', '1980'] | ['60', '80'] |
| es | person/zaha-hadid | ['1960', '1990'] | ['60', '90'] |
| es | place/ada-kale | ['18'] | [] |
| es | place/ada-pazari | ['1890', '3'] | ['53'] |
| es | place/adidabiya | ['11', '11', '5', '5'] | [] |
| es | place/afghanistan | ['10', '4', '9'] | ['1499'] |
| es | place/agra | ['17', '18'] | [] |
| es | place/aral | ['79'] | ['2', '2'] |
| es | place/bab-al-abwab | ['10', '4'] | [] |
| es | place/bab-al-lan | ['10', '4'] | [] |
| es | place/java | ['1920'] | ['20'] |
| es | place/orleans | ['5'] | [] |
| es | place/tana | ['15'] | [] |
| es | place/tinjas | ['5'] | [] |
| es | place/tughma | ['10'] | [] |
| es | polity/adal | ['15', '19'] | [] |
| es | practice/dhikr | ['12', '13', '6', '8'] | [] |
| es | practice/mughal-muraqqa-album | ['18'] | ['1618'] |
| es | question/attribution-of-futuh-al-sham-waqidi | ['12', '13'] | [] |
| es | question/what-is-fatwa | ['1990'] | ['90'] |
| es | question/what-is-sira | ['2'] | [] |
| es | screen/al-muqahir-al-thalith-ashar-1999 | ['13'] | [] |
| es | screen/khuda-kay-liye-2007 | ['9'] | [] |
| es | source/al-adab-al-mufrad | ['1'] | [] |
| es | source/al-jihad-fi-al-islam | ['1'] | [] |
| es | source/al-rawd-al-unf | ['1'] | [] |
| es | source/al-sira-al-halabiyya | ['1'] | [] |
| es | source/bulugh-al-maram | ['1'] | [] |
| es | source/isti-ab-ibn-abd-al-barr | ['1'] | [] |
| es | source/khulasat-al-siyar | ['1'] | [] |
| es | source/marifat-sahaba-abu-nuaym | ['1'] | [] |
| es | source/mirqat-al-mafatih | ['2'] | [] |
| es | source/musannaf-abd-al-razzaq | ['1'] | [] |
| es | source/musnad-abu-yaala | ['1'] | [] |
| es | source/musnad-al-darimi | ['1'] | [] |
| es | source/mustadrak-al-hakim | ['1'] | [] |
| es | source/sharh-shudhur-al-dhahab | ['1'] | [] |
| es | source/siyar-alam-nubala-abyari | ['1'] | [] |
| es | source/subul-huda-salihi | ['2'] | [] |
| es | source/sunan-ibn-maja | ['1'] | [] |
| es | source/tajrid-asma-sahaba-dhahabi | ['1'] | [] |
| es | source/tarikh-baghdad-khatib | ['1'] | [] |
| es | source/tuhfat-al-ahwadhi | ['2'] | [] |
| es | work/al-thulathiyya | ['1940'] | ['40'] |
| es | work/futuh-al-sham-waqidi | ['12', '13'] | [] |
| es | work/madarij-al-salikin | ['3'] | [] |
