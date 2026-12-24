// Alimenti: id -> [testo con la dose del piano, kcal, proteine, carboidrati, grassi] (stime)
const F={};
const add=(id,t,k,p,c,g)=>{F[id]=[t,k,p,c,g];return id};
// colazione e spuntini
const TIS=[add('tis','2 tazze di tisana (finocchio, malva, zenzero o curcuma) o un tè verde non zuccherato',0,0,0,0),add('cicoria','1 tazza di tisana + 1 caffè di cicoria con latte di mandorla o avena senza zuccheri aggiunti',30,1,3,1)];
const SECCA=add('secca','20 g di frutta secca',125,4,3,11);
const FRUTTA=[['mela','150 g di mela'],['pera','150 g di pera'],['ciliegie','150 g di ciliegie'],['pesche','150 g di pesche'],['albicocche','150 g di albicocche'],['susine','150 g di susine'],['mirtilli','100 g di mirtilli'],['melograno','100 g di chicchi di melograno'],['bosco','150 g di frutti di bosco'],['fragole','150 g di fragole'],['banana','100 g di banana'],['mandarini','100 g di mandarini'],['caco','100 g di caco'],['purea','100 g di purea di mela'],['ananas','150 g di ananas'],['prugna','150 g di prugne'],['kiwi','150 g di kiwi'],['mandarancio','150 g di mandaranci'],['spremuta','150 g di spremuta di arancia o pompelmo'],['arance','200 g di arance'],['melone','200 g di melone'],['pompelmo','200 g di pompelmo'],['anguria','200–250 g di anguria']].map(([i,t])=>add('fr_'+i,t,i==='banana'||i==='caco'?70:60,1,14,0));
const NULLA=add('nulla','Salto lo spuntino',0,0,0,0);
const MATT=[NULLA,add('ciocc','20 g di cioccolato extra fondente (almeno 85%)',120,2,4,10),add('cocco','30–40 g di cocco fresco',125,1,3,12),add('kefir','1 kefir bianco al naturale',80,5,6,4)];
const POM=[NULLA,SECCA,add('granas','20 g di grana o parmigiano stagionato oltre 36 mesi',80,7,0,6),add('gallOlio','1 galletta di riso con 1 cucchiaino di olio e origano',80,1,8,5),add('gallCrema','1 galletta di riso con 1 cucchiaio di burro di arachidi o crema di frutta secca',130,4,10,9),add('avo_s','½ avocado',160,2,2,15),add('triang_s','20 g di triangoli di riso o mais',80,1,16,1),...FRUTTA];
// pasti principali
const PESCE=[add('nasello','200 g di nasello o merluzzo',150,34,0,1),add('orata','1 orata o 1 branzino medio (o 2 filetti, circa 150 g)',180,30,0,7),add('filetti','150 g di filetti di orata, sogliola, branzino o platessa',150,27,0,4),add('salmone','150 g di salmone fresco selvaggio (un trancio)',260,30,0,15),add('azzurro','150 g di alici, sarde, acciughe o sgombretti',230,30,0,12),add('frutti','150 g (pesati cotti) di polpo, seppie, totani, calamari o insalata di mare al naturale',150,28,3,3),add('spada','150 g di tonno fresco o pesce spada',190,32,0,7)];
const UOVA=add('uova','2 uova strapazzate, o in frittata di verdure al forno su carta, senza grassi aggiunti',140,12,1,10);
const VERD=add('verd','Contorno di verdure (circa 200 g, o 50–70 g se insalata)',50,4,7,1);
const OLIO=add('olio','10 g di olio extravergine di oliva (2 cucchiaini)',90,0,0,10);
const OLIO5=add('olio5','1 cucchiaino di olio extravergine di oliva (dimezzato per l\'avocado)',45,0,0,5);
const QUOTA=[add('q_gall','20 g di gallette di riso o triangoli di mais',77,2,16,1),add('q_riso','25 g di riso crudo (65 g cotto)',87,2,20,0),add('q_polenta','25 g di farina per polenta',88,2,19,1),add('q_patate','150 g di patate (meglio dolci americane)',125,2,29,0),add('q_platano','150 g di platano',180,2,44,0),add('q_chips','25 g di chips di manioca, barbabietola o platano (occasionali)',125,1,15,7),...FRUTTA];
const GLUC=[add('g_riso','70 g di riso basmati, integrale o venere',245,6,53,2),add('g_saraceno','70 g di grano saraceno (al massimo 1 volta)',240,9,43,2),add('g_mais','70 g di farina di mais per polenta',245,6,54,2),add('g_cereale','70 g di amaranto, quinoa o bulgur',255,9,47,3),add('g_dolce','300 g di patata dolce americana',260,5,60,0)];
const INS=add('insv','Per iniziare: insalata verde a foglia piccola con aceto di mele',10,1,1,0);
const INSM=add('insm','Insalata mista (50–70 g)',15,1,2,0);
const UT=add('uovotonno','1 uovo intero + 50–70 g di tonno conservato',185,21,0,11);
const COMBI=[add('affum','50 g di salmone affumicato',80,11,0,4),add('avo_c','½ avocado',160,2,2,15),add('edamame','60 g di edamame congelati',75,7,5,3),add('gamberi','80 g di gamberetti o surimi',65,13,2,1),add('feta','30 g di feta o quartirolo',85,5,0,7)];
const SHIR=add('shir','Shirataki: 3 matassine con verdure miste',60,3,7,1);
const LIP=[add('l_avo','½ avocado',160,2,2,15),add('l_guac','2 cucchiai di guacamole',50,1,2,5),add('l_tahine','1 cucchiaio di salsa tahine',90,3,2,8),add('l_cocco','2 cucchiai di latte di cocco intero',60,1,1,6),add('l_secca','20 g di frutta secca a guscio',125,4,3,11),add('l_olive','40 g di olive',60,0,1,6)];
const PASS=add('passato','Passato di verdure',100,4,15,2);
const RIC=add('ricotta','100 g di ricotta',150,9,4,11);
const PARM=add('parm','30 g di parmigiano reggiano di alta stagionatura',120,10,0,9);
const FARI=[add('farinata_c','Farinata fatta in casa: 60 g farina di ceci, 170 g acqua, 5 g olio, rosmarino, 1,5 g sale',260,13,28,10),add('farinata_p','150 g di farinata pronta, ben asciugata dall\'unto',300,11,30,14)];

