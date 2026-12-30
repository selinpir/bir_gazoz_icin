// IDs remain stable when a line is edited. Optional audio paths are relative to public/.
export type Line={id:string,speaker:string,text:string,audio?:string}
const voice=(speaker:string)=>(id:string,text:string):Line=>({id,speaker,text,audio:'/audio/dialogues/'+id+'.mp3'})
const girl=voice('Karakter'),rooster=voice('Horoz'),king=voice('Kral')
const veteran=voice('Gladyatör'),boxer=voice('Kabadayı'),merchant=voice('Yasin')
const cemal=voice('Cemal'),emperor=voice('İmparator'),student=voice('Öğrenci')

export const opening=[
  girl('bet.bored',"Bütün gün burada mı duruyorsun?"),
  rooster('bet.photo',"Gündüzleri biraz kalabalık oluyor ama alıştım."),
  girl('bet.arrival',"Sıkılmıyor musun?"),
  rooster('bet.why',"Eskiden arkadaşlar gelirdi. Şimdi biri yaylada, biri çarşıda, öbürü hâlâ üniversitede."),
  girl('bet.again',"Sen git yanlarına."),
  rooster('bet.more',"Bir düşün bakalım, neden gidemiyor olabilirim?"),
  girl('bet.disadvantage',"Doğru."),
  rooster('bet.friends',"Bizim eskiden bir turnuvamız vardı. Yedi kişiyle karşılaşırdık. Benim yerime katılmak ister misin?"),
  girl('bet.stakes',"Tanımadığım yedi kişiyle dövüşmemi mi istiyorsun?"),
  rooster('bet.offer',"Öyle söyleyince biraz kötü oldu."),
  girl('bet.reward',"Karşılığında ne alacağım?"),
  rooster('bet.soda',"Gazoz ısmarlarım."),
  girl('bet.deal',"Zafer Gazozu?"),
  rooster('bet.answer',"Başka ne olacak?")
]

