# Photo credits

BiblioReader learnt from small strips of text cut out of 368 photos of Wikimedia Commons; 41 more were only used to check it during training. BiblioFinder learnt from 250 of the same 368 photos, and its settings were chosen on the 41. Smaller JPEG copies are used. Each photo retains its own licence. Thank you to their authors.

## Test set

The 23 photos in `bench/photos/` measure the benchmark. No photo by any of these authors was used for training or tuning.

| Test photo | Author | Licence |
| --- | --- | --- |
| [paperback-wall.jpg](https://commons.wikimedia.org/wiki/File:Ploaded_one_of_these_two_weeks_ago_but_i%27ve_unpacked_a_bunch,_thrown_out_a_pile_and_packed_away_the_%27mass_market_paperback%27_sized_ones._and_if_i%27m_going_to_attempt_tagging_all_these_%28should_kill_a_good_bit_o_time_the_n_-_Flickr_-_jvoves.jpg) | jvoves from Los Angeles, CA, USA | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [book-arcade.jpg](https://commons.wikimedia.org/wiki/File:Goulds_Book_Arcade_BookStack.jpg) | Toby Hudson | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [library-free-speech.jpg](https://commons.wikimedia.org/wiki/File:Wenatchee_Public_Library-_books_in_the_stacks.jpg) | Thayne Tuason | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [photobooks-women.jpg](https://commons.wikimedia.org/wiki/File:Books.by.women.photographers.jpeg) | Hoary | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [photobooks-italy.jpg](https://commons.wikimedia.org/wiki/File:Gianni-berengo-gardin-books.jpg) | Hoary | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [photobooks-lithuania.jpg](https://commons.wikimedia.org/wiki/File:Lithuanian_photobooks.jpg) | Hoary | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [daw-paperbacks.jpg](https://commons.wikimedia.org/wiki/File:DAW_SF_collection.jpg) | Beeblebrox | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [reference-books.jpg](https://commons.wikimedia.org/wiki/File:Boekenplank4.jpg) | Bessel Dekker at nl.wikipedia | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [indonesia-shelves.jpg](https://commons.wikimedia.org/wiki/File:Boekenplank11.jpg) | Bessel Dekker at nl.wikipedia | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [medical-library.jpg](https://commons.wikimedia.org/wiki/File:Cancer_publications_library.jpg) | Bill Branson (Photographer) | Public domain |
| [language-library.jpg](https://commons.wikimedia.org/wiki/File:Second_Language_Acquisition_Books.JPG) | ParentingPatch | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [prelinger-library.jpg](https://commons.wikimedia.org/wiki/File:Section_of_African_American_History_bookshelf_Prelinger_Library.jpg) | Nikikana | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [red-books.jpg](https://commons.wikimedia.org/wiki/File:Red_books_at_Wikimedia_Foundation_office,_One_Montgomery.jpg) | The wub | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [tied-piles.jpg](https://commons.wikimedia.org/wiki/File:Books_%285020717300%29.jpg) | Maurizio Pesce from Milan, Italia | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [science-pile.jpg](https://commons.wikimedia.org/wiki/File:A_book_stack.jpg) | Glenn Strong | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [romanian-art-pile.jpg](https://commons.wikimedia.org/wiki/File:Art_related_references.jpg) | Robertgombos | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [dutch-girls-books.jpg](https://commons.wikimedia.org/wiki/File:Books-on-Flickr_%28Explore%29_-Thank_you_for_group-invitations,_I_do_appreciate._-_Flickr_-_Josepha_D....jpg) | Josepha D... from The Netherlands | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [sartre-pile.jpg](https://commons.wikimedia.org/wiki/File:Books5.JPG) | Jacklondon2030 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [prolog-pile.jpg](https://commons.wikimedia.org/wiki/File:Stack_of_Prolog_programming_textbooks_and_Derrida_and_Joyce.jpg) | Bergholt | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [garden-pile.jpg](https://commons.wikimedia.org/wiki/File:Stack_of_corporate_history_books_created_by_www.CorporateHistory.net.jpg) | Wikipck | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [valiz-pile.jpg](https://commons.wikimedia.org/wiki/File:Pascal_Gielen_books_stacked.jpeg) | Zblace | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [clarkson-shelf.jpg](https://commons.wikimedia.org/wiki/File:Clarkson_%284238986773%29.jpg) | Ian Muttoo from Mississauga, Canada | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [biology-shelf.jpg](https://commons.wikimedia.org/wiki/File:My_favorite_section_in_the_library_-_Flickr_-_brewbooks.jpg) | brewbooks from near Seattle, USA | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |

## Training set: shelves with book lists

The 32 photos in `training/shelves/photos/`, used to tune the reader.

| Tuning photo | Author | Licence |
|---|---|---|
| [books-on-a-shelf-2.jpg](https://commons.wikimedia.org/wiki/File:Books_on_a_shelf_2.jpg) | MarkBuckawicki | CC0 |
| [programming.jpg](https://commons.wikimedia.org/wiki/File:Programming_language_textbooks.jpg) | K.lee | Public domain |
| [kitchen.jpg](https://commons.wikimedia.org/wiki/File:Bookshelf_(49790583186).jpg), made smaller | Ajay Suresh | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [piles.jpg](https://commons.wikimedia.org/wiki/File:Bookshelf@work_(4239651).jpg), compressed again | Steve Jurvetson | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [dictionaries.jpg](https://commons.wikimedia.org/wiki/File:Dictionaries_on_a_bookcase.jpg), made smaller | Hippietrail | Public domain |
| [witchcraft-pile.jpg](https://commons.wikimedia.org/wiki/File:Pile_of_books_about_Wicca_2.JPG) | HelenOnline | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [design-library.jpg](https://commons.wikimedia.org/wiki/File:HK_292_Tai_Po_Road_%E8%96%A9%E5%87%A1%E7%B4%8D%E8%97%9D%E8%A1%93%E8%A8%AD%E8%A8%88%E5%AD%B8%E9%99%A2_SCAD_Library_bookbacks_08_English_April-2012.JPG) | Sasa 38300 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [esperanto-pile.jpg](https://commons.wikimedia.org/wiki/File:Cundoki.jpg) | Alifono | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [french-pile.jpg](https://commons.wikimedia.org/wiki/File:Bibliography_-_GooDiff_or_how_free_software_could_help_us_from_the_legal_gray_goo%3F_(4137514619).jpg) | Alexandre Dulaunoy from Les Bulles, Chiny, Belgium | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [boite-a-livres.jpg](https://commons.wikimedia.org/wiki/File:Bo%C3%AEte_%C3%A0_livres,_chemin_des_Grandes_Terres_(Neyron).jpg) | Benoît Prieur | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [autism-french-english.jpg](https://commons.wikimedia.org/wiki/File:Books_about_autism_-_french_and_english.jpg) | Tsaag Valren | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [adoption-pile.jpg](https://commons.wikimedia.org/wiki/File:Selected_Adoption_Titles.jpg) | Severance74 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [kashmir-pile.jpg](https://commons.wikimedia.org/wiki/File:Pile_of_books_on_Kashmir.jpg) | DiplomatTesterMan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [design-careers.jpg](https://commons.wikimedia.org/wiki/File:HK_292_Tai_Po_Road_%E8%96%A9%E5%87%A1%E7%B4%8D%E8%97%9D%E8%A1%93%E8%A8%AD%E8%A8%88%E5%AD%B8%E9%99%A2_SCAD_Library_bookbacks_28_English_April-2012.JPG) | Sasa 38300 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [fantasy-flash.jpg](https://commons.wikimedia.org/wiki/File:My_Bookshelf..._(6150309632).jpg) | Catherine from Australia | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [ancient-philosophy.jpg](https://commons.wikimedia.org/wiki/File:Part_of_a_bookshelf_containing_books_about_ancient_philosophy_(1).jpg) | Roman Eisele | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [history-desk.jpg](https://commons.wikimedia.org/wiki/File:A_day_in_history_160926-F-RN654-013.jpg) | Airman 1st Class Gabrielle Spradling | Public domain |
| [winnington.jpg](https://commons.wikimedia.org/wiki/File:Alan_Winnington_books.jpg) | The History Wizard of Cambridge | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [reading-lamp.jpg](https://commons.wikimedia.org/wiki/File:Books_in_stack_with_lamps_(Unsplash).jpg) | chuttersnap | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [sidewalk.jpg](https://commons.wikimedia.org/wiki/File:Books_on_the_Sidewalk_(29316184780).jpg) | Paul Sableman | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [cancionero.jpg](https://commons.wikimedia.org/wiki/File:Cancionero_folkl%C3%B3rico_de_M%C3%A9xico.jpg) | Jordi Martínez Martínez | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [screen.jpg](https://commons.wikimedia.org/wiki/File:Book_algue_(4180091499).jpg) | mollybob | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) |
| [design-shelf.jpg](https://commons.wikimedia.org/wiki/File:HK_292_Tai_Po_Road_%E8%96%A9%E5%87%A1%E7%B4%8D%E8%97%9D%E8%A1%93%E8%A8%AD%E8%A8%88%E5%AD%B8%E9%99%A2_SCAD_Library_bookbacks_06_English_April-2012.JPG) | Sasa 38300 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [animation-shelf.jpg](https://commons.wikimedia.org/wiki/File:HK_292_Tai_Po_Road_%E8%96%A9%E5%87%A1%E7%B4%8D%E8%97%9D%E8%A1%93%E8%A8%AD%E8%A8%88%E5%AD%B8%E9%99%A2_SCAD_Library_bookbacks_23_English_April-2012.JPG) | Sasa 38300 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [graphics-shelf.jpg](https://commons.wikimedia.org/wiki/File:HK_292_Tai_Po_Road_%E8%96%A9%E5%87%A1%E7%B4%8D%E8%97%9D%E8%A1%93%E8%A8%AD%E8%A8%88%E5%AD%B8%E9%99%A2_SCAD_Library_bookbacks_26_English_April-2012.JPG) | Sasa 38300 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [irish-stack.jpg](https://commons.wikimedia.org/wiki/File:IrishTsundoku.jpg) | IrishKTMRider | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [german-shelf.jpg](https://commons.wikimedia.org/wiki/File:Part_of_a_bookshelf_with_mixed_books,_mostly_in_German_(1).jpg) | Roman Eisele | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [sami-library.jpg](https://commons.wikimedia.org/wiki/File:S%C3%A1mi-language-bookshelf-Iso_Omena_Library_20240205_115939.jpg) | Kimberli Mäkäräinen | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [vietnamese-shelf.jpg](https://commons.wikimedia.org/wiki/File:T%E1%BB%A7_s%C3%A1ch_c%C3%A1_nh%C3%A2n_c%E1%BB%A7a_t%C3%B4i_(My_private_bookshelf).jpg) | Văn Hóa Làng Xã VN | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [french-bookstall.jpg](https://commons.wikimedia.org/wiki/File:Livres_(3561650503).jpg) | Sharon Mollerus | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [french-glass.jpg](https://commons.wikimedia.org/wiki/File:Beynost_(Ain,_France)_-_oct_2017_-_bo%C3%AEte_%C3%A0_livres.JPG) | Benoît Prieur | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [french-childrens.jpg](https://commons.wikimedia.org/wiki/File:Bo%C3%AEte_%C3%A0_livres_(Beynost)_-_int%C3%A9rieur.jpg) | Benoît Prieur | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

| Photo | Author | Licence | Use |
|---|---|---|---|
| [Annexe de la bibliothèque du Palais du Luxembourg (Documents diplomatiques).jpg](https://commons.wikimedia.org/wiki/File:Annexe_de_la_biblioth%C3%A8que_du_Palais_du_Luxembourg_%28Documents_diplomatiques%29.jpg) | Tangopaso | Public domain | test |
| [Books at the bookstore.jpg](https://commons.wikimedia.org/wiki/File:Books_at_the_bookstore.jpg) | MarkBuckawicki | CC0 | training |
| [Borders Book Store in Queensbay Mall, Penang (9).jpg](https://commons.wikimedia.org/wiki/File:Borders_Book_Store_in_Queensbay_Mall,_Penang_%289%29.jpg) | Bindydad123 | CC BY-SA 4.0 | training |
| [Leroy Merlin à Massy le 9 avril 2017 - 55.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_55.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [Books of Costa Rica.jpg](https://commons.wikimedia.org/wiki/File:Books_of_Costa_Rica.jpg) | Rodtico21 | CC BY-SA 4.0 | training |
| ["Tocando el piano" (Playing the piano).jpg](https://commons.wikimedia.org/wiki/File:%22Tocando_el_piano%22_%28Playing_the_piano%29.jpg) | Pablo from Granada, España | CC BY-SA 2.0 | training |
| [ENG Oxford Broad Street 016.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Broad_Street_016.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [Egeln, die Wasserburg, Museum, Bücherregal.jpg](https://commons.wikimedia.org/wiki/File:Egeln,_die_Wasserburg,_Museum,_B%C3%BCcherregal.jpg) | Dguendel | CC BY 4.0 | training |
| [Bart’s Books bookstore in Ojai, California .jpeg](https://commons.wikimedia.org/wiki/File:Bart%E2%80%99s_Books_bookstore_in_Ojai,_California_.jpeg) | Sarahmirk | CC BY-SA 4.0 | training |
| [L0944 - Château de Selles-sur-Cher.jpg](https://commons.wikimedia.org/wiki/File:L0944_-_Ch%C3%A2teau_de_Selles-sur-Cher.jpg) | Lomita | CC BY-SA 4.0 | training |
| [Buecherregal Frankfurter Buchmesse.jpg](https://commons.wikimedia.org/wiki/File:Buecherregal_Frankfurter_Buchmesse.jpg) | Immanuel Giel | CC BY-SA 4.0 | test |
| [BiblioDebout .jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_.jpg) | Calimaq | CC BY-SA 3.0 | training |
| [03 Shakespeare and Company.jpg](https://commons.wikimedia.org/wiki/File:03_Shakespeare_and_Company.jpg) | gadl | CC BY-SA 2.0 | training |
| [Biblioteca Mairano.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Mairano.jpg) | Alessandro Cazzoletti | CC BY-SA 4.0 | training |
| [Biblioteca di santa maria novella, interno 03.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_di_santa_maria_novella,_interno_03.jpg) | Sailko | CC BY 3.0 | training |
| [Charleroi - librairie Fafouille - 01.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_librairie_Fafouille_-_01.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 07.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_07.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Bucksburn Library.jpg](https://commons.wikimedia.org/wiki/File:Bucksburn_Library.jpg) | Aberdeen Library Service | CC BY-SA 4.0 | training |
| [Biblioteca fabroniana, sala degli scaffali 06.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_fabroniana,_sala_degli_scaffali_06.jpg) | Sailko | CC BY 3.0 | training |
| [Archivio di stato di siena, interno 03.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_siena,_interno_03.jpg) | Sailko | CC BY 3.0 | training |
| [Galerie d'apparat, bibliothèque.JPG](https://commons.wikimedia.org/wiki/File:Galerie_d%27apparat,_biblioth%C3%A8que.JPG) | Pierre Sénard | CC BY-SA 3.0 | test |
| [Boeken Kringloop Woerden 03.JPG](https://commons.wikimedia.org/wiki/File:Boeken_Kringloop_Woerden_03.JPG) | Onderwijsgek | CC BY-SA 3.0 | training |
| [Boeken Kringloop Woerden 02.JPG](https://commons.wikimedia.org/wiki/File:Boeken_Kringloop_Woerden_02.JPG) | Onderwijsgek | CC BY-SA 3.0 | training |
| [Arraes (1) (11423066036).jpg](https://commons.wikimedia.org/wiki/File:Arraes_%281%29_%2811423066036%29.jpg) | governadoreduardocampos | CC BY-SA 2.0 | training |
| [Biblioteca Hospital de San Pedro de Alcántara.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Hospital_de_San_Pedro_de_Alc%C3%A1ntara.jpg) | Mentxuwiki | CC BY-SA 4.0 | training |
| [Public bookcases Bastia (2).jpg](https://commons.wikimedia.org/wiki/File:Public_bookcases_Bastia_%282%29.jpg) | Christelle Molinié | CC BY-SA 4.0 | training |
| [DSCN1300.JPG](https://commons.wikimedia.org/wiki/File:DSCN1300.JPG) | Fantafluflu | CC BY-SA 3.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 002.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_002.JPG) | Moonik | CC BY-SA 3.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 08.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_08.jpg) | Sailko | CC BY-SA 4.0 | training |
| [ENG Woodstock Blenheim Palace 116.jpg](https://commons.wikimedia.org/wiki/File:ENG_Woodstock_Blenheim_Palace_116.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [1928-05-22 ESTAMPA P08.jpg](https://commons.wikimedia.org/wiki/File:1928-05-22_ESTAMPA_P08.jpg) | Unknown authorUnknown author | Public domain | test |
| [BookTok section at a Target store in Orlando, Florida.jpg](https://commons.wikimedia.org/wiki/File:BookTok_section_at_a_Target_store_in_Orlando,_Florida.jpg) | Nielsoncaetanosalmeron | CC BY 4.0 | training |
| [Bibliothèque de Louis XIV.jpg](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_de_Louis_XIV.jpg) | Dudule91 | CC BY-SA 3.0 | training |
| [Bibioteke lives e walon.jpg](https://commons.wikimedia.org/wiki/File:Bibioteke_lives_e_walon.jpg) | Lucyin | CC BY-SA 4.0 | training |
| [Strasbourg-Médiathèque André-Malraux-Salle du Patrimoine (2).jpg](https://commons.wikimedia.org/wiki/File:Strasbourg-M%C3%A9diath%C3%A8que_Andr%C3%A9-Malraux-Salle_du_Patrimoine_%282%29.jpg) | Ji-Elle | CC BY-SA 4.0 | training |
| [Biblioteca del Museo Mitre.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_del_Museo_Mitre.jpg) | Secretaría de Cultura | CC BY-SA 2.0 | training |
| [Bücherschrank, Rathaus Bad Hönningen-075734.jpg](https://commons.wikimedia.org/wiki/File:B%C3%BCcherschrank,_Rathaus_Bad_H%C3%B6nningen-075734.jpg) | Raimond Spekking | CC BY-SA 4.0 | training |
| [Biblioteca forteguerriana, primo piano, saletta 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_saletta_02.jpg) | Sailko | CC BY 3.0 | training |
| [Annexe de la bibliothèque du Palais du Luxembourg (Oeuvres de Victor Hugo).jpg](https://commons.wikimedia.org/wiki/File:Annexe_de_la_biblioth%C3%A8que_du_Palais_du_Luxembourg_%28Oeuvres_de_Victor_Hugo%29.jpg) | Tangopaso | Public domain | training |
| [Photo collection mickey parade.jpg](https://commons.wikimedia.org/wiki/File:Photo_collection_mickey_parade.jpg) | Laurentfantome | CC BY-SA 4.0 | training |
| [Ernst Jünger 7.jpg](https://commons.wikimedia.org/wiki/File:Ernst_J%C3%BCnger_7.jpg) | Richard Mayer | CC BY-SA 3.0 | test |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 05.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_05.jpg) | Sailko | CC BY-SA 4.0 | training |
| [Books in a bookshop at Paris - 2020- 01-17.jpg](https://commons.wikimedia.org/wiki/File:Books_in_a_bookshop_at_Paris_-_2020-_01-17.jpg) | Bretwa | CC BY-SA 4.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 04.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_04.jpg) | Sailko | CC BY-SA 4.0 | training |
| [Books in a bookshop - Charing Cross Road, London (6433244361).jpg](https://commons.wikimedia.org/wiki/File:Books_in_a_bookshop_-_Charing_Cross_Road,_London_%286433244361%29.jpg) | Elliott Brown from Birmingham, United Kingdom | CC BY 2.0 | training |
| [Saint-Agrève - camping Riou-la-Selle - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Saint-Agr%C3%A8ve_-_camping_Riou-la-Selle_-_bo%C3%AEte_%C3%A0_livres.jpg) | Mireille | CC BY-SA 4.0 | training |
| [A. M. Qattan Foundation.jpg](https://commons.wikimedia.org/wiki/File:A._M._Qattan_Foundation.jpg) | Aseel Samer Tamimi | CC BY-SA 4.0 | training |
| [2019-12-23 16-49-14 bibliotheque-palettes.jpg](https://commons.wikimedia.org/wiki/File:2019-12-23_16-49-14_bibliotheque-palettes.jpg) | Thomas Bresson | CC BY 4.0 | training |
| [Biblioteca forteguerriana, piano terra, 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_piano_terra,_02.jpg) | Sailko | CC BY 3.0 | training |
| [Palais-Royal - Conseil d’État - 05.jpg](https://commons.wikimedia.org/wiki/File:Palais-Royal_-_Conseil_d%E2%80%99%C3%89tat_-_05.jpg) | Sukkoria | CC BY-SA 4.0 | training |
| [Cabot 2.JPG](https://commons.wikimedia.org/wiki/File:Cabot_2.JPG) | Unknown authorUnknown author | Public domain | test |
| [Liburu apalak 01.JPG](https://commons.wikimedia.org/wiki/File:Liburu_apalak_01.JPG) | Joxemai | CC BY-SA 4.0 | training |
| [Book Cafe, Vientiane.jpg](https://commons.wikimedia.org/wiki/File:Book_Cafe,_Vientiane.jpg) | Mx. Granger | CC0 | training |
| [Le Barcarès - Bibliothèque 2.jpg](https://commons.wikimedia.org/wiki/File:Le_Barcar%C3%A8s_-_Biblioth%C3%A8que_2.jpg) | Fabricio Cardenas | CC BY-SA 3.0 | training |
| [Different bookbinding.JPG](https://commons.wikimedia.org/wiki/File:Different_bookbinding.JPG) | Kumkum | CC0 | training |
| [Dülmen, Kirchspiel, St.-Jakobus-Kirche -- 2015 -- 5587.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Kirchspiel,_St.-Jakobus-Kirche_--_2015_--_5587.jpg) | Dietmar Rabich | CC BY-SA 4.0 | training |
| [Archive volumes (40161508685).jpg](https://commons.wikimedia.org/wiki/File:Archive_volumes_%2840161508685%29.jpg) | Luke McKernan | CC BY-SA 2.0 | training |
| [Bunde - Weenerstraße - Bunder Mühle in 01 ies.jpg](https://commons.wikimedia.org/wiki/File:Bunde_-_Weenerstra%C3%9Fe_-_Bunder_M%C3%BChle_in_01_ies.jpg) | Frank Vincentz | CC BY-SA 3.0 | training |
| [Boekenrek G tot en met D.jpg](https://commons.wikimedia.org/wiki/File:Boekenrek_G_tot_en_met_D.jpg) | Joel.clippeleyr | CC BY-SA 4.0 | training |
| [Bibliodebout 55 mars deboutheque Paris.jpg](https://commons.wikimedia.org/wiki/File:Bibliodebout_55_mars_deboutheque_Paris.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 005.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_005.JPG) | Moonik | CC BY-SA 3.0 | test |
| [Château de Versailles, petit appartement de la reine, 1er étage, bibliothèque, élévation 1.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Versailles,_petit_appartement_de_la_reine,_1er_%C3%A9tage,_biblioth%C3%A8que,_%C3%A9l%C3%A9vation_1.jpg) | Coyau | CC BY-SA 3.0 | training |
| [Tule Lake Relocation Center, Newell, California. Four little evacuees from Sacramento, California, . . . - NARA - 538215.jpg](https://commons.wikimedia.org/wiki/File:Tule_Lake_Relocation_Center,_Newell,_California._Four_little_evacuees_from_Sacramento,_California,_._._._-_NARA_-_538215.jpg) | Francis Stewart | Public domain | training |
| [Gretl Braun at Heinrich Hoffmann's studio - late 30s - 1 of 4 (242-EB-1-26B).jpg](https://commons.wikimedia.org/wiki/File:Gretl_Braun_at_Heinrich_Hoffmann%27s_studio_-_late_30s_-_1_of_4_%28242-EB-1-26B%29.jpg) | Unknown authorUnknown author | Public domain | training |
| [ENG Oxford Brookes Campus 083.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Brookes_Campus_083.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [L'espace adulte.JPG](https://commons.wikimedia.org/wiki/File:L%27espace_adulte.JPG) | Bib1acontribution | CC BY-SA 3.0 | training |
| [Books acts as window to our past and inspire our future.jpg](https://commons.wikimedia.org/wiki/File:Books_acts_as_window_to_our_past_and_inspire_our_future.jpg) | Shitija naik | CC BY-SA 4.0 | training |
| [Comicteca.jpg](https://commons.wikimedia.org/wiki/File:Comicteca.jpg) | Publicacoruna | CC BY-SA 4.0 | training |
| [105, Taiwan, 台北市松山區介壽里 - panoramio.jpg](https://commons.wikimedia.org/wiki/File:105,_Taiwan,_%E5%8F%B0%E5%8C%97%E5%B8%82%E6%9D%BE%E5%B1%B1%E5%8D%80%E4%BB%8B%E5%A3%BD%E9%87%8C_-_panoramio.jpg) | cm317 | CC BY-SA 3.0 | training |
| [Biblioteca di santa maria novella, interno 01.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_di_santa_maria_novella,_interno_01.jpg) | Sailko | CC BY 3.0 | training |
| [Une étagères de livres dont l'encyclopédie Universalis - Hôtel Les Nomades (Beaune).jpg](https://commons.wikimedia.org/wiki/File:Une_%C3%A9tag%C3%A8res_de_livres_dont_l%27encyclop%C3%A9die_Universalis_-_H%C3%B4tel_Les_Nomades_%28Beaune%29.jpg) | Benoît Prieur | CC0 | test |
| [Interior of the museum-library in the Opéra Garnier (02).jpg](https://commons.wikimedia.org/wiki/File:Interior_of_the_museum-library_in_the_Op%C3%A9ra_Garnier_%2802%29.jpg) | Neoclassicism Enthusiast | CC BY-SA 4.0 | training |
| [Books on shelves IMG 8423.jpg](https://commons.wikimedia.org/wiki/File:Books_on_shelves_IMG_8423.jpg) | Glossyqueen | CC BY-SA 4.0 | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 06.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_06.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Jmh2o - ma bibliothèque des ouvrages consacrés à l'histoire locale et le patrimoine de Charleroi - 01.jpg](https://commons.wikimedia.org/wiki/File:Jmh2o_-_ma_biblioth%C3%A8que_des_ouvrages_consacr%C3%A9s_%C3%A0_l%27histoire_locale_et_le_patrimoine_de_Charleroi_-_01.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Heiligengrabe, Kloster Stift zum Heiligengrabe, Abtei, Konferenzraum -- 2017 -- 7061-7.jpg](https://commons.wikimedia.org/wiki/File:Heiligengrabe,_Kloster_Stift_zum_Heiligengrabe,_Abtei,_Konferenzraum_--_2017_--_7061-7.jpg) | Dietmar Rabich | CC BY-SA 4.0 | training |
| [BiblioDebout 2.jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_2.jpg) | Calimaq | CC BY-SA 3.0 | training |
| [Jaligny-sur-Besbre - Route de Lapalisse - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Jaligny-sur-Besbre_-_Route_de_Lapalisse_-_bo%C3%AEte_%C3%A0_livres.jpg) | Arzhela | CC BY-SA 4.0 | training |
| [Asser-serie UB Leiden.jpg](https://commons.wikimedia.org/wiki/File:Asser-serie_UB_Leiden.jpg) | JorisEnter | CC BY-SA 4.0 | training |
| [Alaje Paul Pic.jpg](https://commons.wikimedia.org/wiki/File:Alaje_Paul_Pic.jpg) | Oluwapelumithecompere | CC0 | training |
| [ENG Oxford Brookes Campus 181.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Brookes_Campus_181.jpg) | -wuppertaler | CC BY-SA 4.0 | test |
| [ATC Library.JPG](https://commons.wikimedia.org/wiki/File:ATC_Library.JPG) | Narek75 | CC BY-SA 4.0 | training |
| [Liburu apalak 02.JPG](https://commons.wikimedia.org/wiki/File:Liburu_apalak_02.JPG) | Joxemai | CC BY-SA 4.0 | training |
| [Piladelibros.JPG](https://commons.wikimedia.org/wiki/File:Piladelibros.JPG) | Aleposta | CC BY-SA 4.0 | training |
| [Palais-Royal - Conseil d’État - 13.jpg](https://commons.wikimedia.org/wiki/File:Palais-Royal_-_Conseil_d%E2%80%99%C3%89tat_-_13.jpg) | Sukkoria | CC BY-SA 4.0 | training |
| [Deichman Bjørvika, Oslo - 53131658401.jpg](https://commons.wikimedia.org/wiki/File:Deichman_Bj%C3%B8rvika,_Oslo_-_53131658401.jpg) | charlotte henard | CC BY-SA 2.0 | training |
| [Archive shelves (41054237191).jpg](https://commons.wikimedia.org/wiki/File:Archive_shelves_%2841054237191%29.jpg) | Luke McKernan | CC BY-SA 2.0 | training |
| [Archivio di stato di siena, interno 05.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_siena,_interno_05.jpg) | Sailko | CC BY 3.0 | training |
| [Bookshop interior by night (30248939176).jpg](https://commons.wikimedia.org/wiki/File:Bookshop_interior_by_night_%2830248939176%29.jpg) | James Petts from London, England | CC BY-SA 2.0 | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (03).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2803%29.jpg) | © 1971markus | CC BY-SA 4.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 07.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_07.jpg) | Sailko | CC BY-SA 4.0 | test |
| [Avenida 1ra, Hotel Sierra Maestra, szobabelső. Fortepan 61467.jpg](https://commons.wikimedia.org/wiki/File:Avenida_1ra,_Hotel_Sierra_Maestra,_szobabels%C5%91._Fortepan_61467.jpg) | FOTO:Fortepan — ID 61467: Adományozó/Donor: Mészáros Zoltán. | CC BY-SA 3.0 | training |
| [Centre de documentation CFPCI.JPG](https://commons.wikimedia.org/wiki/File:Centre_de_documentation_CFPCI.JPG) | Jacques Le Letty | CC BY-SA 4.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 01.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_01.jpg) | Sailko | CC BY-SA 4.0 | training |
| [Gehäus von H.-P.Haack 13. Nov. 2009.JPG](https://commons.wikimedia.org/wiki/File:Geh%C3%A4us_von_H.-P.Haack_13._Nov._2009.JPG) | Foto © H.-P.Haack Wohnstil: Verzicht auf Unnötiges. | CC BY 3.0 | training |
| [Bookstore Rockport Essex county.jpg](https://commons.wikimedia.org/wiki/File:Bookstore_Rockport_Essex_county.jpg) | Deborah A. Parks | Public domain | training |
| [Comics tlv stoors 102.JPG](https://commons.wikimedia.org/wiki/File:Comics_tlv_stoors_102.JPG) | Talmoryair | CC BY-SA 3.0 | training |
| [Library of American Studies, Royal Library of Belgium, Brussels, 2013.jpg](https://commons.wikimedia.org/wiki/File:Library_of_American_Studies,_Royal_Library_of_Belgium,_Brussels,_2013.jpg) | DimiTalen | CC0 | training |
| [Sede Jefferson Market de la NYPL 02.jpg](https://commons.wikimedia.org/wiki/File:Sede_Jefferson_Market_de_la_NYPL_02.jpg) | Alequihdez | CC BY-SA 4.0 | training |
| [Bücherregal.jpg](https://commons.wikimedia.org/wiki/File:B%C3%BCcherregal.jpg) | Ab2505 | CC BY-SA 4.0 | training |
| [Biblioteca Pública del Estado en Santa Cruz de Tenerife 6.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_del_Estado_en_Santa_Cruz_de_Tenerife_6.jpg) | Mentxuwiki | CC BY-SA 4.0 | test |
| [Cergy - centre commercial des 3 fontaines - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Cergy_-_centre_commercial_des_3_fontaines_-_bo%C3%AEte_%C3%A0_livres.jpg) | Christophe Godart | CC BY-SA 4.0 | training |
| [American Library Association - ALA - European - English, German - A corner in the library, Canadian Soldiers College, Seaford, Sussex, England - NARA - 20801486.jpg](https://commons.wikimedia.org/wiki/File:American_Library_Association_-_ALA_-_European_-_English,_German_-_A_corner_in_the_library,_Canadian_Soldiers_College,_Seaford,_Sussex,_England_-_NARA_-_20801486.jpg) | Unknown authorUnknown author or not provided | Public domain | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 06.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_06.jpg) | Sailko | CC BY 3.0 | training |
| [Academy Pauliner Kirche Bücher.JPG](https://commons.wikimedia.org/wiki/File:Academy_Pauliner_Kirche_B%C3%BCcher.JPG) | Michail Jungierek | CC BY-SA 3.0 | training |
| [Biblioteca Pietro Thouar 01.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_Pietro_Thouar_01.JPG) | sailko | CC BY 2.5 | training |
| [Book shop (34894342202).jpg](https://commons.wikimedia.org/wiki/File:Book_shop_%2834894342202%29.jpg) | Alex Liivet from Chester, United Kingdom | CC0 | training |
| [Boekenkast School.JPG](https://commons.wikimedia.org/wiki/File:Boekenkast_School.JPG) | Onderwijsgek | CC BY-SA 3.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 003.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_003.JPG) | Moonik | CC BY-SA 3.0 | training |
| [AndereBibliothek.JPG](https://commons.wikimedia.org/wiki/File:AndereBibliothek.JPG) | Amras wi at German Wikipedia | Public domain | training |
| [Elia Kazan NYWTS.jpg](https://commons.wikimedia.org/wiki/File:Elia_Kazan_NYWTS.jpg) | New York World-Telegram and the Sun staff photographer: Kavallines, James, photographer. | Public domain | test |
| [Biblioteca Pública del Estado en Santa Cruz de Tenerife 5.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_del_Estado_en_Santa_Cruz_de_Tenerife_5.jpg) | Mentxuwiki | CC BY-SA 4.0 | training |
| [Leroy Merlin à Massy le 9 avril 2017 - 44.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_44.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [Biblioteca forteguerriana, piano terra, 08.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_piano_terra,_08.jpg) | Sailko | CC BY 3.0 | training |
| [Adnotationes et Meditationes in Evangelia -This, ie catalogued C183b3(3), is the third text bound in this volume of 4 texts. The others are 1. The book of common prayer, Cambridge, 1629; 2. - Spine (c183b3).jpg](https://commons.wikimedia.org/wiki/File:Adnotationes_et_Meditationes_in_Evangelia_-This,_ie_catalogued_C183b3%283%29,_is_the_third_text_bound_in_this_volume_of_4_texts._The_others_are_1._The_book_of_common_prayer,_Cambridge,_1629;_2._-_Spine_%28c183b3%29.jpg) | Ruette, Mace | CC0 | training |
| [15. Bookstore (12623840823).jpg](https://commons.wikimedia.org/wiki/File:15._Bookstore_%2812623840823%29.jpg) | spurekar | CC BY 2.0 | training |
| [Archivio di stato di siena, interno 04.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_siena,_interno_04.jpg) | Sailko | CC BY 3.0 | training |
| [Heaps of books (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Heaps_of_books_%28Unsplash%29.jpg) | Cristina Gottardi cristina_gottardi | CC0 | training |
| [ABCED.jpg](https://commons.wikimedia.org/wiki/File:ABCED.jpg) | Paul Soulellis | CC BY-SA 3.0 | training |
| [A Paraphrase with short and useful notes on the Books of the Old Testament ... By Thomas Pyle. -With the text.---London - John Wyat, 1717-25. ----A Paraphrase with short and useful notes on - Spines, low resolution (218e8-9).jpg](https://commons.wikimedia.org/wiki/File:A_Paraphrase_with_short_and_useful_notes_on_the_Books_of_the_Old_Testament_..._By_Thomas_Pyle._-With_the_text.---London_-_John_Wyat,_1717-25._----A_Paraphrase_with_short_and_useful_notes_on_-_Spines,_low_resolution_%28218e8-9%29.jpg) | Unspecified | CC0 | training |
| [Les 7 Lieux, médiathèque à Bayeux (46593141734).jpg](https://commons.wikimedia.org/wiki/File:Les_7_Lieux,_m%C3%A9diath%C3%A8que_%C3%A0_Bayeux_%2846593141734%29.jpg) | ActuaLitté | CC BY-SA 2.0 | test |
| [Tragic Life Stories.jpg](https://commons.wikimedia.org/wiki/File:Tragic_Life_Stories.jpg) | Rcawsey | Public domain | training |
| [Strasbourg-Médiathèque André-Malraux-Table de la salle du Patrimoine (1).jpg](https://commons.wikimedia.org/wiki/File:Strasbourg-M%C3%A9diath%C3%A8que_Andr%C3%A9-Malraux-Table_de_la_salle_du_Patrimoine_%281%29.jpg) | Ji-Elle | CC BY-SA 4.0 | training |
| [Charleroi - Hôtel des Postes - intérieur - 01.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_H%C3%B4tel_des_Postes_-_int%C3%A9rieur_-_01.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Books on Notenbohm Zaal.jpg](https://commons.wikimedia.org/wiki/File:Books_on_Notenbohm_Zaal.jpg) | Missmarettaphotography | CC BY-SA 4.0 | training |
| [Bibliothèque du palais de l'Élysée.jpg](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_du_palais_de_l%27%C3%89lys%C3%A9e.jpg) | Tangopaso | Public domain | training |
| [Compiègne - palais, musée du Second Empire 26.jpg](https://commons.wikimedia.org/wiki/File:Compi%C3%A8gne_-_palais,_mus%C3%A9e_du_Second_Empire_26.jpg) | Fab5669 | CC BY-SA 4.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 004.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_004.JPG) | Moonik | CC BY-SA 3.0 | training |
| [Chartres - Médiathèque l'Apostrophe - 20230115 (2).jpg](https://commons.wikimedia.org/wiki/File:Chartres_-_M%C3%A9diath%C3%A8que_l%27Apostrophe_-_20230115_%282%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Biblioteca fabroniana, sala degli scaffali 03.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_fabroniana,_sala_degli_scaffali_03.jpg) | Sailko | CC BY 3.0 | training |
| [Guillaume Erner.jpg](https://commons.wikimedia.org/wiki/File:Guillaume_Erner.jpg) | JasonLeLion | CC BY-SA 4.0 | test |
| [Buchmagazin der Bayerischen Staatsbibliothek (05).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2805%29.jpg) | © 1971markus | CC BY-SA 4.0 | training |
| [2019-12-24 11-14-44 meuble-palettes.jpg](https://commons.wikimedia.org/wiki/File:2019-12-24_11-14-44_meuble-palettes.jpg) | Thomas Bresson | CC BY 4.0 | training |
| [Strasbourg-Médiathèque André-Malraux-Table de la salle du Patrimoine (2).jpg](https://commons.wikimedia.org/wiki/File:Strasbourg-M%C3%A9diath%C3%A8que_Andr%C3%A9-Malraux-Table_de_la_salle_du_Patrimoine_%282%29.jpg) | Ji-Elle | CC BY-SA 4.0 | training |
| [The Library (7149109757).jpg](https://commons.wikimedia.org/wiki/File:The_Library_%287149109757%29.jpg) | xlibber | CC BY 2.0 | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 03.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_03.jpg) | Sailko | CC BY 3.0 | training |
| [American Library Association - ALA - European - French - A.L.A. books in Paris Headquarters - NARA - 20801594.jpg](https://commons.wikimedia.org/wiki/File:American_Library_Association_-_ALA_-_European_-_French_-_A.L.A._books_in_Paris_Headquarters_-_NARA_-_20801594.jpg) | Unknown authorUnknown author or not provided | Public domain | training |
| [Madrid - Barrio de Malasaña 18.jpg](https://commons.wikimedia.org/wiki/File:Madrid_-_Barrio_de_Malasa%C3%B1a_18.jpg) | Zarateman | CC0 | training |
| [Sefarad - Una novela de novelas.jpg](https://commons.wikimedia.org/wiki/File:Sefarad_-_Una_novela_de_novelas.jpg) | Galopax | CC BY-SA 4.0 | training |
| [Antiquariat saint pierre de clages valais.JPG](https://commons.wikimedia.org/wiki/File:Antiquariat_saint_pierre_de_clages_valais.JPG) | Lysippos | CC BY-SA 3.0 | training |
| [20171216 Médiathèque Canet - Sapin 2.jpg](https://commons.wikimedia.org/wiki/File:20171216_M%C3%A9diath%C3%A8que_Canet_-_Sapin_2.jpg) | Médiathèque de Canet-en-Roussillon | CC BY-SA 4.0 | test |
| [GER Ingolstadt Ludwigstraße 012.jpg](https://commons.wikimedia.org/wiki/File:GER_Ingolstadt_Ludwigstra%C3%9Fe_012.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [A Catch 22 Situation (Unsplash).jpg](https://commons.wikimedia.org/wiki/File:A_Catch_22_Situation_%28Unsplash%29.jpg) | Hans Vivek rickyzden | CC0 | training |
| [Leroy Merlin à Massy le 9 avril 2017 - 45.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_45.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [2012-Buecherstand Plaza de Armas anagoria 01.JPG](https://commons.wikimedia.org/wiki/File:2012-Buecherstand_Plaza_de_Armas_anagoria_01.JPG) | Anagoria | CC BY 3.0 | training |
| [Exemplaires de que sais-je.jpg](https://commons.wikimedia.org/wiki/File:Exemplaires_de_que_sais-je.jpg) | Sylvain Machefert, Symac | CC BY-SA 3.0 | training |
| [Logis Claude Huve, intérieur - DSC 0059.JPG](https://commons.wikimedia.org/wiki/File:Logis_Claude_Huve,_int%C3%A9rieur_-_DSC_0059.JPG) | Trizek | CC BY-SA 3.0 | training |
| [0004 ENVT Bibliothèque.JPG](https://commons.wikimedia.org/wiki/File:0004_ENVT_Biblioth%C3%A8que.JPG) | Darreenvt | CC BY-SA 3.0 | training |
| [BDA-Archiv Jahrbuch der kunsthistorischen Sammlung in Wien KHM 02.jpg](https://commons.wikimedia.org/wiki/File:BDA-Archiv_Jahrbuch_der_kunsthistorischen_Sammlung_in_Wien_KHM_02.jpg) | Hubertl | CC BY-SA 4.0 | training |
| [BiblioDebout Paris .jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_Paris_.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [Rayonnages de la bibliothèque du Palais du Luxembourg.jpg](https://commons.wikimedia.org/wiki/File:Rayonnages_de_la_biblioth%C3%A8que_du_Palais_du_Luxembourg.jpg) | Tangopaso | Public domain | test |
| [A mini stories booklets at Book shop in Tuen Mun.jpg](https://commons.wikimedia.org/wiki/File:A_mini_stories_booklets_at_Book_shop_in_Tuen_Mun.jpg) | Peachyeung316 | CC BY-SA 4.0 | training |
| [Comics tlv stoors 110.JPG](https://commons.wikimedia.org/wiki/File:Comics_tlv_stoors_110.JPG) | Talmoryair | CC BY-SA 3.0 | training |
| [E. Summer.jpg](https://commons.wikimedia.org/wiki/File:E._Summer.jpg) | Eric Summer | CC BY-SA 4.0 | training |
| [Biblioteca dj.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_dj.JPG) | Filippodgg | CC BY-SA 4.0 | training |
| [Bookshelf Comics in Gramedia.jpg](https://commons.wikimedia.org/wiki/File:Bookshelf_Comics_in_Gramedia.jpg) | Esther Rossini | CC BY-SA 4.0 | training |
| [Heuss-Haus Erinnerungsraum Werke.jpg](https://commons.wikimedia.org/wiki/File:Heuss-Haus_Erinnerungsraum_Werke.jpg) | Photo: Andreas Praefcke | Public domain | training |
| [Biblioteca moreniana, sala lettura 02.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_moreniana,_sala_lettura_02.JPG) | Sailko | CC BY 3.0 | training |
| [Madrid - Malasaña, Arrebato Libros 1.jpg](https://commons.wikimedia.org/wiki/File:Madrid_-_Malasa%C3%B1a,_Arrebato_Libros_1.jpg) | Zarateman | CC0 | training |
| [Read(y)space.jpg](https://commons.wikimedia.org/wiki/File:Read%28y%29space.jpg) | procsilas | CC BY 2.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 010.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_010.JPG) | Moonik | CC BY-SA 3.0 | test |
| [Archivio di stato di siena, interno 06.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_siena,_interno_06.jpg) | Sailko | CC BY 3.0 | training |
| [Arbeitszimmer des Alexander von Humboldt in Berlin, Oranienburger Str. 67 (Gemälde).jpg](https://commons.wikimedia.org/wiki/File:Arbeitszimmer_des_Alexander_von_Humboldt_in_Berlin,_Oranienburger_Str._67_%28Gem%C3%A4lde%29.jpg) | Eduard Hildebrandt | Public domain | training |
| [ENG Oxford Brookes Campus 182.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Brookes_Campus_182.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [Baby on Tiptoes.jpg](https://commons.wikimedia.org/wiki/File:Baby_on_Tiptoes.jpg) | John Markos O'Neill from San Francisco, California | CC BY-SA 2.0 | training |
| [Daan Jippes in Frankfurt 2009.JPG](https://commons.wikimedia.org/wiki/File:Daan_Jippes_in_Frankfurt_2009.JPG) | Jano Rohleder | CC BY 3.0 | training |
| [Addyman Books 06.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_06.jpg) | Immanuel Giel | CC0 | training |
| [(library) Guayasamin Spanish School, Quito.JPG](https://commons.wikimedia.org/wiki/File:%28library%29_Guayasamin_Spanish_School,_Quito.JPG) | Guayasamin Spanish School | CC BY-SA 4.0 | training |
| [Médiathèque de Canet - Etagères 3.JPG](https://commons.wikimedia.org/wiki/File:M%C3%A9diath%C3%A8que_de_Canet_-_Etag%C3%A8res_3.JPG) | Fabricio Cardenas | CC BY-SA 4.0 | training |
| [Blsf BSCity AntiquariatBurgplatz 080521c.jpg](https://commons.wikimedia.org/wiki/File:Blsf_BSCity_AntiquariatBurgplatz_080521c.jpg) | Blösöf | CC BY-SA 3.0 | training |
| [ASC Leiden - Library - Cape of Good Hope - Appendix to Votes and Proceedings to Parliament - 1883.jpg](https://commons.wikimedia.org/wiki/File:ASC_Leiden_-_Library_-_Cape_of_Good_Hope_-_Appendix_to_Votes_and_Proceedings_to_Parliament_-_1883.jpg) | African Studies Centre Leiden | CC BY-SA 4.0 | test |
| [Library at Notenbohm.jpg](https://commons.wikimedia.org/wiki/File:Library_at_Notenbohm.jpg) | Missmarettaphotography | CC BY-SA 4.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 06.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_06.jpg) | Sailko | CC BY-SA 4.0 | training |
| [Dülmen, St.-Viktor-Kirche, Innenansicht -- 2018 -- 0575.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_St.-Viktor-Kirche,_Innenansicht_--_2018_--_0575.jpg) | Dietmar Rabich | CC BY-SA 4.0 | training |
| [Annecy - library 3.jpg](https://commons.wikimedia.org/wiki/File:Annecy_-_library_3.jpg) | Tiia Monto | CC BY-SA 3.0 | training |
| [FANZINOfanzino.jpg](https://commons.wikimedia.org/wiki/File:FANZINOfanzino.jpg) | La Fanzinothèque | CC BY-SA 4.0 | training |
| [Biblioteca Conarte.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Conarte.jpg) | WendyAvilesR | CC BY-SA 4.0 | training |
| [Biblioteca Universidad de Cádiz - Biblioteca de Humanidades (Estanterías de libre acceso).jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Universidad_de_C%C3%A1diz_-_Biblioteca_de_Humanidades_%28Estanter%C3%ADas_de_libre_acceso%29.jpg) | Biblioteca de la Universidad de Cádiz | CC0 | training |
| [Le Barcarès - Bibliothèque 3.jpg](https://commons.wikimedia.org/wiki/File:Le_Barcar%C3%A8s_-_Biblioth%C3%A8que_3.jpg) | Fabricio Cardenas | CC BY-SA 3.0 | training |
| [Addyman Books 03.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_03.jpg) | Immanuel Giel | CC0 | training |
| [Rayon Grande Guerre dans une librairie.jpg](https://commons.wikimedia.org/wiki/File:Rayon_Grande_Guerre_dans_une_librairie.jpg) | Gentil Hibou | CC BY-SA 4.0 | test |
| [A bibliophile's favourite spot in a shop.jpg](https://commons.wikimedia.org/wiki/File:A_bibliophile%27s_favourite_spot_in_a_shop.jpg) | Zendegibehtar | CC BY-SA 4.0 | training |
| [Centre de documentation de l'InÒc Aquitaine.jpg](https://commons.wikimedia.org/wiki/File:Centre_de_documentation_de_l%27In%C3%92c_Aquitaine.jpg) | InÒc Aquitaine | CC BY-SA 4.0 | training |
| [Martres-Tolosane - Place Henri Dulion - 20220913 (1).jpg](https://commons.wikimedia.org/wiki/File:Martres-Tolosane_-_Place_Henri_Dulion_-_20220913_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Pride & Prejudice Exhibit (6319836375).jpg](https://commons.wikimedia.org/wiki/File:Pride_%26_Prejudice_Exhibit_%286319836375%29.jpg) | Simon Q from United Kingdom | CC BY 2.0 | training |
| [Blsf BSCity AntiquariatBurgplatz 080521g.jpg](https://commons.wikimedia.org/wiki/File:Blsf_BSCity_AntiquariatBurgplatz_080521g.jpg) | Blösöf | CC BY-SA 3.0 | training |
| [Biblioteca Villa Carrara.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_Villa_Carrara.JPG) | Piffe63 | CC BY-SA 3.0 | training |
| [Rainbow Shelfie.jpg](https://commons.wikimedia.org/wiki/File:Rainbow_Shelfie.jpg) | Jon Dowland | CC BY-SA 2.0 | training |
| [Europäisch-Kurzhaar-Kater Nikita 2016-05-29 auf Drucker.jpg](https://commons.wikimedia.org/wiki/File:Europ%C3%A4isch-Kurzhaar-Kater_Nikita_2016-05-29_auf_Drucker.jpg) | Roman Eisele | CC BY-SA 4.0 | training |
| [AKN5674.jpg](https://commons.wikimedia.org/wiki/File:AKN5674.jpg) | पुस्तकांचं गाव | CC BY-SA 4.0 | training |
| [Biblioteca Pública del Estado en Santa Cruz de Tenerife 3.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_del_Estado_en_Santa_Cruz_de_Tenerife_3.jpg) | Mentxuwiki | CC BY-SA 4.0 | test |
| [Chambre du prebytère du curé d'Ars en mars 2022 (armoires).JPG](https://commons.wikimedia.org/wiki/File:Chambre_du_prebyt%C3%A8re_du_cur%C3%A9_d%27Ars_en_mars_2022_%28armoires%29.JPG) | Benoît Prieur | CC0 | training |
| [Leeds Central Library (16681977176).jpg](https://commons.wikimedia.org/wiki/File:Leeds_Central_Library_%2816681977176%29.jpg) | Michael D Beckwith | CC0 | training |
| [Centre national du livre (13381670755).jpg](https://commons.wikimedia.org/wiki/File:Centre_national_du_livre_%2813381670755%29.jpg) | ActuaLitté | CC BY-SA 2.0 | training |
| [Bookshelf at home (556126063).jpg](https://commons.wikimedia.org/wiki/File:Bookshelf_at_home_%28556126063%29.jpg) | Alexandre Dulaunoy from Les Bulles, Chiny, Belgium | CC BY-SA 2.0 | training |
| [Book Corner (5252317895).jpg](https://commons.wikimedia.org/wiki/File:Book_Corner_%285252317895%29.jpg) | cometstarmoon from Madison, Wis., United States of Disregard | CC BY 2.0 | training |
| [Albumes Superlopez.JPG](https://commons.wikimedia.org/wiki/File:Albumes_Superlopez.JPG) | Lobo | CC0 | training |
| [Rainbow Bookshelf.jpg](https://commons.wikimedia.org/wiki/File:Rainbow_Bookshelf.jpg) | Craig Conley from Durham, NC, US | CC BY 2.0 | training |
| [Judges' Lodgings 2014 GLAM 1872 Billiard Room 2674sc.JPG](https://commons.wikimedia.org/wiki/File:Judges%27_Lodgings_2014_GLAM_1872_Billiard_Room_2674sc.JPG) | Photograph by Clem Rutter, Rochester, Kent. (www.clemrutter.net). | CC BY-SA 3.0 | training |
| [Grande salle de Lecture BEP.JPG](https://commons.wikimedia.org/wiki/File:Grande_salle_de_Lecture_BEP.JPG) | Anne Berdeil | CC BY 4.0 | training |
| [Book shelf.jpg](https://commons.wikimedia.org/wiki/File:Book_shelf.jpg) | Bence Damokos | CC BY-SA 3.0 | test |
| [ENG Woodstock Blenheim Palace 056.jpg](https://commons.wikimedia.org/wiki/File:ENG_Woodstock_Blenheim_Palace_056.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [Adult colouring books, W.H. Smith, Enfield.jpg](https://commons.wikimedia.org/wiki/File:Adult_colouring_books,_W.H._Smith,_Enfield.jpg) | Philafrenzy | CC BY-SA 4.0 | training |
| [Books from 18th century1.jpg](https://commons.wikimedia.org/wiki/File:Books_from_18th_century1.jpg) | Missmarettaphotography | CC BY-SA 4.0 | training |
| [Leroy Merlin à Massy le 9 avril 2017 - 49.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_49.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [Account books (40161579285).jpg](https://commons.wikimedia.org/wiki/File:Account_books_%2840161579285%29.jpg) | Luke McKernan | CC BY-SA 2.0 | training |
| [Maison Leon Losseau - bureau biblotheque - coin fenetre.jpg](https://commons.wikimedia.org/wiki/File:Maison_Leon_Losseau_-_bureau_biblotheque_-_coin_fenetre.jpg) | MiguelDeMulder | CC BY 4.0 | training |
| [African Studies Bookshelf.jpg](https://commons.wikimedia.org/wiki/File:African_Studies_Bookshelf.jpg) | FuniHistory | CC BY-SA 4.0 | training |
| [100 tomdyq Babalar sozi jinaq kitaptary.jpg](https://commons.wikimedia.org/wiki/File:100_tomdyq_Babalar_sozi_jinaq_kitaptary.jpg) | Bekbal | CC BY-SA 4.0 | training |
| [Biblioteca de Pacientes del Hospital San Pedro de Alcántara.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_de_Pacientes_del_Hospital_San_Pedro_de_Alc%C3%A1ntara.jpg) | Mentxuwiki | CC BY-SA 4.0 | training |
| [Library interior Wikisource.JPG](https://commons.wikimedia.org/wiki/File:Library_interior_Wikisource.JPG) | 0004_ENVT_Bibliothèque.JPG: Darreenvt derivative work: Theornamentalist (talk) | CC BY-SA 3.0 | test |
| [Saint-Christophe-en-Bourbonnais - rue de la mairie - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Saint-Christophe-en-Bourbonnais_-_rue_de_la_mairie_-_bo%C3%AEte_%C3%A0_livres.jpg) | AnonymousUnknown author | CC BY-SA 4.0 | training |
| [Armoire bibliothèque à six vantaux (Louvre, GME 16266).jpg](https://commons.wikimedia.org/wiki/File:Armoire_biblioth%C3%A8que_%C3%A0_six_vantaux_%28Louvre,_GME_16266%29.jpg) | Tangopaso | Public domain | training |
| [32491-Radebeul-2001-Sauermann-Brück & Sohn Kunstverlag.jpg](https://commons.wikimedia.org/wiki/File:32491-Radebeul-2001-Sauermann-Br%C3%BCck_%26_Sohn_Kunstverlag.jpg) | Brück &amp; Sohn | CC BY-SA 4.0 | training |
| [Addyman Books 05.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_05.jpg) | Immanuel Giel | CC0 | training |
| [Bibliotheque elysée.JPG](https://commons.wikimedia.org/wiki/File:Bibliotheque_elys%C3%A9e.JPG) | Chatsam | CC BY-SA 3.0 | training |
| [Shelves, Chamblin's Bookmine, Jacksonville, FL.jpg](https://commons.wikimedia.org/wiki/File:Shelves,_Chamblin%27s_Bookmine,_Jacksonville,_FL.jpg) | Anthony M. Inswasty | CC BY-SA 4.0 | training |
| [Biblioteca Pietro Thouar 02.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_Pietro_Thouar_02.JPG) | sailko | CC BY 2.5 | training |
| [BiblioDebout.jpeg](https://commons.wikimedia.org/wiki/File:BiblioDebout.jpeg) | Calimaq | CC BY-SA 3.0 | training |
| [Dülmen, St.-Viktor-Kirche, Innenansicht -- 2018 -- 0574.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_St.-Viktor-Kirche,_Innenansicht_--_2018_--_0574.jpg) | Dietmar Rabich | CC BY-SA 4.0 | training |
| [Alte Bibliothek 9206.jpg](https://commons.wikimedia.org/wiki/File:Alte_Bibliothek_9206.jpg) | Fridolin freudenfett | CC BY-SA 4.0 | test |
| [BIBLIOTECA INFINITA.jpg](https://commons.wikimedia.org/wiki/File:BIBLIOTECA_INFINITA.jpg) | Sandra Patricia Rendón | CC BY-SA 4.0 | training |
| [Bookshelf in Bilbao.jpg](https://commons.wikimedia.org/wiki/File:Bookshelf_in_Bilbao.jpg) | Tiia Monto | CC BY-SA 3.0 | training |
| [Biblioteca fabroniana, sala degli scaffali 05.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_fabroniana,_sala_degli_scaffali_05.jpg) | Sailko | CC BY 3.0 | training |
| [Chartres - Librairie l'Esperluète - 20230117 (1).jpg](https://commons.wikimedia.org/wiki/File:Chartres_-_Librairie_l%27Esperlu%C3%A8te_-_20230117_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Daan Jippes in Frankfurt 2009 (cropped).JPG](https://commons.wikimedia.org/wiki/File:Daan_Jippes_in_Frankfurt_2009_%28cropped%29.JPG) | Jano Rohleder | CC BY 3.0 | training |
| [Old books, Madrid, España, 2016 11.JPG](https://commons.wikimedia.org/wiki/File:Old_books,_Madrid,_Espa%C3%B1a,_2016_11.JPG) | Benjamín Núñez González | CC BY-SA 4.0 | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 02.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_02.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Dülmen, Kirchspiel, St.-Jakobus-Kirche -- 2015 -- 5570.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Kirchspiel,_St.-Jakobus-Kirche_--_2015_--_5570.jpg) | Dietmar Rabich | CC BY-SA 4.0 | training |
| [2022-06-26 11-59-29 microbiblio-Roppe.jpg](https://commons.wikimedia.org/wiki/File:2022-06-26_11-59-29_microbiblio-Roppe.jpg) | Thomas Bresson | CC BY 4.0 | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (04).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2804%29.jpg) | © 1971markus | CC BY-SA 4.0 | test |
| [Bibliothèque de l'ancienne école vétérinaire de Toulouse.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_de_l%27ancienne_%C3%A9cole_v%C3%A9t%C3%A9rinaire_de_Toulouse.JPG) | Darreenvt | CC BY-SA 3.0 | training |
| [Biblioteca moreniana, sala lettura 03.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_moreniana,_sala_lettura_03.JPG) | Sailko | CC BY 3.0 | training |
| [Bibliodebout.jpg](https://commons.wikimedia.org/wiki/File:Bibliodebout.jpg) | Calimaq | CC BY-SA 3.0 | training |
| [Château de Versailles, petit appartement de la reine, 1er étage, bibliothèque, élévation 2.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Versailles,_petit_appartement_de_la_reine,_1er_%C3%A9tage,_biblioth%C3%A8que,_%C3%A9l%C3%A9vation_2.jpg) | Coyau | CC BY-SA 3.0 | training |
| [Biblioteca forteguerriana, primo piano, sala gatteschi 11 scaffali.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_gatteschi_11_scaffali.jpg) | Sailko | CC BY 3.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 006.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_006.JPG) | Moonik | CC BY-SA 3.0 | training |
| [Bibliothèque Royale de l'Hôtel de Bourvallais 001.JPG](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_Royale_de_l%27H%C3%B4tel_de_Bourvallais_001.JPG) | Moonik | CC BY-SA 3.0 | training |
| [Chartres - Médiathèque l'Apostrophe - 20230115 (1).jpg](https://commons.wikimedia.org/wiki/File:Chartres_-_M%C3%A9diath%C3%A8que_l%27Apostrophe_-_20230115_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [The Portico Library Main Room Side View.jpg](https://commons.wikimedia.org/wiki/File:The_Portico_Library_Main_Room_Side_View.jpg) | Michael D Beckwith | CC0 | training |
| [Les Frigos-1.jpg](https://commons.wikimedia.org/wiki/File:Les_Frigos-1.jpg) | Prissantenbär (Lion Hirth) | CC BY-SA 3.0 | test |
| [BDA-Archiv Kunstgeschichtliches Jahrbuch der K.K. Central-Commission 01.jpg](https://commons.wikimedia.org/wiki/File:BDA-Archiv_Kunstgeschichtliches_Jahrbuch_der_K.K._Central-Commission_01.jpg) | Hubertl | CC BY-SA 4.0 | training |
| [WMUK Tour of Neville Hall and Wood Memorial Hall 2013-11-06 30.jpg](https://commons.wikimedia.org/wiki/File:WMUK_Tour_of_Neville_Hall_and_Wood_Memorial_Hall_2013-11-06_30.jpg) | Chris McKenna (Thryduulf) | CC BY-SA 3.0 | training |
| [Strasbourg-Médiathèque André-Malraux-Salle du Patrimoine (1).jpg](https://commons.wikimedia.org/wiki/File:Strasbourg-M%C3%A9diath%C3%A8que_Andr%C3%A9-Malraux-Salle_du_Patrimoine_%281%29.jpg) | Ji-Elle | CC BY-SA 4.0 | training |
| [Biblioteca moreniana, sala lettura 01.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_moreniana,_sala_lettura_01.JPG) | Sailko | CC BY 3.0 | training |
| [Rouffach - Rue du 4ème Spahis Marocains - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Rouffach_-_Rue_du_4%C3%A8me_Spahis_Marocains_-_bo%C3%AEte_%C3%A0_livres.jpg) | Koen Rijnsent | CC0 | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (10).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2810%29.jpg) | © 1971markus | CC BY-SA 4.0 | training |
| [BiblioDebout Paris 22 avril fin.jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_Paris_22_avril_fin.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [Bibliothèque du Palais de Justice de Rouen 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_du_Palais_de_Justice_de_Rouen_02.jpg) | Giogo | CC BY-SA 4.0 | training |
| [Bookshelves (21401837240).jpg](https://commons.wikimedia.org/wiki/File:Bookshelves_%2821401837240%29.jpg) | William Warby from London, England | CC BY 2.0 | training |
| [Les livres de la Consulathèque (6829547564).jpg](https://commons.wikimedia.org/wiki/File:Les_livres_de_la_Consulath%C3%A8que_%286829547564%29.jpg) | Consulat de la Boirie | CC BY 2.0 | test |
| [Bavilliers Boîte à livres 03.jpg](https://commons.wikimedia.org/wiki/File:Bavilliers_Bo%C3%AEte_%C3%A0_livres_03.jpg) | GenGavi | CC BY-SA 4.0 | training |
| [The Last Bookstore (16407372187).jpg](https://commons.wikimedia.org/wiki/File:The_Last_Bookstore_%2816407372187%29.jpg) | Akos Kokai | CC BY 2.0 | training |
| [Argentré-du-Plessis - Médiathèque - 20230203 (2).jpg](https://commons.wikimedia.org/wiki/File:Argentr%C3%A9-du-Plessis_-_M%C3%A9diath%C3%A8que_-_20230203_%282%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Ursula von der Leyen & Hugues Kenfack - Toulouse 2023.jpg](https://commons.wikimedia.org/wiki/File:Ursula_von_der_Leyen_%26_Hugues_Kenfack_-_Toulouse_2023.jpg) | Dati Bendo / European Union, 2023 / EC - Audiovisual Service | CC BY 4.0 | training |
| [Walheim - grand rue - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Walheim_-_grand_rue_-_bo%C3%AEte_%C3%A0_livres.jpg) | koburger2006 | CC BY-SA 4.0 | training |
| [Public bookcase Bastia.jpg](https://commons.wikimedia.org/wiki/File:Public_bookcase_Bastia.jpg) | Christelle Molinié | CC BY-SA 4.0 | training |
| [Chateau de Chantilly FRA 011.JPG](https://commons.wikimedia.org/wiki/File:Chateau_de_Chantilly_FRA_011.JPG) | ignis | CC BY-SA 3.0 | training |
| [Books Books and Books.jpg](https://commons.wikimedia.org/wiki/File:Books_Books_and_Books.jpg) | Saiee D. | CC BY-SA 4.0 | training |
| [Biblioteca fabroniana, sala degli scaffali 07.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_fabroniana,_sala_degli_scaffali_07.jpg) | Sailko | CC BY 3.0 | training |
| [La Ferté-Saint-Aubin - château, intérieurs 11.jpg](https://commons.wikimedia.org/wiki/File:La_Fert%C3%A9-Saint-Aubin_-_ch%C3%A2teau,_int%C3%A9rieurs_11.jpg) | Fab5669 | CC BY-SA 4.0 | test |
| [Meuble égyptien du palais du Luxembourg.jpg](https://commons.wikimedia.org/wiki/File:Meuble_%C3%A9gyptien_du_palais_du_Luxembourg.jpg) | Tangopaso | Public domain | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 03.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_03.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [ENG Oxford Broad Street 015.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Broad_Street_015.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [Dervla Murphy at Eland 2.jpg](https://commons.wikimedia.org/wiki/File:Dervla_Murphy_at_Eland_2.jpg) | Barnaby Rogerson, © Eland Books | CC BY 4.0 | training |
| [ASC Leiden - Library - Main table and service desk - 2017.jpg](https://commons.wikimedia.org/wiki/File:ASC_Leiden_-_Library_-_Main_table_and_service_desk_-_2017.jpg) | African Studies Centre Leiden | CC BY-SA 4.0 | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_02.jpg) | Sailko | CC BY 3.0 | training |
| [The King's England volumes.jpg](https://commons.wikimedia.org/wiki/File:The_King%27s_England_volumes.jpg) | Philafrenzy | CC BY-SA 4.0 | training |
| [Biblioteca Correr.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Correr.jpg) | Valeria Lavoro | CC BY-SA 4.0 | training |
| [Andrzej Nowicki (filozof) - biblioteka, fot Ivonna Nowicka.jpg](https://commons.wikimedia.org/wiki/File:Andrzej_Nowicki_%28filozof%29_-_biblioteka,_fot_Ivonna_Nowicka.jpg) | Ivonna Nowicka | CC BY-SA 4.0 | training |
| [Acceso Biblioteca Vasconcelos.jpg](https://commons.wikimedia.org/wiki/File:Acceso_Biblioteca_Vasconcelos.jpg) | WendyAvilesR | CC BY-SA 4.0 | test |
| [Deuxième chambre civile de la Cour de cassation française 2.jpg](https://commons.wikimedia.org/wiki/File:Deuxi%C3%A8me_chambre_civile_de_la_Cour_de_cassation_fran%C3%A7aise_2.jpg) | Éric Messel | CC BY-SA 4.0 | training |
| [Mazères-sur-Salat - Place des Raisins Secs - 20220908 (2).jpg](https://commons.wikimedia.org/wiki/File:Maz%C3%A8res-sur-Salat_-_Place_des_Raisins_Secs_-_20220908_%282%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Maison de George Sand, cabinet de travail au premier étage, bureau et bibliothèque.jpg](https://commons.wikimedia.org/wiki/File:Maison_de_George_Sand,_cabinet_de_travail_au_premier_%C3%A9tage,_bureau_et_biblioth%C3%A8que.jpg) | Eunostos | CC BY-SA 4.0 | training |
| [Bibliodebout Paris 22 avril front.jpg](https://commons.wikimedia.org/wiki/File:Bibliodebout_Paris_22_avril_front.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [E.T.S.I. Caminos, Canales y Puertos, 2016 (10).jpg](https://commons.wikimedia.org/wiki/File:E.T.S.I._Caminos,_Canales_y_Puertos,_2016_%2810%29.jpg) | Draceane | CC BY-SA 4.0 | training |
| [Bibliodebout 51 mars Paris.jpg](https://commons.wikimedia.org/wiki/File:Bibliodebout_51_mars_Paris.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [Chateau Versailles petit appartement Reine supplement de bibliotheque.jpg](https://commons.wikimedia.org/wiki/File:Chateau_Versailles_petit_appartement_Reine_supplement_de_bibliotheque.jpg) | Myrabella | CC BY-SA 3.0 | training |
| [Charleroi - Hôtel des Postes - intérieur - 02.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_H%C3%B4tel_des_Postes_-_int%C3%A9rieur_-_02.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Transparence du Bleu de prusse (6975656147).jpg](https://commons.wikimedia.org/wiki/File:Transparence_du_Bleu_de_prusse_%286975656147%29.jpg) | Consulat de la Boirie | CC BY 2.0 | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (01).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2801%29.jpg) | © 1971markus | CC BY-SA 4.0 | test |
| [OLB-Görlitz-11.JPG](https://commons.wikimedia.org/wiki/File:OLB-G%C3%B6rlitz-11.JPG) | Dr. Bernd Gross | CC BY-SA 3.0 | training |
| [GER Ingolstadt Ludwigstraße 011.jpg](https://commons.wikimedia.org/wiki/File:GER_Ingolstadt_Ludwigstra%C3%9Fe_011.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [ACM OReilly-Rainbow-large-flash.jpg](https://commons.wikimedia.org/wiki/File:ACM_OReilly-Rainbow-large-flash.jpg) | User:Sturmovik | CC BY-SA 3.0 | training |
| [ROC-NCL-AAC Selena Lin's comics tankobon 20171018.jpg](https://commons.wikimedia.org/wiki/File:ROC-NCL-AAC_Selena_Lin%27s_comics_tankobon_20171018.jpg) | Solomon203 | CC BY-SA 4.0 | training |
| [At Manchester 2016 018.jpg](https://commons.wikimedia.org/wiki/File:At_Manchester_2016_018.jpg) | Photograph by Mike Peel (www.mikepeel.net). | CC BY-SA 4.0 | training |
| [Dust Free ! 111 365 (41561605592).jpg](https://commons.wikimedia.org/wiki/File:Dust_Free_!_111_365_%2841561605592%29.jpg) | Amanda Slater from Coventry, West Midlands, UK | CC BY-SA 2.0 | training |
| [Maison Leon Losseau - bureau bibliotheque - collection de livres.jpg](https://commons.wikimedia.org/wiki/File:Maison_Leon_Losseau_-_bureau_bibliotheque_-_collection_de_livres.jpg) | MiguelDeMulder | CC BY-SA 4.0 | training |
| [Saint-Lizier - Intermarché Route de Toulouse - 20201102 (1).jpg](https://commons.wikimedia.org/wiki/File:Saint-Lizier_-_Intermarch%C3%A9_Route_de_Toulouse_-_20201102_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [3.18.16 Min Wage Townhall - NYC (25330416374).jpg](https://commons.wikimedia.org/wiki/File:3.18.16_Min_Wage_Townhall_-_NYC_%2825330416374%29.jpg) | US Department of Labor | CC BY 2.0 | training |
| [Biblioteca forteguerriana, primo piano, sala lungo la facciata 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_lungo_la_facciata_02.jpg) | Sailko | CC BY 3.0 | test |
| [Cabine-bibliothèque, Vira (Ariège).jpg](https://commons.wikimedia.org/wiki/File:Cabine-biblioth%C3%A8que,_Vira_%28Ari%C3%A8ge%29.jpg) | Lucas Destrem | CC BY-SA 4.0 | training |
| [ENG Woodstock Blenheim Palace 055.jpg](https://commons.wikimedia.org/wiki/File:ENG_Woodstock_Blenheim_Palace_055.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [Rainbow Bookshelf 2.jpg](https://commons.wikimedia.org/wiki/File:Rainbow_Bookshelf_2.jpg) | Craig Conley from Durham, NC, US | CC BY 2.0 | training |
| [Biblioteca fabroniana, sala degli scaffali 04.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_fabroniana,_sala_degli_scaffali_04.jpg) | Sailko | CC BY 3.0 | training |
| [Château de Versailles, petit appartement de la reine, 1er étage, bibliothèque, élévation 3.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Versailles,_petit_appartement_de_la_reine,_1er_%C3%A9tage,_biblioth%C3%A8que,_%C3%A9l%C3%A9vation_3.jpg) | Coyau | CC BY-SA 3.0 | training |
| [Chilleurs-aux-Bois - château de Chamerolles, promenade des parfums 42.jpg](https://commons.wikimedia.org/wiki/File:Chilleurs-aux-Bois_-_ch%C3%A2teau_de_Chamerolles,_promenade_des_parfums_42.jpg) | Fab5669 | CC BY-SA 4.0 | training |
| [Biblioteca Pública del Estado en Santa Cruz de Tenerife 8.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_P%C3%BAblica_del_Estado_en_Santa_Cruz_de_Tenerife_8.jpg) | Mentxuwiki | CC BY-SA 4.0 | training |
| [Médiathèque Les 7 lieux, Bayeux (47316568531).jpg](https://commons.wikimedia.org/wiki/File:M%C3%A9diath%C3%A8que_Les_7_lieux,_Bayeux_%2847316568531%29.jpg) | ActuaLitté | CC BY-SA 2.0 | training |
| [Comicstore.JPG](https://commons.wikimedia.org/wiki/File:Comicstore.JPG) | אני (Transferred by Matanya/Original uploaded by Tarkan) | Public domain | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (02).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2802%29.jpg) | © 1971markus | CC BY-SA 4.0 | test |
| [Biblioteca forteguerriana, piano terra, 07.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_piano_terra,_07.jpg) | Sailko | CC BY 3.0 | training |
| [Saint-Hilaire-lez-Cambrai - Cabanalivres.jpg](https://commons.wikimedia.org/wiki/File:Saint-Hilaire-lez-Cambrai_-_Cabanalivres.jpg) | René Hourdry | CC BY-SA 4.0 | training |
| [Austria - Admont Abbey Library - 1403.jpg](https://commons.wikimedia.org/wiki/File:Austria_-_Admont_Abbey_Library_-_1403.jpg) | Jorge Royan | CC BY-SA 3.0 | training |
| [ENVT bibli3.JPG](https://commons.wikimedia.org/wiki/File:ENVT_bibli3.JPG) | Darreenvt | CC BY-SA 3.0 | training |
| [13-11-02-olb-by-RalfR-03.jpg](https://commons.wikimedia.org/wiki/File:13-11-02-olb-by-RalfR-03.jpg) | Ralf Roletschek | CC BY 3.0 | training |
| [Médiathèque de Canet-en-Roussillon - Rayonnages 20160514.jpg](https://commons.wikimedia.org/wiki/File:M%C3%A9diath%C3%A8que_de_Canet-en-Roussillon_-_Rayonnages_20160514.jpg) | Médiathèque de Canet-en-Roussillon | CC BY-SA 4.0 | training |
| [Philippe Delzenne & Gerd Van Loock.jpg](https://commons.wikimedia.org/wiki/File:Philippe_Delzenne_%26_Gerd_Van_Loock.jpg) | Fruitpunchline | CC BY-SA 3.0 | training |
| [Books at a bookshop.jpg](https://commons.wikimedia.org/wiki/File:Books_at_a_bookshop.jpg) | Fredericknoronha | CC BY-SA 4.0 | training |
| [Château de Versailles, appartement du Dauphin, bibliothèque, livres.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Versailles,_appartement_du_Dauphin,_biblioth%C3%A8que,_livres.jpg) | Coyau | CC BY-SA 3.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 02.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_02.jpg) | Sailko | CC BY-SA 4.0 | test |
| [Chartres - Librairie l'Esperluète - 20230116 (1).jpg](https://commons.wikimedia.org/wiki/File:Chartres_-_Librairie_l%27Esperlu%C3%A8te_-_20230116_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Heuss-Haus Arbeitszimmer.jpg](https://commons.wikimedia.org/wiki/File:Heuss-Haus_Arbeitszimmer.jpg) | Photo: Andreas Praefcke | Public domain | training |
| [Frauenkirche DResden 4.jpg](https://commons.wikimedia.org/wiki/File:Frauenkirche_DResden_4.jpg) | Kay Körner, Dresden (Saxony) | CC BY-SA 2.5 | training |
| [Around the Library of Congress in the Fall and Winter of 2024 - 19.jpg](https://commons.wikimedia.org/wiki/File:Around_the_Library_of_Congress_in_the_Fall_and_Winter_of_2024_-_19.jpg) | Library of Congress Life | CC0 | training |
| [Addyman Books 04.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_04.jpg) | Immanuel Giel | CC0 | training |
| [Boeken.jpg](https://commons.wikimedia.org/wiki/File:Boeken.jpg) | Onderwijsgek | CC BY-SA 3.0 | training |
| [Bangalore India Tech books for sale IMG 5261.jpg](https://commons.wikimedia.org/wiki/File:Bangalore_India_Tech_books_for_sale_IMG_5261.jpg) | Victorgrigas | CC BY-SA 3.0 | training |
| [Book Shelf (3251116646).jpg](https://commons.wikimedia.org/wiki/File:Book_Shelf_%283251116646%29.jpg) | mxmstryo | CC BY 2.0 | training |
| [Mi biblioteca- 2014-04-12 07-45.jpg](https://commons.wikimedia.org/wiki/File:Mi_biblioteca-_2014-04-12_07-45.jpg) | User:Artesonic | CC BY-SA 3.0 | training |
| [Liburu apalak 03.JPG](https://commons.wikimedia.org/wiki/File:Liburu_apalak_03.JPG) | Joxemai | CC BY-SA 4.0 | test |
| [Biblioteca di santa maria novella, interno 02.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_di_santa_maria_novella,_interno_02.jpg) | Sailko | CC BY 3.0 | training |
| [Edit-a-thon and Backstage Pass at Museu del Disseny de Barcelona- April 2014 (2).JPG](https://commons.wikimedia.org/wiki/File:Edit-a-thon_and_Backstage_Pass_at_Museu_del_Disseny_de_Barcelona-_April_2014_%282%29.JPG) | Kippelboy | CC BY 3.0 | training |
| [0003 Casa de Santos Dumont.JPG](https://commons.wikimedia.org/wiki/File:0003_Casa_de_Santos_Dumont.JPG) | Eugenio Hansen, OFS | CC BY-SA 3.0 | training |
| [Bookstorm.jpg](https://commons.wikimedia.org/wiki/File:Bookstorm.jpg) | Psychozoia | CC BY-SA 4.0 | training |
| [Llupia - Bibliothèque espace jeunesse.JPG](https://commons.wikimedia.org/wiki/File:Llupia_-_Biblioth%C3%A8que_espace_jeunesse.JPG) | Fabricio Cardenas | CC BY-SA 3.0 | training |
| [Collection Vic St Val 1.JPG](https://commons.wikimedia.org/wiki/File:Collection_Vic_St_Val_1.JPG) | Père Igor | CC BY-SA 3.0 | training |
| [Addyman Books 13.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_13.jpg) | Immanuel Giel | CC0 | training |
| [Carbonne - Avenue Frédéric Mistral - 20251201 (1).jpg](https://commons.wikimedia.org/wiki/File:Carbonne_-_Avenue_Fr%C3%A9d%C3%A9ric_Mistral_-_20251201_%281%29.jpg) | Olybrius | CC BY-SA 4.0 | training |
| [Absence (1).jpg](https://commons.wikimedia.org/wiki/File:Absence_%281%29.jpg) | Selmoval | CC BY-SA 4.0 | training |
| [Hundisburg, Schloss, Bücherschrank.jpg](https://commons.wikimedia.org/wiki/File:Hundisburg,_Schloss,_B%C3%BCcherschrank.jpg) | Dguendel | CC BY 3.0 | test |
| [DIXIT Centre de Documentació de Serveis Socials.jpg](https://commons.wikimedia.org/wiki/File:DIXIT_Centre_de_Documentaci%C3%B3_de_Serveis_Socials.jpg) | Marlara | CC BY-SA 4.0 | training |
| [Books (30232866925).jpg](https://commons.wikimedia.org/wiki/File:Books_%2830232866925%29.jpg) | Phil Whitehouse from London, United Kingdom | CC BY 2.0 | training |
| [Buchmagazin der Bayerischen Staatsbibliothek (09).jpg](https://commons.wikimedia.org/wiki/File:Buchmagazin_der_Bayerischen_Staatsbibliothek_%2809%29.jpg) | © 1971markus | CC BY-SA 4.0 | training |
| [BookTokBooks.jpg](https://commons.wikimedia.org/wiki/File:BookTokBooks.jpg) | Mcarp1100 | CC BY-SA 4.0 | training |
| [Le Lion-d'Angers - mairie - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Le_Lion-d%27Angers_-_mairie_-_bo%C3%AEte_%C3%A0_livres.jpg) | Régis MANENTI | CC BY-SA 4.0 | training |
| [ENG Oxford Broad Street 040.jpg](https://commons.wikimedia.org/wiki/File:ENG_Oxford_Broad_Street_040.jpg) | -wuppertaler | CC BY-SA 4.0 | training |
| [13 Norham Gardens (Oxford), UK (interior).jpg](https://commons.wikimedia.org/wiki/File:13_Norham_Gardens_%28Oxford%29,_UK_%28interior%29.jpg) | Whispyhistory | CC BY-SA 4.0 | training |
| [Archivio di stato di pescia (sezione di pt), interno, scaffali con faldoni 03.jpg](https://commons.wikimedia.org/wiki/File:Archivio_di_stato_di_pescia_%28sezione_di_pt%29,_interno,_scaffali_con_faldoni_03.jpg) | Sailko | CC BY-SA 4.0 | training |
| [Gemeindebibliothek Ismaning Innenraum 26.04.12 (01).jpg](https://commons.wikimedia.org/wiki/File:Gemeindebibliothek_Ismaning_Innenraum_26.04.12_%2801%29.jpg) | Bayreuth2009 | CC BY 3.0 | training |
| [Gelerie d'apparat, portrait de Louis XV.JPG](https://commons.wikimedia.org/wiki/File:Gelerie_d%27apparat,_portrait_de_Louis_XV.JPG) | Pierre Sénard | CC BY-SA 3.0 | test |
| [OBS Burbach Kulturcafe DD.jpg](https://commons.wikimedia.org/wiki/File:OBS_Burbach_Kulturcafe_DD.jpg) | DeaVenationis | CC BY-SA 4.0 | training |
| [Sammlung Lustiges Taschenbuch.jpg](https://commons.wikimedia.org/wiki/File:Sammlung_Lustiges_Taschenbuch.jpg) | Nxr-at | CC BY-SA 4.0 | training |
| [Books on shelves, Hendrik Conscience Heritage Library, Antwerp, Belgium, 2016-07-26, 2.jpg](https://commons.wikimedia.org/wiki/File:Books_on_shelves,_Hendrik_Conscience_Heritage_Library,_Antwerp,_Belgium,_2016-07-26,_2.jpg) | Saeidpourbabak | CC BY-SA 4.0 | training |
| [Centre national du livre (13382021244).jpg](https://commons.wikimedia.org/wiki/File:Centre_national_du_livre_%2813382021244%29.jpg) | ActuaLitté | CC BY-SA 2.0 | training |
| [Hohnstädt (Grimma), das Göschenhaus, Schrank und Bücherregal.jpg](https://commons.wikimedia.org/wiki/File:Hohnst%C3%A4dt_%28Grimma%29,_das_G%C3%B6schenhaus,_Schrank_und_B%C3%BCcherregal.jpg) | Dguendel | CC BY 4.0 | training |
| [048 MNACTEC (Terrassa), exposició temporal Robots, el racó de Leonardo da Vinci.jpg](https://commons.wikimedia.org/wiki/File:048_MNACTEC_%28Terrassa%29,_exposici%C3%B3_temporal_Robots,_el_rac%C3%B3_de_Leonardo_da_Vinci.jpg) | Enric | CC BY-SA 4.0 | training |
| [Llanberis - National Slate Museum (4060831294).jpg](https://commons.wikimedia.org/wiki/File:Llanberis_-_National_Slate_Museum_%284060831294%29.jpg) | Anne-Lise Heinrichs from Cambridge, UK | CC BY 2.0 | training |
| [2019-12-23 16-48-45 bibliotheque-palettes.jpg](https://commons.wikimedia.org/wiki/File:2019-12-23_16-48-45_bibliotheque-palettes.jpg) | Thomas Bresson | CC BY 4.0 | training |
| [Christian living books (Colorado Springs).jpg](https://commons.wikimedia.org/wiki/File:Christian_living_books_%28Colorado_Springs%29.jpg) | David Shankbone | CC BY-SA 3.0 | training |
| [BiblioDebout 9 avril 2016.jpeg](https://commons.wikimedia.org/wiki/File:BiblioDebout_9_avril_2016.jpeg) | Calimaq | CC BY-SA 3.0 | test |
| [Commarin (21) Château - Bibliothèque - 02.jpg](https://commons.wikimedia.org/wiki/File:Commarin_%2821%29_Ch%C3%A2teau_-_Biblioth%C3%A8que_-_02.jpg) | GO69 | CC BY-SA 4.0 | training |
| [Biblio BD.JPG](https://commons.wikimedia.org/wiki/File:Biblio_BD.JPG) | Fantafluflu | CC BY-SA 3.0 | training |
| [2012-Buecherstand Plaza de Armas anagoria 02.JPG](https://commons.wikimedia.org/wiki/File:2012-Buecherstand_Plaza_de_Armas_anagoria_02.JPG) | Anagoria | CC BY 3.0 | training |
| [Leroy Merlin à Massy le 9 avril 2017 - 50.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_50.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [A cozy place where many well known and unknown writers once typed their work.jpg](https://commons.wikimedia.org/wiki/File:A_cozy_place_where_many_well_known_and_unknown_writers_once_typed_their_work.jpg) | Namrick01 | CC BY-SA 4.0 | training |
| [Biblioteca forteguerriana, piano terra, 09.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_piano_terra,_09.jpg) | Sailko | CC BY 3.0 | training |
| [Acervo bibliográfico.jpg](https://commons.wikimedia.org/wiki/File:Acervo_bibliogr%C3%A1fico.jpg) | WendyAvilesR | CC BY-SA 4.0 | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 04.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_04.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [BiblioDebout Paris 22 avril.jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_Paris_22_avril.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [GER Ingolstadt, Katholische Universität, Campus WFI 026.jpg](https://commons.wikimedia.org/wiki/File:GER_Ingolstadt,_Katholische_Universit%C3%A4t,_Campus_WFI_026.jpg) | -wuppertaler | CC BY 4.0 | test |
| [Biblioteca Vasconcelos.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_Vasconcelos.jpg) | WendyAvilesR | CC BY-SA 4.0 | training |
| [Book case with a flower.jpg](https://commons.wikimedia.org/wiki/File:Book_case_with_a_flower.jpg) | Simkinseled | CC BY-SA 4.0 | training |
| [Books and castle - Flickr - Nufkin.jpg](https://commons.wikimedia.org/wiki/File:Books_and_castle_-_Flickr_-_Nufkin.jpg) | Mark Chatterley from Didcot, England | CC BY 2.0 | training |
| [Maison Leon Losseau - bureau bibliotheque.jpg](https://commons.wikimedia.org/wiki/File:Maison_Leon_Losseau_-_bureau_bibliotheque.jpg) | MiguelDeMulder | CC BY-SA 4.0 | training |
| [BiblioDebout piratebox Paris.jpg](https://commons.wikimedia.org/wiki/File:BiblioDebout_piratebox_Paris.jpg) | AnaDolmont | CC BY-SA 3.0 | training |
| [HBCAr-C1D32587 cmyk.jpg](https://commons.wikimedia.org/wiki/File:HBCAr-C1D32587_cmyk.jpg) | Asia Art Archive | CC BY-SA 4.0 | training |
| [Addyman Books 02.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_02.jpg) | Immanuel Giel | CC0 | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 04.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_04.jpg) | Sailko | CC BY 3.0 | training |
| [Hostellerie des Fines Roches Salle de restaurant.jpg](https://commons.wikimedia.org/wiki/File:Hostellerie_des_Fines_Roches_Salle_de_restaurant.jpg) | jean-louis Zimmermann | CC BY 2.0 | training |
| [Médiathèque de Canet - Etagères 1.JPG](https://commons.wikimedia.org/wiki/File:M%C3%A9diath%C3%A8que_de_Canet_-_Etag%C3%A8res_1.JPG) | Fabricio Cardenas | CC BY-SA 4.0 | test |
| [Charleroi - Librairie Fafouille - 10.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Librairie_Fafouille_-_10.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Bo sach khtn.jpg](https://commons.wikimedia.org/wiki/File:Bo_sach_khtn.jpg) | Hoangnguyenngo71 | CC BY-SA 4.0 | training |
| [(FR84,AVIGNON) (51151309561).jpg](https://commons.wikimedia.org/wiki/File:%28FR84,AVIGNON%29_%2851151309561%29.jpg) | jean-louis Zimmermann from Orange, FRANCE | CC BY 2.0 | training |
| [Bookshelf in A Room.jpg](https://commons.wikimedia.org/wiki/File:Bookshelf_in_A_Room.jpg) | Uriel1022 | CC BY-SA 4.0 | training |
| [Biblioteca Pietro Thouar 03.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_Pietro_Thouar_03.JPG) | sailko | CC BY 2.5 | training |
| [Llyfrgell Sant Deiniol and Gladstone's Library Hawarden Penarlâg 29.JPG](https://commons.wikimedia.org/wiki/File:Llyfrgell_Sant_Deiniol_and_Gladstone%27s_Library_Hawarden_Penarl%C3%A2g_29.JPG) | Llywelyn2000 | CC BY-SA 3.0 | training |
| [Books - Flickr - Stiller Beobachter.jpg](https://commons.wikimedia.org/wiki/File:Books_-_Flickr_-_Stiller_Beobachter.jpg) | Stiller Beobachter from Ansbach, Germany | CC BY 2.0 | training |
| [Holkham Hall-Holkham, Norfolk - Library, fireplace.JPG](https://commons.wikimedia.org/wiki/File:Holkham_Hall-Holkham,_Norfolk_-_Library,_fireplace.JPG) | John Chapman | CC BY-SA 4.0 | training |
| [Addyman Books 14.jpg](https://commons.wikimedia.org/wiki/File:Addyman_Books_14.jpg) | Immanuel Giel | CC0 | training |
| [Ardenwood and Patterson House, Fremont (2015-07-25 13.53.46 by Emily Ramos).jpg](https://commons.wikimedia.org/wiki/File:Ardenwood_and_Patterson_House,_Fremont_%282015-07-25_13.53.46_by_Emily_Ramos%29.jpg) | Emily Ramos | CC BY 2.0 | test |
| [Leroy Merlin à Massy le 9 avril 2017 - 54.jpg](https://commons.wikimedia.org/wiki/File:Leroy_Merlin_%C3%A0_Massy_le_9_avril_2017_-_54.jpg) | Lionel Allorge | CC BY-SA 3.0 | training |
| [Biblioteca moreniana, sala 02.JPG](https://commons.wikimedia.org/wiki/File:Biblioteca_moreniana,_sala_02.JPG) | Sailko | CC BY 3.0 | training |
| [Deutsch Bücherregal (19257937513).jpg](https://commons.wikimedia.org/wiki/File:Deutsch_B%C3%BCcherregal_%2819257937513%29.jpg) | Tony Webster from Berkeley, California | CC BY 2.0 | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 05 stemma forteguerri.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_05_stemma_forteguerri.jpg) | Sailko | CC BY 3.0 | training |
| [Commarin (21) Château - Bibliothèque - 01.jpg](https://commons.wikimedia.org/wiki/File:Commarin_%2821%29_Ch%C3%A2teau_-_Biblioth%C3%A8que_-_01.jpg) | GO69 | CC BY-SA 4.0 | training |
| [Château de Versailles, petit appartement de la reine, 1er étage, bibliothèque, élévation 4.jpg](https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau_de_Versailles,_petit_appartement_de_la_reine,_1er_%C3%A9tage,_biblioth%C3%A8que,_%C3%A9l%C3%A9vation_4.jpg) | Coyau | CC BY-SA 3.0 | training |
| [Saint-Médard-en-Jalles - espace Jacques Brel - boîte à livres.jpg](https://commons.wikimedia.org/wiki/File:Saint-M%C3%A9dard-en-Jalles_-_espace_Jacques_Brel_-_bo%C3%AEte_%C3%A0_livres.jpg) | Sylvain Machefert | CC BY-SA 4.0 | training |
| [2020 11 04 003 Meyers Konversations Lexikon.jpg](https://commons.wikimedia.org/wiki/File:2020_11_04_003_Meyers_Konversations_Lexikon.jpg) | Friedrich Haag | CC BY-SA 4.0 | training |
| [Charleroi - Passage de la Bourse - Livre ou verre - 08.jpg](https://commons.wikimedia.org/wiki/File:Charleroi_-_Passage_de_la_Bourse_-_Livre_ou_verre_-_08.jpg) | Jmh2o | CC BY-SA 4.0 | training |
| [Archivio Pietro Pensa Fondo librario 2010.JPG](https://commons.wikimedia.org/wiki/File:Archivio_Pietro_Pensa_Fondo_librario_2010.JPG) | Archivio Pietro Pensa | CC BY-SA 3.0 | test |
| [Valençay - château, intérieur 047.jpg](https://commons.wikimedia.org/wiki/File:Valen%C3%A7ay_-_ch%C3%A2teau,_int%C3%A9rieur_047.jpg) | Fab5669 | CC BY-SA 4.0 | training |
| [Books MacArthur.jpg](https://commons.wikimedia.org/wiki/File:Books_MacArthur.jpg) | Mr brost | CC BY-SA 3.0 | training |
| [ASC Leiden - Library - Shelf - 2017.jpg](https://commons.wikimedia.org/wiki/File:ASC_Leiden_-_Library_-_Shelf_-_2017.jpg) | African Studies Centre Leiden | CC BY-SA 4.0 | training |
| [20171216 Médiathèque Canet - Sapin 1.jpg](https://commons.wikimedia.org/wiki/File:20171216_M%C3%A9diath%C3%A8que_Canet_-_Sapin_1.jpg) | Médiathèque de Canet-en-Roussillon | CC BY-SA 4.0 | training |
| [Llupia - Bibliothèque rayonnages.JPG](https://commons.wikimedia.org/wiki/File:Llupia_-_Biblioth%C3%A8que_rayonnages.JPG) | Fabricio Cardenas | CC BY-SA 3.0 | training |
| [Accademia di Firenze, biblioteca 02.JPG](https://commons.wikimedia.org/wiki/File:Accademia_di_Firenze,_biblioteca_02.JPG) | Sailko | CC BY 3.0 | training |
| [American Library Association - ALA - European - French - Stack Room, HQ, Overseas War Service, 10 Rue SW L'Elysee, Paris. Getting books ready - NARA - 20801580.jpg](https://commons.wikimedia.org/wiki/File:American_Library_Association_-_ALA_-_European_-_French_-_Stack_Room,_HQ,_Overseas_War_Service,_10_Rue_SW_L%27Elysee,_Paris._Getting_books_ready_-_NARA_-_20801580.jpg) | Unknown authorUnknown author or not provided | Public domain | training |
| [Le Barcarès - Bibliothèque 1.jpg](https://commons.wikimedia.org/wiki/File:Le_Barcar%C3%A8s_-_Biblioth%C3%A8que_1.jpg) | Fabricio Cardenas | CC BY-SA 3.0 | training |
| [SecretDoor MottisfontAbbey.jpg](https://commons.wikimedia.org/wiki/File:SecretDoor_MottisfontAbbey.jpg) | Martinvl | CC BY-SA 4.0 | training |
| [Books on a shelf 2.jpg](https://commons.wikimedia.org/wiki/File:Books_on_a_shelf_2.jpg) | MarkBuckawicki | CC0 | test |
| [Chantilly3 tango7174.jpg](https://commons.wikimedia.org/wiki/File:Chantilly3_tango7174.jpg) | Tango7174 | CC BY-SA 4.0 | training |
| [Bibliothèque chateau breteuil.jpg](https://commons.wikimedia.org/wiki/File:Biblioth%C3%A8que_chateau_breteuil.jpg) | Jebulon | Public domain | training |
| [Centro Cultural Alfonso X El Sabio (36534541154).jpg](https://commons.wikimedia.org/wiki/File:Centro_Cultural_Alfonso_X_El_Sabio_%2836534541154%29.jpg) | Emilio J. Rodríguez Posada | CC BY-SA 2.0 | training |
| [Biblioteca forteguerriana, primo piano, sala di lettura 01.jpg](https://commons.wikimedia.org/wiki/File:Biblioteca_forteguerriana,_primo_piano,_sala_di_lettura_01.jpg) | Sailko | CC BY 3.0 | training |
| [Antiquariat Dr. Haack.jpg](https://commons.wikimedia.org/wiki/File:Antiquariat_Dr._Haack.jpg) | H.-P.Haack | CC BY-SA 3.0 | training |
| [Palais-Royal - Conseil d’État - 04.jpg](https://commons.wikimedia.org/wiki/File:Palais-Royal_-_Conseil_d%E2%80%99%C3%89tat_-_04.jpg) | Sukkoria | CC BY-SA 4.0 | training |
| [Médiathèque de Canet - Etagères 2.JPG](https://commons.wikimedia.org/wiki/File:M%C3%A9diath%C3%A8que_de_Canet_-_Etag%C3%A8res_2.JPG) | Fabricio Cardenas | CC BY-SA 4.0 | training |
| [Books on a Shelf.JPG](https://commons.wikimedia.org/wiki/File:Books_on_a_Shelf.JPG) | MarkBuckawicki | CC0 | training |