const I=(id,cat,opts,extra={})=>({id,cat,opts:[].concat(opts),...extra});
const M=(id,time,name,items,note,free)=>({id,time,name,items,note,free});
const colazione=M('colazione','','Colazione',[I('bev','Bevanda',TIS),I('secca','Frutta secca',SECCA),I('frutta','Frutta di stagione',FRUTTA)],'Non superare le 2 porzioni di frutta al giorno.');
const matt=M('mattina','','Metà mattina (facoltativo)',[I('sp','Scegli',MATT)]);
const pom=M('pomeriggio','','Metà pomeriggio (facoltativo)',[I('sp','Scegli',POM)],'Solo se si ha fame, o se si rischia di arrivare troppo affamati a cena.');
const quota=()=>I('quota','Quota glucidica',QUOTA);
const olio=()=>I('olio','Condimento',OLIO);
const PN='Tipi di pesce a scelta. Verdure amare e verdi da preferire.';
const pesce=()=>M('pranzo','','Pranzo · pesce',[I('pesce','Pesce',PESCE),I('verd','Verdure',VERD),quota(),olio()],PN);
const uova=()=>M('pranzo','','Pranzo · uova',[I('uova','Secondo',UOVA),I('verd','Verdure a piacere',VERD),quota(),I('fr','Frutta',FRUTTA),olio()]);
const GN='Carboidrato e verdure possono diventare un piatto unico: riso integrale con zucchine al curry, riso venere con pomodorini e rucola, quinoa con verdure, polentina con funghi, insalata di patate e verdure speziate.';
const gluc=(id,name)=>M(id,'',name+' · pasto glucidico',[I('ins','Antipasto',INS),I('carb','Carboidrato',GLUC),I('verd','Verdure',VERD),olio()],GN);
const insalata=M('pranzo','','Pranzo · insalata mista',[I('ins','Base',INSM),
 I('mode','Composizione',['uovotonno','combi'],{mode:true}),
 I('ut','Uovo e tonno',UT,{when:'uovotonno'}),
 I('combi','Scegli 2 alimenti',COMBI,{when:'combi',n:2}),
 quota(),olio()],'Con l\'avocado il condimento si dimezza: 1 solo cucchiaino di olio.');
add('uovotonno_m','',0,0,0,0);add('combi','Combinazione di 2 alimenti a scelta',0,0,0,0);
const shir=M('cena','','Cena · shirataki',[I('acqua','Prima del pasto',add('acqua','2 bicchieri di acqua',0,0,0,0)),I('shir','Piatto',SHIR),I('lip','Quota lipidica a scelta',LIP),I('olio','Condimento',add('olioS','1 cucchiaio di olio extravergine di oliva',90,0,0,10)),I('verd','Contorno di verdure (se si ha ancora fame)',[VERD,add('nov','Nessun contorno',0,0,0,0)])],'Cuocere gli shirataki in abbondante acqua, scolarli, fermare la cottura con acqua fredda e unirli a verdure saltate a parte.');
const farin=M('cena','','Cena · farinata',[I('far','Farinata',FARI),I('parm','Formaggio',PARM),olio()],'Niente pane. Sul condimento il piano scrive «10 g di olio (ovvero 2 cucchiaini da tè, di cui viene conteggiato nel condimento del primo piatto)»: chiedere se i 5 g della farinata sono compresi.');
const passato=M('cena','','Cena · passato di verdure',[I('pass','Primo',PASS),I('ric','Secondo',RIC),quota(),olio()],'Usare un passaverdure manuale, non il frullatore a immersione.');
const libero=M('cena','','Cena · pasto libero',[],null,'Pasto libero.');
const day=(l,c)=>[colazione,matt,l,pom,c];
const DAYS=[['Lun',day(pesce(),farin)],['Mar',day(uova(),gluc('cena','Cena'))],['Mer',day(gluc('pranzo','Pranzo'),shir)],['Gio',day(pesce(),passato)],['Ven',day(uova(),gluc('cena','Cena'))],['Sab',day(insalata,libero)],['Dom',day(pesce(),shir)]];
const FULL=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'];
const VARIETA={verd:['zucchine','carciofi','asparagi','spinaci','biete','coste','cicoria','puntarelle','cime di rapa','indivia belga','radicchio','peperoni','finocchio'],secca:['noci','mandorle','nocciole','pistacchi','anacardi']};