export const story={
  king:{
    intro:[
      king('king.guest',"Horoz sonunda birini bulmuş. Kaç senedir söylüyorum ona, temsilci gönderiyorsan düzgün birini gönder diye."),
      girl('king.pool',"Daha tanışmadık bile."),
      king('king.light',"Önceki turnuvada beni son sıraya koydu. Herkes yorulmuştu, kimse benimle karşılaşmak istemedi."),
      girl('king.matter',"Bu sefer ilk sıradasın."),
      king('king.rivalry',"İyi. En azından bahanen olmayacak.")
    ],
    win:[
      king('king.yield',"Tamam, bu sefer bir şey söyleyemem."),
      girl('king.pleased',"Sonunda memnun edebildik seni."),
      king('king.next',"Hierapolis'e geç. İhtiyarın haberi vardır. Yalnız ona yaşlı olduğunu söyleme.")
    ]
  },
  veteran:{
    intro:[
      veteran('vet.training',"Kireçli seni gönderdi herhalde."),
      girl('vet.first',"Evet. Bir de size söylememem gereken bir şey varmış."),
      veteran('vet.age',"Yaşlı olduğumu mu söyledi?"),
      girl('vet.deny',"Ben söylemedim."),
      veteran('vet.knee',"Geçen turnuvada sırf dizim ağrıyor diye benimle karşılaşmak istemediler. Sanki ölecekmişim gibi davranıyorlar."),
      girl('vet.question',"Gerçekten iyi misiniz?"),
      veteran('vet.audience',"İyiyim. Sen beni düşünme, kendine dikkat et.")
    ],
    win:[
      veteran('vet.yield',"Şimdi gidip hepsine anlatacaklar."),
      girl('vet.linger',"İsterseniz aramızda kalabilir."),
      veteran('vet.year',"Yok, söyle. Ben de hakkımla kaybettim.")
    ]
  },
  boxer:{
    intro:[
      boxer('square.sent',"Sen sabahtan beri konuşulan kişisin galiba."),
      girl('square.bet',"Bu şehirde bir şey gizlemek mümkün değil mi?"),
      boxer('square.news',"Pek değil. İhtiyarla da karşılaşmışsın."),
      girl('square.passed',"Geçtim onu."),
      boxer('square.last',"Güzel. Geçen turnuvada beni o yenmişti."),
      girl('square.rematch',"Rövanşı ondan alsana."),
      boxer('square.ready',"Alacağım zaten. Ama önce seninle karşılaşalım.")
    ],
    win:[
      boxer('square.yield',"İhtiyar bunu öğrenmese iyiydi."),
      girl('square.secret',"Biraz önce hiçbir şey gizlenmiyor dedin."),
      boxer('square.next',"Haklısın. Neyse, Yasin abiye uğra. Dükkânı kapatmadan yetiş.")
    ]
  },
  merchant:{
    intro:[
      merchant('bazaar.nephew',"Hoş geldin. Telefonda anlattılar. Senin yüzünden çocuklar sabahtan beri beni arıyor."),
      girl('bazaar.towel',"Müsait değilseniz sonra gelebilirim."),
      merchant('bazaar.calls',"Yok, yok. Zaten senelerdir bir türlü denk getiremedik şu turnuvayı."),
      girl('bazaar.enter',"Siz de eskiden düzenli katılıyor muydunuz?"),
      merchant('bazaar.organizer',"Düzenleyen bendim. Sonra dükkânı devraldım. Cemal yaylaya çıktı, herkes bir tarafa dağıldı."),
      girl('bazaar.wait',"Bugün iyi denk geldi o zaman."),
      merchant('bazaar.outside',"Geldi. Hadi şu işi dükkânın dışında halledelim.")
    ],
    win:[
      merchant('bazaar.yield',"İyi geldi vallahi. Akşama kadar oturuyorum burada."),
      girl('bazaar.return',"Bir dahaki turnuvayı da siz düzenlersiniz."),
      merchant('bazaar.degree',"Önce şu siparişleri yetiştireyim. Cemal'e selam söyle, telefonlarıma da dönsün artık.")
    ]
  },
  hermit:{
    intro:[
      cemal('hill.tired',"Aşağıdakilerden mi geliyorsun?"),
      girl('hill.fifth',"Yasin abi selam söyledi. Telefonlarını da açmıyormuşsun."),
      cemal('hill.seat',"Açsam aşağı çağıracak."),
      girl('hill.rest',"Görüşmek istemiyor musun?"),
      cemal('hill.return',"İstiyorum da... Uzun zaman oldu. İnsan bir süre sonra nasıl geri döneceğini bilemiyor."),
      girl('hill.friends',"Bugün herkes birbirinden bahsediyor zaten."),
      cemal('hill.plan',"Horoz yine bir şeyler karıştırmış desene."),
      girl('hill.yes',"Bayağı."),
      cemal('hill.spar',"İyi yapmış. Hadi, eski günlerin hatırına.")
    ],
    win:[
      cemal('hill.view',"Yasin'e söyle, haftaya dükkânına uğrayacağım."),
      girl('hill.time',"Kendin arayıp söylesene."),
      cemal('hill.call',"Doğru diyorsun. Arayayım.")
    ]
  },
  emperor:{
    intro:[
      emperor('ruins.purpose',"Nihayet. Güneş batacak neredeyse."),
      girl('ruins.bet',"Herkesin beni beklediğini baştan söyleselerdi daha erken çıkardım."),
      emperor('ruins.stakes',"Yıllardır bekliyorum ben. Birkaç saatin önemi yok."),
      girl('ruins.long',"Sizin horozla aranız nasıl?"),
      emperor('ruins.rival',"Kendisiyle anlaşamadığımız çok konu var. Özellikle kimin daha iyi olduğu konusunda."),
      girl('ruins.today',"Bunu bugün çözüyoruz işte."),
      emperor('ruins.choice',"Bakalım. Umarım seni seçerken yanılmamıştır.")
    ],
    win:[
      emperor('ruins.left',"Bu defa iyi bir temsilci bulmuş."),
      girl('ruins.one',"Bunu kendisine iletirim."),
      emperor('ruins.praise',"İlet. İltifat ettiğimi de fazla yayma.")
    ]
  },
  student:{
    intro:[
      student('campus.break',"Geldin sonunda. Tezi bırakıp seni bekliyorum."),
      girl('campus.last',"Bitmesine ne kadar kaldı?"),
      student('campus.soon',"Geçen sene de iki hafta kalmıştı."),
      girl('campus.bye',"Kolay gelsin."),
      student('campus.story',"Horozun yanına ilk gittiğimde mezuniyetimi kutlayacaktık. O zamandan beri turnuva lafını duyuyorum."),
      girl('campus.today',"Bugün en azından turnuvayı bitirebiliriz."),
      student('campus.start',"İşte o yüzden kabul ettim zaten. Bir şeyin de başladığı gün bitmesini istiyorum.")
    ],
    win:[
      student('campus.done',"En azından bunu bitirdik."),
      girl('campus.invite',"Şimdi sırada tez var."),
      student('campus.yield',"Birazdan ona da bakacağım."),
      girl('campus.when',"Birazdan mı?"),
      student('campus.coffee',"Tamam ya, şimdi.")
    ]
  },
}

