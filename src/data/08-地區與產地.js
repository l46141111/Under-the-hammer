/* ================= 地區與產地（皆為真實地點） ================= */
const REG={
  tw:{name:'台灣',fare:0},
  us:{name:'美國',fare:45000,stay:3000,note:'付費採集場'},
  uk:{name:'英國',fare:42000,stay:4500,note:'在海灘上撿'},
  de:{name:'德國',fare:40000,stay:3500,note:'開放給業餘採集者的採石場'},
  mm:{name:'緬甸',fare:25000,stay:1200,note:'只能逛市集',mk:{title:'緬甸 曼德勒',meta:'外國人不能自行採礦',note:'外國人進入抹谷需要特別許可和嚮導，寶石也只能透過政府許可的商人購買和出口。在緬甸，你沒辦法自己採集。',dest:'翡翠賭石、紅寶石和尖晶石原石。外國人不能自行採礦。'}},
  ma:{name:'摩洛哥',fare:48000,stay:1500,note:'只能逛化石店',mk:{title:'摩洛哥 Erfoud',meta:'化石店一間接著一間',note:'Erfoud 一帶的化石，多半是當地人挖出來、再賣給店家的。這一趟只逛店，不自己挖。',dest:'三葉蟲和直角石磨光片，價錢比台灣和美國便宜，但補過、拼過、翻模的不少。'}}
};
const siteShut=id=>{const t=SITES[id||S.site];return !!(t&&t.shut&&t.shut.includes(seasonOf(S.day)));};
const SITES={
  dahan:{region:'tw',name:'桃園 大溪 大漢溪內柵',short:'大溪 大漢溪',strat:'桂竹林層',age:'中新世晚期至上新世早期，約 900 萬–400 萬年前',fare:300,rows:[
    {name:'河床礫石',rk:'gravel',hp:1,take:.7,con:[['oyster',.12],['snail',.1]]},
    {name:'砂岩層',rk:'sand',hp:1,take:.85,con:[['sanddollar',.22],['snail',.14]]},
    {name:'含化石砂岩',rk:'sand',hp:2,take:.9,con:[['crab',.18],['sanddollar',.15],['oyster',.1]]},
    {name:'泥質砂岩',rk:'mud',hp:2,take:.85,con:[['crab',.12],['sharktooth',.05],['snail',.12]]},
    {name:'貝殼碎屑層',rk:'shell',hp:2,take:.9,con:[['oyster',.35],['sharktooth',.04]]}]},
  shuinan:{region:'tw',name:'新北 瑞芳 水湳洞',short:'瑞芳 水湳洞',strat:'南港層',age:'中新世中期，約 1500 萬年前',fare:400,warn:'這裡現在是地質公園。真的去玩時，化石看看就好，不要敲、也不要帶走。',rows:[
    {name:'頭帕海膽層',rk:'sand',hp:2,take:.85,con:[['cid_spine',.28],['cidaroid',.025]]},
    {name:'砂頁岩互層',rk:'shale',hp:1,take:.8,con:[['snail',.1],['trace',.08]]},
    {name:'心形海膽層',rk:'sand',hp:2,take:.85,con:[['heart_urchin',.25],['shell',.12]]},
    {name:'貝類碎屑層',rk:'shell',hp:1,take:.85,con:[['shell',.3]]},
    {name:'星盾海膽層',rk:'sand',hp:2,take:.9,con:[['star_urchin',.3],['trace',.12]]}]},
  cailiao:{region:'tw',name:'台南 左鎮 菜寮溪',short:'左鎮 菜寮溪',strat:'崎頂層',age:'更新世，約 99 萬–46 萬年前',fare:600,rows:[
    {name:'河床礫石',rk:'gravel',hp:1,take:.7,con:[['oyster',.12],['shell',.12],['deer',.02]]},
    {name:'泥岩層',rk:'mud',hp:1,take:.85,con:[['shell',.22],['urchin_tw',.07]]},
    {name:'砂岩層',rk:'sand',hp:2,take:.85,con:[['sharktooth',.06],['shell',.18],['urchin_tw',.05]]},
    {name:'含骨砂礫',rk:'bonebed',hp:2,take:.9,con:[['deer',.07],['eleph',.03],['rhino',.006]]},
    {name:'深層泥岩',rk:'mud',hp:3,take:.9,con:[['whale',.05],['urchin_tw',.08],['sharktooth',.05]]}]},
  toukou:{region:'tw',name:'屏東 恆春 頭溝',short:'恆春 頭溝',strat:'四溝層',age:'更新世晚期，約 14 萬–9 萬年前（定年還有爭議）',fare:2000,big:{id:'big_hcwhale',p:.08,need:60,ship:8000,rows:[3,4],once:true},rows:[
    {name:'溪床轉石',rk:'gravel',hp:1,take:.7,con:[['shell',.14],['hcdeer',.02]]},
    {name:'泥質粉砂岩',rk:'szsilt',hp:1,take:.85,con:[['shell',.2],['turfil',.14],['clio',.06]]},
    {name:'含貝殼粉砂岩',rk:'szsand',hp:2,take:.85,con:[['turfil',.18],['pecten',.12],['shell',.1],['bonnet',.08],['clio',.08],['murexl',.03]]},
    {name:'泥岩層',rk:'mud',hp:2,take:.9,con:[['turfil',.14],['pecten',.1],['clio',.12],['shell',.1],['bonnet',.04]]},
    {name:'深層泥岩',rk:'mud',hp:3,take:.9,con:[['clio',.14],['turfil',.12],['shell',.1],['whale',.05]]}]},
  sankou:{region:'tw',name:'屏東 恆春 三溝',short:'恆春 三溝',strat:'四溝層',age:'更新世晚期，約 14 萬–9 萬年前（定年還有爭議）',fare:2000,rows:[
    {name:'溪床轉石',rk:'gravel',hp:1,take:.7,con:[['shell',.14],['hcdeer',.03]]},
    {name:'局限潟湖泥質粉砂岩',rk:'szsilt',hp:1,take:.85,con:[['turfil',.14],['shell',.08],['clio',.02]]},
    {name:'開放潟湖粉砂岩',rk:'szsand',hp:2,take:.85,con:[['turfil',.2],['pinna',.12],['tusk',.1],['clio',.1],['shell',.08]]},
    {name:'貝殼密集層',rk:'shell',hp:2,take:.9,con:[['turfil',.18],['pecten',.14],['shell',.12],['bonnet',.08],['pinna',.06],['clio',.05],['morum',.05],['murexl',.05]]},
    {name:'開放潟湖粉砂岩',rk:'szsand',hp:2,take:.9,con:[['clio',.18],['turfil',.14],['tusk',.12],['pecten',.08]]}]},
  szekou:{region:'tw',name:'屏東 恆春 四溝',short:'恆春 四溝',strat:'四溝層',age:'更新世晚期，約 14 萬–9 萬年前（定年還有爭議）',fare:2000,rows:[
    {name:'溪床轉石',rk:'gravel',hp:1,take:.7,con:[['tegil',.14],['murex',.08],['hcdeer',.02]]},
    {name:'泥質粉砂岩',rk:'szsilt',hp:1,take:.85,con:[['tegil',.2],['macroph',.06]]},
    {name:'含貝殼粉砂岩',rk:'szsand',hp:2,take:.85,con:[['tegil',.18],['murex',.14],['turfil',.1],['pinna',.08],['pecten',.08],['tusk',.06]]},
    {name:'含結核砂質泥岩',rk:'mud',hp:2,take:.9,con:[['charyb',.18],['macroph',.12],['murex',.08]]},
    {name:'含結核粉砂岩',rk:'szsand',hp:3,take:.9,con:[['charyb',.2],['macroph',.12],['pagrus',.012]]}]},
  sanzhan:{region:'tw',name:'花蓮 三棧溪',short:'花蓮 三棧溪',strat:'中央山脈東翼變質岩（河床轉石）',age:'變質岩',fare:1500,rows:[
    {name:'大理岩卵石',rk:'marble',hp:1,take:0,miss:'只是大理岩',con:[]},
    {name:'片岩卵石',rk:'schist',hp:2,take:.8,con:[['garnet',.12]]},
    {name:'錳質岩塊',rk:'mn',hp:2,take:.85,con:[['rosestone',.35]]},
    {name:'石英脈轉石',rk:'qvein',hp:2,take:.8,con:[['quartz_tw',.3]]},
    {name:'大型錳質轉石',rk:'mn',hp:3,take:.9,con:[['rosestone',.5]]}]},
  dulan:{region:'tw',name:'台東 都蘭山',short:'台東 都蘭山',strat:'海岸山脈火山岩',age:'火山岩',fare:1800,rows:[
    {name:'火山角礫岩',rk:'volc',hp:2,take:.6,con:[['chalcedony',.08]]},
    {name:'火山岩',rk:'volc',hp:2,take:.4,con:[]},
    {name:'熱液石英脈',rk:'qvein',hp:2,take:.8,con:[['chalcedony',.25],['quartz_tw',.15]]},
    {name:'含銅熱液脈',rk:'cuvein',hp:3,take:.85,con:[['bluechal',.2],['chalcedony',.2]]},
    {name:'火山角礫岩',rk:'volc',hp:2,take:.6,con:[['chalcedony',.1],['bluechal',.04]]}]},
  udig:{region:'us',name:'猶他州 Delta 三葉蟲採集場',short:'猶他州 Delta',strat:'Wheeler 頁岩',age:'寒武紀苗嶺世（舊稱中寒武世），約 5.07 億年前',fare:2000,rows:[
    {name:'風化頁岩',rk:'wheeler',hp:1,take:.85,con:[['elrathia',.25],['peronopsis',.08]]},
    {name:'Wheeler 頁岩',rk:'wheeler',hp:1,take:.9,con:[['elrathia',.32],['peronopsis',.1]]},
    {name:'Wheeler 頁岩',rk:'wheeler',hp:1,take:.9,con:[['elrathia',.32],['asaphiscus',.02]]},
    {name:'較硬的頁岩',rk:'wheeler',hp:2,take:.9,con:[['elrathia',.3],['asaphiscus',.04],['peronopsis',.1]]},
    {name:'較硬的頁岩',rk:'wheeler',hp:2,take:.9,con:[['elrathia',.28],['asaphiscus',.05]]}]},
  kemmerer:{region:'us',name:'懷俄明州 Kemmerer 魚化石採集場',short:'懷俄明州 Kemmerer',strat:'Green River 層 Fossil Butte 段',age:'始新世早期，約 5200 萬年前',fare:2000,rows:[
    {name:'表層頁岩',rk:'green',hp:1,take:.8,con:[['knightia',.2]]},
    {name:'含魚頁岩',rk:'green',hp:1,take:.9,con:[['knightia',.32],['gr_insect',.02]]},
    {name:'含魚頁岩',rk:'green',hp:1,take:.9,con:[['knightia',.3],['diplomystus',.05]]},
    {name:'厚層頁岩',rk:'green',hp:2,take:.9,con:[['knightia',.25],['diplomystus',.07],['mioplosus',.02]]},
    {name:'厚層頁岩',rk:'green',hp:2,take:.9,con:[['knightia',.25],['mioplosus',.03],['gr_insect',.03]]}]},
  mtida:{region:'us',name:'阿肯色州 Mount Ida 石英礦場',short:'阿肯色州 Mount Ida',strat:'Ouachita 山脈石英脈',age:'石英脈',fare:2000,rows:[
    {name:'紅土',rk:'clay',hp:1,take:.7,con:[['ark_quartz',.25]]},
    {name:'紅土',rk:'clay',hp:1,take:.7,con:[['ark_quartz',.28]]},
    {name:'風化岩層',rk:'clay',hp:1,take:.8,con:[['ark_quartz',.3]]},
    {name:'石英脈',rk:'qvein',hp:2,take:.85,con:[['ark_quartz',.35],['ark_cluster',.06]]},
    {name:'石英脈深處',rk:'qvein',hp:3,take:.9,con:[['ark_cluster',.12],['ark_quartz',.3]]}]},
  sth:{region:'us',name:'加州 Sharktooth Hill 化石採石場',short:'加州 Sharktooth Hill',strat:'Temblor 層 Round Mountain 粉砂岩',age:'中新世中期，約 1590 萬–1520 萬年前',fare:2000,big:{id:'big_whale',p:.08,need:54,ship:30000,rows:[3,4]},rows:[
    {name:'表土',rk:'silt',hp:1,take:.6,con:[['planus',.08]]},
    {name:'粉砂岩',rk:'silt',hp:1,take:.8,con:[['planus',.18],['bulla',.04]]},
    {name:'粉砂岩',rk:'silt',hp:2,take:.85,con:[['planus',.2],['aulo_tooth',.05],['bulla',.05]]},
    {name:'骨層',rk:'sthbone',hp:2,take:.9,con:[['planus',.25],['aulo_tooth',.08],['bulla',.08],['megalodon',.01]]},
    {name:'骨層',rk:'sthbone',hp:3,take:.9,con:[['planus',.22],['aulo_tooth',.1],['bulla',.1],['megalodon',.015]]}]},
  hellcreek:{region:'us',name:'蒙大拿州 Hell Creek 私人牧場',short:'蒙大拿州 Hell Creek',strat:'Hell Creek 層',age:'白堊紀最末期，約 6800 萬–6600 萬年前',fare:2000,big:{id:'big_trike',p:.07,need:72,ship:45000,rows:[3,4]},rows:[
    {name:'草原表土',rk:'prairie',hp:1,take:.6,con:[['gar',.1]]},
    {name:'河道砂岩',rk:'hcsand',hp:1,take:.85,con:[['gar',.25],['hadro',.06],['turtle',.06]]},
    {name:'泥岩',rk:'hcmud',hp:2,take:.85,con:[['turtle',.15],['gar',.12],['cera',.04]]},
    {name:'含骨砂岩',rk:'hcbone',hp:2,take:.9,con:[['hadro',.12],['cera',.1],['gar',.15],['trex',.0015]]},
    {name:'含骨砂岩',rk:'hcbone',hp:3,take:.9,con:[['cera',.12],['hadro',.1],['turtle',.08],['trex',.002]]}]},
  charmouth:{region:'uk',name:'英國 多塞特 Charmouth 海灘',short:'Charmouth 海灘',strat:'Charmouth 泥岩層（Black Ven 泥灰岩、箭石泥灰岩）',age:'侏羅紀早期，約 1.9 億年前',fare:800,rows:[
    {name:'海灘礫石',rk:'shingle',hp:1,take:.7,con:[['belem',.22],['promicro',.06]]},
    {name:'崩落的泥灰岩',rk:'bvmarl',hp:1,take:.85,con:[['promicro',.22],['belem',.1],['asteroc',.04]]},
    {name:'泥流堆積',rk:'mudflow',hp:1,take:.85,con:[['promicro',.18],['belem',.14],['ichthyo',.015]]},
    {name:'箭石泥灰岩落石',rk:'belmarl',hp:2,take:.9,con:[['belem',.3],['asteroc',.05],['ichthyo',.02]]},
    {name:'大塊落石',rk:'bvmarl',hp:3,take:.9,con:[['asteroc',.12],['pentac',.04],['ichthyo',.03]]}]},
  blumenberg:{region:'de',name:'德國 Eichstätt Blumenberg 化石採石場',short:'Eichstätt Blumenberg',strat:'Solnhofen 板狀石灰岩',age:'侏羅紀晚期提通期早期，約 1.5 億年前',fare:600,shut:[3],rows:[
    {name:'碎石板',rk:'plscree',hp:1,take:.7,con:[['saccoc',.12],['dendrite',.08]]},
    {name:'板狀石灰岩',rk:'platten',hp:1,take:.9,con:[['saccoc',.25],['dendrite',.1],['leptol',.04]]},
    {name:'板狀石灰岩',rk:'platten',hp:1,take:.9,con:[['saccoc',.22],['leptol',.07],['solnammo',.05]]},
    {name:'較厚的石板',rk:'plthick',hp:2,take:.9,con:[['saccoc',.15],['leptol',.1],['solnammo',.08]]},
    {name:'較厚的石板',rk:'plthick',hp:2,take:.9,con:[['solnammo',.1],['leptol',.1],['mesolim',.006]]}]}
};
const ROCK={
  sand:{name:'砂岩',color:'#C7A060',pat:'sandstone'},shale:{name:'頁岩',color:'#7D7668',pat:'shale'},
  mud:{name:'泥岩',color:'#8D8272',pat:'mud'},gravel:{name:'礫石',color:'#9C9486',pat:'soil'},
  shell:{name:'貝殼碎屑岩',sn:'貝殼岩',color:'#D9D3C0',pat:'limemud'},bonebed:{name:'含骨砂礫',color:'#A08C6A',pat:'bone'},
  szsilt:{name:'泥質粉砂岩',sn:'粉砂岩',color:'#878E8F',pat:'mud'},szsand:{name:'含貝殼粉砂岩',sn:'粉砂岩',color:'#A3A69B',pat:'sandstone'},
  marble:{name:'大理岩',color:'#E2DED6',pat:'marble'},schist:{name:'片岩',color:'#8E9894',pat:'schist'},
  mn:{name:'錳質岩塊',sn:'錳質岩',color:'#3E3A3A',pat:'mn'},qvein:{name:'石英脈',color:'#E9E6DF',pat:'quartzite'},
  volc:{name:'火山角礫岩',sn:'火山岩',color:'#6B5E57',pat:'volc'},cuvein:{name:'含銅熱液脈',sn:'熱液脈',color:'#5F7A78',pat:'cuvein'},
  wheeler:{name:'Wheeler 頁岩',sn:'頁岩',color:'#9A968C',pat:'shale'},green:{name:'Green River 頁岩',sn:'頁岩',color:'#D8CDB4',pat:'shale'},
  clay:{name:'紅土',color:'#B0623E',pat:'soil'},
  silt:{name:'粉砂岩',color:'#B8A88A',pat:'mud'},sthbone:{name:'骨層',color:'#A89270',pat:'bone'},
  prairie:{name:'草原表土',sn:'表土',color:'#9C8A66',pat:'soil'},hcsand:{name:'河道砂岩',sn:'砂岩',color:'#C9B48A',pat:'sandstone'},
  hcmud:{name:'泥岩',color:'#8E8576',pat:'mud'},hcbone:{name:'含骨砂岩',color:'#A08C6A',pat:'bone'},
  shingle:{name:'海灘礫石',sn:'礫石',color:'#8E8A82',pat:'soil'},bvmarl:{name:'Black Ven 泥灰岩',sn:'泥灰岩',color:'#57524C',pat:'shale'},
  mudflow:{name:'泥流',color:'#6E665C',pat:'mud'},belmarl:{name:'箭石泥灰岩',sn:'泥灰岩',color:'#8F8A80',pat:'mud'},
  plscree:{name:'碎石板',color:'#D6C9A6',pat:'soil'},platten:{name:'板狀石灰岩',sn:'石灰岩',color:'#E2D5B2',pat:'shale'},plthick:{name:'較厚的石板',sn:'石灰岩',color:'#D3C39A',pat:'shale'}
};

