'use strict';

// Never expose a partial edition. Keep verified files between attempts, then
// commit the receipt last. A failed worker update leaves the live worker intact.
const files={"atlas/AtlasSong.ttf":"fffa2154d62c7129d9f7b8a5f2f907595843c3128898100982cac974a050f8d0","atlas/CormorantGaramond.ttf":"7258bf47ec3328c83682a4f85eac94468c900152835a6ab133845524412ddf60","atlas/amber.js":"eccfd4550faed5b53d5a1701e3136b6976e318c4a5f211663a18cc9f1fbb9efb","atlas/atlas-song-OFL.txt":"f0127fd855c62d5a23cfa588bfa5491041a7003b9c51e89cd5f29b967f7003fc","atlas/atlas.css":"1d74522e9b89836669cfbfcfea11adf012b7d92974baa2336b8c09bc00c4a8ad","atlas/atlas.js":"5eb6717d7cb417f074ef5c381d4fe35ef22f8d2ba8c0d8168e18bf916e0417a6","atlas/blue.js":"06df3e5004df384e1146039d2c0acaab335fabee1dc09317567db79adb9fe210","atlas/compact.js":"314772c87b0ed4be912224e4fcf44b8288add61b66e074bd5ef5cb759fdc14c1","atlas/cormorantgaramond-OFL.txt":"6f5a41d57400577a50aae88475b11f292f3d7de78ee7d5113c69577331d8ad31","atlas/credits.html":"3b5bad9490df7302f95f8a50a8b25dbfa302c0770ed0ee4e2c52cc8614752054","atlas/cues-travel.js":"214c63a33c656bc6182dce26ca82957d6610c9f318ffe54c540ba4b1aa5fb15f","atlas/cues-ui.js":"c295d0e184f75e7c6c5699fd69af23c2498a6945e9664e3cf80a20f808b7f427","atlas/cues.js":"4f76d733965d23f1350d55c86d1b975bdfe2fa701a0969bca51198008021da09","atlas/discovery.css":"9b297d0293f7ef3999c97cee2f5352851b40c631fa3ea329d12d670a08980e26","atlas/discovery.js":"89d358807f4209ee147db2e504b9594d2b70e64386e88e13d3ea479454fcfffc","atlas/exhibition.css":"a5e77984a4e74ba28364703f562052c6ea8af800d31c390d1ebd29981777d8bc","atlas/grey.js":"bf1bdb5dcf7b3710766139e0a2182972c60962b2c05c7b386547a966b5835136","atlas/immersion.js":"bf4ecc94fc9fcd42e789d68bc35f5dbfee1146c91348e2a5ed10c6f874a56a3a","atlas/mesh-worker.js":"0273ec6e5727e8f61d9fa97d6e778ead10bf18b19c648d61f4db972b1923f149","atlas/mineral.js":"428fd1fda49789b5c90515f236b003004c4f57283009e6aa50a6c0dc9de0b1a5","atlas/motion-0011-01-small.js":"765390546f51cfed4cd65b30ab507ea4b7851d227d6f86a3814ce3b2459d7ca3","atlas/motion-0011-01.js":"933010717bcc835b9e4bfca06a3ccab61a2b7c68cacfa72923c7455a303d4471","atlas/motion-14055-01-small.js":"72d175edd20dd8575f544503a35d20d352d5c2fe36d24f82db445a047affe9ff","atlas/motion-14055-01.js":"883d2fd15e3f6eb247ba5ea93d8b4dc783b583b2f107fc18523ca3c0efcde6c7","atlas/motion-14055-02-small.js":"bd526deb89cc1d9cf0f056315fe202d79fd3d5abbe096ba1875a88dd7434cfa0","atlas/motion-14055-02.js":"cddd664f6eff55a68fa68398ec89bb928a4347ec56260bc0682131826321515d","atlas/motion-14056-03-small.js":"7119ead33d34d9682a26f330107af25549ff6de4cf665a1df8882396e66135f6","atlas/motion-14056-03.js":"f813c67f9b92bcdf74ff90f86d642a2a9f6d40998dae94918c9227c7e7d552cd","atlas/motion.css":"2404b81c6cf408c1de4209140905fdd3a5442d32dfda918a817def4f875fe2e9","atlas/motion.js":"a228f19f945be4122968e0fd4ddbaa8b527b4fe8bcbcb108f08f45e4e35d9158","atlas/orbit.mp3":"ead0054ca9cf60f1891f86a83fa741143abe44d1e1e554ff31b2bb32947bf722","atlas/paper.js":"ef0d9a40bedd49cb7cecb8164adbebed5632b21d7882c2a7328b9c207ec51c1d","atlas/planet.js":"ef44f22a2eca33d82d810d1244f9c9244791bc0995426418f305441a7203207a","atlas/realm-10.js":"92f2221d853ace3eab680ce2050c04f8615c83cfaee72c3c52852cae61c4a50f","atlas/realm-13.js":"917242067bbe989893bf6c32690f76afe8ac84124f68195f6f8aab2377cf0999","atlas/realm-5.js":"ca24eafe720a94b3e06b0d22afc6773eb6cae2b8e73dbbdbb82fbf53e72bd131","atlas/region-10.js":"b6ebfe082de8a4308bee292d5241fa044dd40a1dbe24087ce542883244bc745e","atlas/region-11.js":"549df2460eed405f7a77bbead3cb9073106061051cf9b83e039fa06a5b62cda7","atlas/region-12.js":"25df1769fda428cd3932bc6a675eaa7a6c53385e4511fc699d1e540039d138a4","atlas/region-13.js":"cbdc68ef6c7d6ba65a471090430da7507871735cd86a584a3b9648ccb27884a3","atlas/region-4.js":"28f745626c20687caa2d31ad9c04763639bb229202841b2cd74366382acae2df","atlas/region-5.js":"7fd84b4a65865d220c9d042bc0f9264608980428dba2876c5bde1ce2656e6010","atlas/region-6.js":"32a11a4ebc018817215c694616bd19057430926f08dac8a2bc8df85ae54e22e9","atlas/region-7.js":"1abe0212d7b0c067b66bbd71292211bd2a3a35e09bb1af70bc2a9ad12b4f5fc2","atlas/region-8.js":"540ff2e5eb252b1ac09fa67e406d5f8ce51f95ffdc6db44cc962b9db57c51aee","atlas/region-9.js":"6ab69bd117af0352e6ea98cb8a5e6aebd642f23b9eaf55dece4f793f7eafbbd6","atlas/score-1.mp3":"7396546cc39a4ebc0ac6b300e35a6b57322ed06847371f9e141317f15f955215","atlas/score-10.mp3":"a3090a0456819319ebf2e95433bf95698b730da4b97e2eab84a4035111dd0af2","atlas/score-11.mp3":"d5dafb38151ec3af23c0810537bcf7705a2566b7455a9a303cde0d4fd9e5e289","atlas/score-12.mp3":"69c596a070c150188223dfaebf7c78291ec938475ca3c57991a975067c640b34","atlas/score-13.mp3":"c953806f4a39da83840278735061161e24448f4789b15e4d18533b1a00cb4569","atlas/score-4.mp3":"a8204fee38e7c85275e4fcd092f24d23597164817b2334e93fa3c5edab8207b3","atlas/score-5.mp3":"ef14e7f59b57bfc79de40085d927bb6e68a826ed912e24576ffc73fef502f978","atlas/score-6.mp3":"85b83e2d28ca9dc20b4d854b8beadaee9b10687523d86dc140aa49799f28ec3d","atlas/score-7.mp3":"46275682dc668850a8c52ae65b632fd5e5bfcef8d773e9937592965ce642ca33","atlas/score-8.mp3":"cdc7ed4e7721e6f546dae73eb230cf0fb4ecc1ebd9d4d3bc25c169ad68401c6c","atlas/score-9.mp3":"c991e511566e31fbb7789f11a8b055eadb7e7e8e64eed73af7eb863b7de19960","atlas/sound.css":"c8a6d37cdb55d0fc79d40de53a15fd02f4d4f6b8a22ac9078637930ceacae234","atlas/sound.js":"69f7369fdac2ae40deb12c38220b1ecbf6925b3bf3a95197b8490fcce3b121f2","atlas/spatial-1-air.mp3":"8070eaaebf5bc645cdba6b0192e1b8dbfd58b18895bfb79ed1536acb59570d87","atlas/spatial-1-bass.mp3":"a84a39f313075ebbbefa8a5c0a0ff38eda393be415cce6261449f667cf41806d","atlas/spatial-1-bed.mp3":"c4ae0c065c43060c992525a2898bf83586d72d07b5bea9932dc03671cdb212aa","atlas/spatial-1-focus.mp3":"60c4d6acec1e3cd554e4809ab3c0b06e286d63780232a0186a66e3d54337f70c","atlas/spatial-1-rest.mp3":"a89faa03e01f777d7b017b4cc55b4a37e6267056714a00e0f487dfe97fa806dd","atlas/spatial-1-room.flac":"02aec373fbddd94aded45829c9fe03270c64a433c1cbdea4f32faa113d21c209","atlas/spatial-10-air.mp3":"71ee14bdf2ed483482271da6ce7d11b77435d3ebbb95b9e0e4aadd18f9f3f58d","atlas/spatial-10-bass.mp3":"3d309e5812b29b935b76981a97944f07b4880ab0f8cb4e231a5e60c925bb106e","atlas/spatial-10-bed.mp3":"f415ea117a5bcda7923d8e3fbf6792e2f61d945d7493a144a7a8012f1c172c3c","atlas/spatial-10-focus.mp3":"428a0ffc4c9d2571b2686be207c0151616632f7e0d1d9925e57186a646929c4f","atlas/spatial-10-rest.mp3":"4c2d1d82b3e5bd125ba12feb91ac267ad3673f2ff29623bcc628feca87263a19","atlas/spatial-10-room.flac":"2f5b5417bdd1c515dfa54269c32811836aed750efab3b48b6b1621189be6c48e","atlas/spatial-11-air.mp3":"4a8f59d61f92fc221555f5270842dd3383ffc0e682e0b38d1916e714f69511a9","atlas/spatial-11-bass.mp3":"aef6251ac9c5a1a7469d7646757e7f376d17f3adb580f7e4ea4be6ed76c5b9f3","atlas/spatial-11-bed.mp3":"d4d2d6ed70ea5fbe12f61ae83c24ce498fd70200986f049a3776cbf842bea943","atlas/spatial-11-focus.mp3":"fddea7a14a0fbcf5f054da80d0cc90b947bbfef4a6c6db26ffa7690890dfc0fe","atlas/spatial-11-rest.mp3":"bbeea916a159005083502746f98cf1322d2a259398b707e1b7a9e8d1a3626e87","atlas/spatial-11-room.flac":"4e0ad498f5bfd396e5bfa8efbcc64049bd943e9cd2d37a3c8f1177dd93cc6bfc","atlas/spatial-12-air.mp3":"d2aab79f854032eb98ad72e6a7124b2a6ff215b945783aec937718ca92025061","atlas/spatial-12-bass.mp3":"9b1961752737d7e171c482e4cb9c1dc1ded6a6e64e9d7cf5138f491263b41221","atlas/spatial-12-bed.mp3":"fc77baf75339ada4ff5fc1355a4f3aa0515d31d330db16f5c094938e4491d1a0","atlas/spatial-12-focus.mp3":"4cfdcdc519352e985bb9e0cf943a67e0e9b9db341f826acbebcf1dd1494eefaf","atlas/spatial-12-rest.mp3":"6857099f5547e84870a15c4309512f8b417e5bd4988282a7395311bc01a6ab4a","atlas/spatial-12-room.flac":"44d48acb2f42a656fd16b68fd6ebfd33080cf42ec24935cf39ca8bf8018c8c1b","atlas/spatial-13-air.mp3":"47542b29dec59aae309cae7aedd78dfe3005922d4684a5725405505437857fc5","atlas/spatial-13-bass.mp3":"64089df6ad8340f01d4fcad9e01cc9ad16be83c6a1ab7792a6a7e46f7ff1b290","atlas/spatial-13-bed.mp3":"5908274ca227cac079f64e77b4ad5cc7de443015e6ae920e9c116ca81f8d1f12","atlas/spatial-13-focus.mp3":"36949e4962de415d6272692f944a67daf12c3acef69c88616a9ac375e36f04a5","atlas/spatial-13-rest.mp3":"884f337d521475bea9915c01c8ccf05ac8e2af59a9b63add1d5c14fcc2c22eb0","atlas/spatial-13-room.flac":"2152b04bce45734c4f1170f4bdd67b6f179d26b3519f34fddf96c466b857a6fa","atlas/spatial-4-air.mp3":"574f6dda7b6d3719651ff0e6fc2ff496499edadcbf9da9dd7838f4b34ff034f7","atlas/spatial-4-bass.mp3":"70fbd493ed24e58ffc51aae1e342c7ce0753ee5c4f8f7b5e6471a11e9f5deb58","atlas/spatial-4-bed.mp3":"ce3ce73c6ae7b13246d59aae9b39b1cad76323f7c8b712435e989c366c084227","atlas/spatial-4-focus.mp3":"1b03267da8b24a3a681e2d1c71a9f9cd775fded1e30ecced07b8f12c87a3995c","atlas/spatial-4-rest.mp3":"d16edc12fc18b05cf5497932b8a4a3071d501870d1f04531a2f27ac298813160","atlas/spatial-4-room.flac":"0e731a742b75cbe66c78b25e280d136fdfc47a2d1e750fab1ca0fd130916beaa","atlas/spatial-5-air.mp3":"cd3bbef5926e4cdeb6c9a850ade316fcd10753b6a69b899f38abb4e0e0d47fd0","atlas/spatial-5-bass.mp3":"a93a0abdfb9b0d83a08c79e530a1cc187df6e525550f65c3a2d437bd63ae2c46","atlas/spatial-5-bed.mp3":"2719c797a6dedf367db70ba7fd73272e684c9a660e6705a9496cd7202b78a6cd","atlas/spatial-5-focus.mp3":"a26f0399a304ed7208577638b9e486a06c1e603696293ae088c2160b21104ff3","atlas/spatial-5-rest.mp3":"a1137aaa9917391aedfbaccee3d5859e024de178bd0fe9428da38d715f508a1a","atlas/spatial-5-room.flac":"df6970f47af0a435aed62a92b9cb0f4b0abadfc0b8328faa248c76e9a985fed0","atlas/spatial-6-air.mp3":"f6915482bbac01db26d9023e714e5b8c5591f611091d9a26bb180763b8655a94","atlas/spatial-6-bass.mp3":"a14f14955039a713187f7ed3ba1e5ba0d8a50bd6f2fd91420f5e61ef874280e1","atlas/spatial-6-bed.mp3":"0f34865c57b6482784b64cf49824021d5adb7ca444d72c2141bdc8542afdafe9","atlas/spatial-6-focus.mp3":"68eae6ad2d5b507cdb4d1f26bdd5af96ca76cd538c63add2399a344a6c831e03","atlas/spatial-6-rest.mp3":"d7a50b757321d6a4de9fb7dfdaf4319f34773f755a406d505a2253167bce5a50","atlas/spatial-6-room.flac":"02272811d5b3650a48006150e9b7307d4c29636df9c7d69256db6b4d6e38182b","atlas/spatial-7-air.mp3":"afce7dac70fae3518aab64a54e1da3dfbe1758418d44f278acaa7ce3cbd7ba7e","atlas/spatial-7-bass.mp3":"0806ce0d09085b9b3e518d584ac3a3c8b74a0e54cce4b7df24976fb36288e0e2","atlas/spatial-7-bed.mp3":"396fc4a89bf3b31d1a2b7612c6f9e184e9d306b40b126e9159d195bfbe0bd11a","atlas/spatial-7-focus.mp3":"2ec0572f248f9af0bda65d7b271d5edf32172fad61e149f0ad2af7d1c941324a","atlas/spatial-7-rest.mp3":"c477def6796198f4b97b7084f3a481b7aef7adc8f019b0166ff0557391d1e7c3","atlas/spatial-7-room.flac":"4cbb8873a94f317162ed2203d7ec0d3de6502acd506a956c3ad9af77a1cb9256","atlas/spatial-8-air.mp3":"27d458b232c538ccb8fca89cc93a8ccf7b67ec5870ecc2ac6ceb027f18e3c34b","atlas/spatial-8-bass.mp3":"a4100c35d4f70a28ffdaa6ba543ac7fbe6c0bb69f8761a773282b5539b444975","atlas/spatial-8-bed.mp3":"cf6467452ed5c67b6b6c39bcab1370453f14c220fbb835f3e17d0981b38191d3","atlas/spatial-8-focus.mp3":"a3f57a4846cff663ba6e87b01275c40dabef232829a1a9e665df42dfb026f45f","atlas/spatial-8-rest.mp3":"c8de507a950671d286ae41f81cc637d7696dced68cc47de1d9932e830169e2d4","atlas/spatial-8-room.flac":"c74e818a0f11c5fcf91f7376087acca0da8740c72251e9c9856d52c6972db3a9","atlas/spatial-9-air.mp3":"f5accf78834ad344133d276cd654c869bbb3e577c8430b426323864eff963332","atlas/spatial-9-bass.mp3":"8d15cdd06f5b0c5d4509fed0ec8c75dc7f375ce4ea4bd18fa891d9932fe0768f","atlas/spatial-9-bed.mp3":"ba45ff3a807db28f9b5afc9a96ce3771dcb69f8de58d72a69cdc8ed8e733f4a3","atlas/spatial-9-focus.mp3":"cd8203030bac8cf546fdc508957c011b3b36864896fc59eaea4dc760deb23c09","atlas/spatial-9-rest.mp3":"2d701ce2de46a3e83c6c8b6ea6e67aa44626404ac81a6656f05f52b8dca2d0c1","atlas/spatial-9-room.flac":"eb5013e9d17423221b0ef34457020bb6d8c0d9a169054a54247f644a6e98771f","atlas/trail.js":"a3c9bd4c328d43943c317084bdf27f92f563f50ef6f7192c700499d566419d8e","atlas/works.js":"a23165f113325142cb7419aa32429e860f5645bd25e7f27d4f60eb3c67e1f4d6","atlas/world.js":"c3e4ddcb967a2a7f2b8c5e5e99d5e8f0abfd735312f0f135a850f1b1f9d0aa89","gallery.js":"c5e0e27648679ddea44ea5ce3c7102c31fd346b70053bc111a2a26836a2acbc3","images/atlas-mark.png":"df5f1fc970e6fbdc82deac26b3fd8c653192079283024ee53cb8a21eba504263","images/icon-192.png":"cea931eb0ad9b15ccd339da0acd2303de7fed4971be94bc8d16790409f178dc3","images/icon-512.png":"4461f476ce65701dd176e94e06bdc2ec69abe8a090e830f7ddeb4d3bfe77e60a","images/lumen.png":"95abe36d36abcc1be79c23d7cf27261db2e9b62d5b5985df7d508484d4ff8149","images/plate-0001-02.webp":"36f83e9b0c76da06a2155aaafdf628057ee35e069ea1bcf85f681d5e4ebd04eb","images/plate-0001-03.webp":"df669ec1931e6d6039e673250b1072d6d29ea86d1f0af8adb6d6bbbeeac8bd22","images/plate-0001-04.webp":"7e073208e8b5e6e2028e0bef33c04144f1f2e2d8e25be91e48c3ff1a40e9f3d1","images/plate-0001-05.webp":"efa57206f3ad74560a6b75c80e04adc52de0b0a64fcadaa9db661dc5266baf33","images/plate-0007-02.webp":"172331916b92b0120c4d0297b21f11346a414e1a96a499b8824cd34679e530d0","images/plate-0007-03.webp":"ceb268bfae5b393bf09a7e983689888d509909dd4d10b12b23ebf0cfa8849652","images/plate-0009-03.webp":"0573ebced0d747005486b543d01ba5238f48b05cef2570fc0dfe82b07ef6074c","images/plate-0009-04.webp":"58556a946ddccef68dd71026840ee669af178bcd60344cdf3cf8245e7d117dbb","images/plate-0009-05.webp":"db266067d06164f90416097514af18ee32437f21ef8e3f2a3e8ba985b2473f79","images/plate-0011-01.webp":"663245ae3ab74f276f01e3430cd5991f092ef953410d5efb316bae610d27526e","images/plate-0012-01.webp":"9e059c95d949243ed1b0e7b9e7af66725c1f77a8fae8729b96e102d642c9ae01","images/plate-0013-01.webp":"ffdd38e2ce6c8f5f0aba0f556699b0713cefae42d7878442ace40921018e2a07","images/plate-0013-02.webp":"74db74d0d5e140711e50ecef96dd589efc56c26b82c1e55928e4458fbd131053","images/plate-14054-01.webp":"5f327ea75cd645193495275626318ea85406651b8b353f224e88f06c948a5fc1","images/plate-14055-01.webp":"fd159eef734c7314db335bb607c6b3f6d054cfd74de36777b0d7eb85c885e036","images/plate-14055-02.webp":"1ff70831bffb2b7f377f380d5ab579d837161bdd35a85024960f595a529fc9a2","images/plate-14055-03.webp":"68c92f46f4e19014dbd07275206edbe54c2bd2e64720bac9d4d4699f4b4276b1","images/plate-14056-01.webp":"317e7bb1c3e778e9f7785a3dcbcc49b2df174269fa01777e536e7f5f4de8e685","images/plate-14056-02.webp":"6c1be4dcffaae7752b1b1cbdc4966b15e770374de08712620d6c0fe2b186a749","images/plate-14056-03.webp":"a88a7423f7d4c359c36a28edb7c3499bce25e68a09fac84004ad8b13f4674787","images/plate-14057-01.webp":"f4f9f47ee5e710d12f5fcc91c766b7841c11784da379bbd68783c0d04eadc4ce","images/plate-14057-02.webp":"2c9e0c687a8b0783fd301a5195dea0c33ffecf3381465082599afcd2de1734de","images/plate-14057-03.webp":"f441ab5dd4e8b7383be5bff45d8ee04001c3f91756b66ee8e39726bc87665efa","images/thumb-0001-02.webp":"e61a72f1bbf9c538b63fa83bdfb80c46493c4eeced2963224ab1f4e100db4868","images/thumb-0001-03.webp":"ccd9074b1b6fbc20434d852c5dd0e28c5d645462893586b8bc8bc8500b7d5984","images/thumb-0001-04.webp":"dc68e017ef348394269c0ccf26d2b28be0e76682d4d6ea9ba2c7d213b2e3f43f","images/thumb-0001-05.webp":"b1136a458ac01686cae1f4d29ee1e47a4782d69a3469c81f22bcf534e3d79664","images/thumb-0007-02.webp":"7a8ec5f66fa2f40b5b9b9a59bd8a6999a1dcbb27ad193e7230710f57b2f90f1d","images/thumb-0007-03.webp":"5d8be7e4a0740fbe78b7e92fcf20179eb546a68ab6e139e8d0edebd7b92865e0","images/thumb-0009-03.webp":"33fc948f0fc66b7f6ee18a08b8e790432863a5b8407e826ecab834293f392d76","images/thumb-0009-04.webp":"de9ccbda92a0532dd5e71316dba432277c3dbbff11e10681bda83a0be650053d","images/thumb-0009-05.webp":"c5f7bba4a8f923a886b561ef44f8ccb16224ac4461703195d26b0080bb27e7d2","images/thumb-0011-01.webp":"78b73f98d0902017801841a82589a28d4c8a2c711dc61c600ed721c75bca3d42","images/thumb-0012-01.webp":"5e1fee988aefe66bd097af60060f6d6e00fdeeb333f73ae8fcfb4140b8085593","images/thumb-0013-01.webp":"d30b6ba5b06191051462d0455eb16434bbcc1780b52f9e65509e46697da8a5d1","images/thumb-0013-02.webp":"1f3107fc7623ab6f0ba28b96eb8062eebf50a13268750a2cef113cd5562e61df","images/thumb-14054-01.webp":"b1eae257e5aa125e9a150d23df3768c84dad2337006a170693d0765284e0834e","images/thumb-14055-01.webp":"2bda6f9b27ed10aa549724c9113a522d7d8e3f525e117d4fcec406005c7b6faf","images/thumb-14055-02.webp":"6bee54737533f80a053c949da5792471ee50000f9096b97a0eb57530af29adff","images/thumb-14055-03.webp":"2f1954b7b47f2c9d1c1b62acfa934adbaedf51407b546b18fc9b3d6e0e86b8dd","images/thumb-14056-01.webp":"142c26d67852c20c4f1f16b4fd7e734abd8273866d2e6bd6ce97d39c86e30f07","images/thumb-14056-02.webp":"2befeabc7f667db6ef62f17cf3a0b51a1a90c1faf6fd1d546e909aac4a701476","images/thumb-14056-03.webp":"f519d0844284eb39a0e4aca72a0788e69eb965346b5a13e0b8e2cde6a119ade8","images/thumb-14057-01.webp":"4502de519aaa2f722b16fdf8a04804218cdfefeef5b721ffd1d3170b15718dbd","images/thumb-14057-02.webp":"1d36694111a197ac18f1d0870b97496dafef41aa5b403d4cbf74ad7979414c95","images/thumb-14057-03.webp":"b47078b5236c03ffc2f1521d3d9471c0dcb615b0f4f70476a59c9023c4dd73ee","images/touch-icon.png":"054ca2856ce86ca5417aedc1ecbe3eee58903c6b09c4009437e95171a99cce35","index.html":"af7bf5fe9b36cb440a4eb5fabc753ad84436fedaad93dd2777381b1a65ad8688","manifest.webmanifest":"5d15912dec2ba9588e6182d694104d96224d8830491ef0ac8f1317a4ceeecac6","offline.css":"d62e2c05bc09f01cc9477296388e321e5b5be02a25d0ac9b3e8b05685ad49989","offline.js":"dec95368a6a57eb2f9d535e6bf2636cfbe28545a5b2d4ff0e93323dfa6fa9bbc","phone.css":"d77b09c88dd8c9924b3f98e285bf41e7497ca86a51ae41ac85c149823fbc1fba","portfolio.html":"76ff26c811abbc5736375f1dc7358f38933eeb8456059bd3858eb2c3668b264a","style.css":"39ac565cc323cc73123b682906f7512b0f2df701f27d19653a170b832e6985ce","atlas/live-14055-01.mp4":"354af263b4a848a79fe4ddabfdd2a02c4d1b35454b99eca16e169d02e7a5e6ed","atlas/live-14055-02.mp4":"3716377c941cd2a5635b5613f076139a2377a898eb2e3d59de7fab6f0cbcdd3a","atlas/live-14057-01.mp4":"25c907fcbd70ab6d5feb69c5cb76aa1983b218cbdd32a903652c87e9b24dd09a","atlas/live-14054-01.mp4":"56053ea2f51abcb1f9076fc1ebd3f5e94ca58b405d4989e8ef96005267811eb3","atlas/live-0001-02.mp4":"05c02ad3fa707ff5275fcff936218b238e68dec7b71c1831f9d3afd8af949642","atlas/live-0001-03.mp4":"8474ecaacc265680b49c8bfa1cb9b2a7d53b983247df78d6311132dc3fab68ec","atlas/live-0001-04.mp4":"2d0f3fc52bcaea743f813cf55c607a90fd218beb00787a4011d2557043e70e7a","atlas/live-0001-05.mp4":"c69cd5f9c16ab57520a792f70eab6a7e7554d52a7e696c0c85af20185193d963","atlas/live-14056-03.mp4":"9751a3baf91ef9b30de8690b9e500a3dcace0a4c8c71d155dff21f8af3a03d2b","atlas/live-14056-02.mp4":"1d317bfb532c41b893e72ccfae7aa3e949e8e1ea1f2381cac9a2038b132a3356","atlas/live-0007-02.mp4":"74cc9220b4166da368530bbaf0f590730256edb1e8b1b62419459bdca40f0cbd","atlas/live-0007-03.mp4":"f81166093591cbb62c1918b58bdf03464a3f38a555f3d695d5949c83c5908ffc","atlas/live-14055-03.mp4":"64438122eeef784b78ec81481eb0d049b6c943282bd2a9067cfdc7bee0cddfe6","atlas/live-14056-01.mp4":"0159cbecfb0278e502550024cb94bea21031290d2cdf436da5e9683e9d870bc3","atlas/live-14057-02.mp4":"a6c8401258a22075c823e25e734bf7b60b96403d7ca64161ffa8a3423da274eb","atlas/live-0009-03.mp4":"a944c81c1543cb5bc8e1a66e7a3cd16d4a2de2d78e0146182f019dbdba311184","atlas/live-0009-04.mp4":"0150afc2b8ce4db93205656236fe69c72a7cc1467bb58b9baa2c4f073648c7b4","atlas/live-0009-05.mp4":"ada59f56a094b78621ed3397bb6e3969e0b891f7c3c50ffc36e92a502a898def","atlas/live-14057-03.mp4":"4267e85fc2045bab6a81c61db520705a237741d35c2d88d8d61b954b8cc4c972","atlas/live-0011-01.mp4":"9b3ce19528b17ca7483738cfad51977fb15e9fcafeb47095d4f165bda7407ef6","atlas/live-0012-01.mp4":"653482b79d3d6dad49ca1cb753a40a3e87dbe3315e476d3925e1d26961aae383","atlas/live-0013-01.mp4":"939708bb134c5a8adc95307d6915dfbe90d6b4b23c4ac0665fcf0ad1a91495ed","atlas/live-0013-02.mp4":"d5b70fef207ea93df10c6565acd78df0b745de33943c1aa3cc8be4c799badd2f"};
const sizes={"atlas/AtlasSong.ttf":243012,"atlas/CormorantGaramond.ttf":195256,"atlas/amber.js":369810,"atlas/atlas-song-OFL.txt":4499,"atlas/atlas.css":46124,"atlas/atlas.js":109429,"atlas/blue.js":519701,"atlas/compact.js":1248857,"atlas/cormorantgaramond-OFL.txt":4386,"atlas/credits.html":10066,"atlas/cues-travel.js":6907087,"atlas/cues-ui.js":1894702,"atlas/cues.js":1896557,"atlas/discovery.css":5039,"atlas/discovery.js":15113,"atlas/exhibition.css":7635,"atlas/grey.js":387761,"atlas/immersion.js":10776,"atlas/mesh-worker.js":112016,"atlas/mineral.js":1556814,"atlas/motion-0011-01-small.js":664306,"atlas/motion-0011-01.js":1708207,"atlas/motion-14055-01-small.js":611733,"atlas/motion-14055-01.js":1823322,"atlas/motion-14055-02-small.js":431332,"atlas/motion-14055-02.js":1222613,"atlas/motion-14056-03-small.js":384335,"atlas/motion-14056-03.js":2142571,"atlas/motion.css":1863,"atlas/motion.js":19829,"atlas/orbit.mp3":3841964,"atlas/paper.js":13031,"atlas/planet.js":344910,"atlas/realm-10.js":540581,"atlas/realm-13.js":901541,"atlas/realm-5.js":1057258,"atlas/region-10.js":975084,"atlas/region-11.js":2161652,"atlas/region-12.js":763942,"atlas/region-13.js":833865,"atlas/region-4.js":911507,"atlas/region-5.js":995396,"atlas/region-6.js":1168827,"atlas/region-7.js":1252853,"atlas/region-8.js":878238,"atlas/region-9.js":1141818,"atlas/score-1.mp3":3202604,"atlas/score-10.mp3":3202604,"atlas/score-11.mp3":3202604,"atlas/score-12.mp3":2881964,"atlas/score-13.mp3":2881964,"atlas/score-4.mp3":2722604,"atlas/score-5.mp3":3202604,"atlas/score-6.mp3":3202604,"atlas/score-7.mp3":3202604,"atlas/score-8.mp3":2722604,"atlas/score-9.mp3":3202604,"atlas/sound.css":2887,"atlas/sound.js":89605,"atlas/spatial-1-air.mp3":1281068,"atlas/spatial-1-bass.mp3":1601324,"atlas/spatial-1-bed.mp3":2241836,"atlas/spatial-1-focus.mp3":1281068,"atlas/spatial-1-rest.mp3":2241836,"atlas/spatial-1-room.flac":188304,"atlas/spatial-10-air.mp3":1281068,"atlas/spatial-10-bass.mp3":1601324,"atlas/spatial-10-bed.mp3":2241836,"atlas/spatial-10-focus.mp3":1281068,"atlas/spatial-10-rest.mp3":2241836,"atlas/spatial-10-room.flac":176010,"atlas/spatial-11-air.mp3":1281068,"atlas/spatial-11-bass.mp3":1601324,"atlas/spatial-11-bed.mp3":2241836,"atlas/spatial-11-focus.mp3":1281068,"atlas/spatial-11-rest.mp3":2241836,"atlas/spatial-11-room.flac":158950,"atlas/spatial-12-air.mp3":1152812,"atlas/spatial-12-bass.mp3":1441004,"atlas/spatial-12-bed.mp3":2017388,"atlas/spatial-12-focus.mp3":1152812,"atlas/spatial-12-rest.mp3":2017388,"atlas/spatial-12-room.flac":112723,"atlas/spatial-13-air.mp3":1152812,"atlas/spatial-13-bass.mp3":1441004,"atlas/spatial-13-bed.mp3":2017388,"atlas/spatial-13-focus.mp3":1152812,"atlas/spatial-13-rest.mp3":2017388,"atlas/spatial-13-room.flac":112712,"atlas/spatial-4-air.mp3":1089068,"atlas/spatial-4-bass.mp3":1361324,"atlas/spatial-4-bed.mp3":1905836,"atlas/spatial-4-focus.mp3":1089068,"atlas/spatial-4-rest.mp3":1905836,"atlas/spatial-4-room.flac":112649,"atlas/spatial-5-air.mp3":1281068,"atlas/spatial-5-bass.mp3":1601324,"atlas/spatial-5-bed.mp3":2241836,"atlas/spatial-5-focus.mp3":1281068,"atlas/spatial-5-rest.mp3":2241836,"atlas/spatial-5-room.flac":140653,"atlas/spatial-6-air.mp3":1281068,"atlas/spatial-6-bass.mp3":1601324,"atlas/spatial-6-bed.mp3":2241836,"atlas/spatial-6-focus.mp3":1281068,"atlas/spatial-6-rest.mp3":2241836,"atlas/spatial-6-room.flac":190165,"atlas/spatial-7-air.mp3":1281068,"atlas/spatial-7-bass.mp3":1601324,"atlas/spatial-7-bed.mp3":2241836,"atlas/spatial-7-focus.mp3":1281068,"atlas/spatial-7-rest.mp3":2241836,"atlas/spatial-7-room.flac":241306,"atlas/spatial-8-air.mp3":1089068,"atlas/spatial-8-bass.mp3":1361324,"atlas/spatial-8-bed.mp3":1905836,"atlas/spatial-8-focus.mp3":1089068,"atlas/spatial-8-rest.mp3":1905836,"atlas/spatial-8-room.flac":146259,"atlas/spatial-9-air.mp3":1281068,"atlas/spatial-9-bass.mp3":1601324,"atlas/spatial-9-bed.mp3":2241836,"atlas/spatial-9-focus.mp3":1281068,"atlas/spatial-9-rest.mp3":2241836,"atlas/spatial-9-room.flac":301714,"atlas/trail.js":4401,"atlas/works.js":15010,"atlas/world.js":3166003,"gallery.js":19854,"images/atlas-mark.png":30644,"images/icon-192.png":5509,"images/icon-512.png":14411,"images/lumen.png":31239,"images/plate-0001-02.webp":1133128,"images/plate-0001-03.webp":1461436,"images/plate-0001-04.webp":1287684,"images/plate-0001-05.webp":1213952,"images/plate-0007-02.webp":1187880,"images/plate-0007-03.webp":2561838,"images/plate-0009-03.webp":1200084,"images/plate-0009-04.webp":884040,"images/plate-0009-05.webp":989100,"images/plate-0011-01.webp":1295076,"images/plate-0012-01.webp":1448642,"images/plate-0013-01.webp":3173168,"images/plate-0013-02.webp":1003164,"images/plate-14054-01.webp":2007006,"images/plate-14055-01.webp":1639656,"images/plate-14055-02.webp":1007416,"images/plate-14055-03.webp":1026704,"images/plate-14056-01.webp":1790330,"images/plate-14056-02.webp":1468112,"images/plate-14056-03.webp":2178564,"images/plate-14057-01.webp":1017266,"images/plate-14057-02.webp":1451878,"images/plate-14057-03.webp":1225422,"images/thumb-0001-02.webp":63622,"images/thumb-0001-03.webp":61426,"images/thumb-0001-04.webp":71510,"images/thumb-0001-05.webp":48794,"images/thumb-0007-02.webp":63526,"images/thumb-0007-03.webp":91232,"images/thumb-0009-03.webp":59084,"images/thumb-0009-04.webp":58862,"images/thumb-0009-05.webp":56044,"images/thumb-0011-01.webp":85816,"images/thumb-0012-01.webp":44262,"images/thumb-0013-01.webp":88520,"images/thumb-0013-02.webp":50258,"images/thumb-14054-01.webp":82442,"images/thumb-14055-01.webp":97386,"images/thumb-14055-02.webp":56906,"images/thumb-14055-03.webp":62764,"images/thumb-14056-01.webp":80520,"images/thumb-14056-02.webp":70386,"images/thumb-14056-03.webp":103998,"images/thumb-14057-01.webp":47792,"images/thumb-14057-02.webp":77710,"images/thumb-14057-03.webp":48532,"images/touch-icon.png":5113,"index.html":26691,"manifest.webmanifest":343,"offline.css":1351,"offline.js":13021,"phone.css":55486,"portfolio.html":9103,"style.css":42038,"atlas/live-14055-01.mp4":4599564,"atlas/live-14055-02.mp4":6903237,"atlas/live-14057-01.mp4":2885400,"atlas/live-14054-01.mp4":8638596,"atlas/live-0001-02.mp4":10213308,"atlas/live-0001-03.mp4":9650878,"atlas/live-0001-04.mp4":6999331,"atlas/live-0001-05.mp4":10360241,"atlas/live-14056-03.mp4":5877348,"atlas/live-14056-02.mp4":5377204,"atlas/live-0007-02.mp4":5605484,"atlas/live-0007-03.mp4":7034882,"atlas/live-14055-03.mp4":3792299,"atlas/live-14056-01.mp4":4655433,"atlas/live-14057-02.mp4":5036832,"atlas/live-0009-03.mp4":4303854,"atlas/live-0009-04.mp4":3475332,"atlas/live-0009-05.mp4":3947597,"atlas/live-14057-03.mp4":3140679,"atlas/live-0011-01.mp4":3939095,"atlas/live-0012-01.mp4":3774671,"atlas/live-0013-01.mp4":3850500,"atlas/live-0013-02.mp4":2821006};
const root=self.registration.scope;
const prefix='yuxiao:'+new URL(root).pathname+':';
const edition=prefix+'c20630717820f662';
const url=name=>new URL(name,root).href;
const names=Object.keys(files);
const receipt=url('.saved');
const total=names.length;
const length=names.reduce((sum,name)=>sum+(sizes[name]||0),0);
const error=reason=>Object.assign(new Error(reason),{reason});
const reason=e=>e?.name==='QuotaExceededError'?'quota':e?.reason||'storage';
let job,ready=false;
async function tell(data) {
  // Closing the menu, switching tabs or losing a client must not abort a save.
  try {
    for (const client of await self.clients.matchAll({includeUncontrolled:true})) {
      if (client.url.startsWith(root)) client.postMessage(data);
    }
  } catch {}
}
async function previous() {
  for (const key of (await caches.keys()).reverse()) {
    if (!key.startsWith(prefix)||key===edition) continue;
    const cache=await caches.open(key);
    const marker=await cache.match(receipt);
    if (marker) return {cache,hashes:await marker.json().catch(()=>({}))};
  }
}
async function verify(response,name) {
  if (!response || response.status!==200 || response.redirected) return;
  const bytes=await response.arrayBuffer();
  if (sizes[name] && bytes.byteLength!==sizes[name]) return;
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  if (Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==files[name]) return;
  return new Response(bytes,{headers:{
    'Content-Type':response.headers.get('Content-Type')||'application/octet-stream',
    'Content-Length':String(bytes.byteLength)
  }});
}
function task(update=false) {
  return {
    data:{type:update?'atlas-upgrade':'atlas-copy',state:'busy',total,length,done:0,bytes:0,retries:0},
    active:new Set(),last:0,stopped:null
  };
}
function stop(t,err) {
  if (!t.stopped) t.stopped=err;
  for (const controller of t.active) controller.abort();
}
function report(t,state,extra={}) {
  const now=Date.now();
  Object.assign(t.data,{state},extra);
  if (state==='busy' && now-t.last<180) return;
  t.last=now;
  return tell(t.data);
}
async function download(t,name) {
  for (let attempt=0;!t.stopped;attempt++) {
    const c=new AbortController();
    t.active.add(c);
    const timeout=setTimeout(()=>c.abort(),45000);
    try {
      const res=await fetch(url(name)+'?v='+files[name].slice(0,16),{
        cache:'no-store',redirect:'error',signal:c.signal
      });
      if (res.status!==200) {
        const transient=res.status>=500 || res.status===408 || res.status===429;
        throw error(transient?'network':'unavailable');
      }
      const response=await verify(res,name);
      if (!response) throw error('integrity');
      return response;
    } catch (e) {
      if (t.stopped) throw t.stopped;
      if (e.reason && e.reason!=='network') throw e;
      if (attempt>=2 || self.navigator.onLine===false) throw error('network');
      t.data.retries++;
    } finally {
      clearTimeout(timeout);
      t.active.delete(c);
    }
    await new Promise(resolve=>setTimeout(resolve,attempt?1200:350));
  }
  throw t.stopped;
}
async function inventory(cache) {
  const keys=new Set((await cache.keys()).map(r=>r.url));
  const saved=names.filter(n=>keys.has(url(n)));
  const complete=keys.has(receipt) && saved.length===total;
  if (keys.has(receipt) && !complete) await cache.delete(receipt);
  return {complete,done:saved.length,bytes:saved.reduce((sum,n)=>sum+(sizes[n]||0),0)};
}
async function save(t,cache,old) {
  await report(t,'busy');
  // Keep the quota estimate advisory: Safari and private sessions may return
  // rounded numbers. Actual writes determine whether the save can continue.
  if (length && self.navigator.storage?.estimate) {
    try {
      const {usage,quota}=await self.navigator.storage.estimate();
      const inv=await inventory(cache);
      if (quota>0 && quota-usage<length-inv.bytes) t.data.tight=true;
    } catch {}
  }
  const queue=names.slice().sort((a,b)=>(sizes[b]||0)-(sizes[a]||0));
  async function next() {
    while (queue.length && !t.stopped) {
      const name=queue.shift(),key=url(name);
      try {
        // Recheck hashes on resume and when copying from an older cache.
        let stored=await verify(await cache.match(key),name);
        if (!stored) {
          if (old && old.hashes[name]===files[name]) stored=await verify(await old.cache.match(key),name);
          if (!stored) stored=await download(t,name);
          await cache.put(key,stored);
        }
        t.data.done++;
        t.data.bytes+=sizes[name]||0;
        await report(t,'busy');
      } catch (err) {stop(t,err);}
    }
  }
  await Promise.all([next(),next(),next()]);
  if (t.stopped) throw t.stopped;
  if (t.data.done!==total || (await inventory(cache)).done!==total) throw error('storage');
  await cache.put(receipt,new Response(JSON.stringify(files)));
  ready=true;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const old=await previous();
  if (!old) return;
  const t=task(true);
  try {await save(t,await caches.open(edition),old);}
  catch (err) {
    await report(t,'retry',{reason:reason(err)});
    throw err;
  }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key!==edition) await caches.delete(key);
  }
  await self.clients.claim();
})()));
async function handle(command) {
  if (job) {
    if (command==='pause') stop(job,error('paused'));
    return tell(job.data);
  }
  const cache=await caches.open(edition);
  const inv=await inventory(cache);
  if (job) return tell(job.data);
  ready=inv.complete;
  if (ready) return tell({type:'atlas-copy',state:'saved'});
  if (command!=='save') {
    return tell({type:'atlas-copy',state:inv.done?'retry':'idle',reason:'partial',length,total,...inv});
  }
  const t=job=task();
  try {
    await save(t,cache,null);
    await report(t,'saved');
  } catch (err) {
    await report(t,'retry',{reason:reason(err)});
  } finally {job=null;}
}
self.addEventListener('message',event=>{
  if (!event.source?.url.startsWith(root)) return;
  if (event.data==='activate') {event.waitUntil(self.skipWaiting());return;}
  if (!['save','status','pause'].includes(event.data)) return;
  event.waitUntil(handle(event.data).catch(err=>tell({type:'atlas-copy',state:'retry',reason:reason(err)})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if (req.method!=='GET' || !req.url.startsWith(root)) return;
  const name=req.url.slice(root.length).split(/[?#]/,1)[0] || 'index.html';
  // A saved invitation icon should still work in a captive portal or outage.
  if (name==='install.html' && req.mode==='navigate') {
    event.respondWith((async()=>{
      let response;
      try {response=await fetch(req);if (response.ok) return response;} catch {}
      const cache=await caches.open(edition);
      if (await cache.match(receipt)) {
        const index=await cache.match(url('index.html'));
        if (index) return index;
      }
      return response||Response.error();
    })());
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(files,name)) return;
  event.respondWith((async()=>{
    try {
      const cache=await caches.open(edition);
      if (!ready) ready=!!await cache.match(receipt);
      if (ready) {
        const stored=await cache.match(url(name));
        if (stored) {
          const range=req.headers.get('Range');
          if (range && /\.(mp3|flac)$/i.test(name)) {
            const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
            const data=await stored.blob(),size=data.size;
            const start=match?.[1]?Number(match[1]):Math.max(0,size-Number(match?.[2]));
            const end=match?.[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
            if (!match || start>end || !Number.isFinite(start)) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
            return new Response(data.slice(start,end+1),{status:206,headers:{
              'Content-Type':stored.headers.get('Content-Type'),'Accept-Ranges':'bytes',
              'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size
            }});
          }
          return stored;
        }
      }
    } catch { /* Network remains available if storage is denied. */ }
    return fetch(req);
  })());
});