export const ending=[
  rooster('end.seven',"Hepsiyle karşılaştın mı?"),
  girl('end.love',"Hepsiyle."),
  rooster('end.cemal',"Cemal ne yapıyormuş?"),
  girl('end.visit',"Yasin abiyi arayacakmış. Haftaya görüşecekler."),
  rooster('end.friends',"İyi olmuş. Yıllardır birbirlerini aramıyorlar."),
  girl('end.reason',"Senin de asıl derdin turnuva değilmiş sanki."),
  rooster('end.victory',"Turnuvayı kazanmak da güzeldir."),
  girl('end.trip',"Bütün Denizli'yi dolaştım bugün."),
  rooster('end.bored',"Nasılmış?"),
  girl('end.city',"Güzelmiş. Ama çok yoruldum."),
  rooster('end.again',"Yine gelirsin."),
  girl('end.cold',"Gazozu ver artık.")
]

export const epilogue=[student('campus.twoweeks','İki hafta daha lazım.')]

// Only lines approved in SENARYO.md may be recorded.
const approvedIds=new Set([
  'campus.twoweeks',
  'bet.bored','bet.photo','bet.arrival','bet.why','bet.again','bet.more','bet.disadvantage','bet.friends','bet.stakes','bet.offer','bet.reward','bet.soda','bet.deal','bet.answer',
  'king.guest','king.pool','king.light','king.matter','king.rivalry',
  'king.yield','king.pleased','king.next',
  'vet.training','vet.first','vet.age','vet.deny','vet.knee','vet.question','vet.audience',
  'vet.yield','vet.linger','vet.year',
  'square.sent','square.bet','square.news','square.passed','square.last','square.rematch','square.ready',
  'square.yield','square.secret','square.next',
  'bazaar.nephew','bazaar.towel','bazaar.calls','bazaar.enter','bazaar.organizer','bazaar.wait','bazaar.outside',
  'bazaar.yield','bazaar.return','bazaar.degree',
  'hill.tired','hill.fifth','hill.seat','hill.rest','hill.return','hill.friends','hill.plan','hill.yes','hill.spar',
  'hill.view','hill.time','hill.call',
  'ruins.purpose','ruins.bet','ruins.stakes','ruins.long','ruins.rival','ruins.today','ruins.choice',
  'ruins.left','ruins.one','ruins.praise',
  'campus.break','campus.last','campus.soon','campus.bye','campus.story','campus.today','campus.start',
  'campus.done','campus.invite','campus.yield','campus.when','campus.coffee',
  'end.seven','end.love','end.cemal','end.visit','end.friends','end.reason','end.victory','end.trip','end.bored','end.city','end.again','end.cold'
])
export const approvedLines=[...opening,...Object.values(story).flatMap(s=>[...s.intro,...s.win]),...ending,...epilogue]
  .filter(line=>approvedIds.has(line.id))
