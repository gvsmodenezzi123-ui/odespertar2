const memories=[
 ['Os tios','Duas tabuletas. Nenhuma foto. Já não lembro direito do som da voz deles.'],
 ['Foto da turma','Kuro fazendo careta. Haru rindo. E eu, quase fora do quadro.'],
 ['O muro','Todo dia, o mesmo pedaço de muro. Todo dia, ela chegava primeiro.'],
 ['A mesa do canto','Haru estudava. Kuro roubava batatas. Eu fingia que lia.'],
 ['O desenho','Haru desenhou nós três no muro. No desenho, não havia névoa.'],
 ['A Entidade','Até um deus cansa do silêncio. De um pedaço que arrancou de si, a Entidade criou Chūmon e seus cinco povos.'],
 ['Duas chamas','O fogo negro dos demônios consumia a alma. A luz dos anjos curava tudo, menos a própria arrogância.'],
 ['Pastores','Os psicopombos guiavam os mortos pelo véu. Veio a guerra. Havia mortos demais, e os pastores enlouqueceram.'],
 ['Olhos de esmeralda','Dragões dourados reinavam sobre Aetheria. Quando um deles descia, não era para conversar.'],
 ['Os sobreviventes','Os humanos se esconderam e aprenderam. Sobreviveram. A Entidade separou as Nações em camadas e lhes deu a Terra.']
];
const chapter=['Apartamento • 06h20','Dōgenzaka','Duas quadras dali','Galeria de Shibuya','Colégio Meiryo','Sala 2-B','Corredor em chamas','Pátio • Fuga','A barreira','Voto de Sacrifício','Núcleo Exponencial','O recibo da Tensão','Konbini','Café da galeria','Biblioteca','Enfermaria','Clube de artes'];
function map(kind='wood',w=448,top=88,h=252){scene={kind,w,top,h,items:[],goal:'',bg:null};scene.bg=background(scene)}
function add(k,x,y,name='',act=null,main=false,solid=false){let o={k,x,y,name,act,main,solid};scene.items.push(o);return o}
function npc(id,x,y,s,main=false){return Object.assign(add('npc',x,y,id,typeof s==='string'?()=>say(s):s,main),{id})}
function goal(txt){scene.goal=txt;refresh()}
function collect(n){if(!save.found.includes(n)){save.found.push(n);checkpoint();sound(780,.25)}say((n<5?'Memória':'Conto de ninar')+' • '+memories[n][0]+':'+memories[n][1])}
function find(n,x,y,k='page'){if(!save.found.includes(n)){let o=add(k,x,y,memories[n][0],()=>{o.gone=true;collect(n)})}}
function gift(k,s){if(save[k])return say('Já peguei o que precisava.');save[k]=1;save.food++;checkpoint();say(s+'|Mochila:Recuperação guardada. Use pelo menu de pausa ou com V.')}
function enter(n,quiet=false,at=null){
 reset(n);let start=(x,y)=>{p.x=x;p.y=y},intro=(s,fn)=>{if(!quiet)say(s,fn)},door=(x,label,next,main=false)=>add('door',x,scene.top,label,()=>enter(next),main,true);
 if(n===0){
 map();start(92,158);p.pj=!save.dressed;
 add('bed',51,136,'',null,false,true);
 let phone=add('phone',112,113,'Celular',()=>{save.phone=1;update();say('06h24. Três chamadas perdidas. Haru.|Shin:Melhor ir.')},!save.phone,true);
 let closet=add('closet',245,96,'Uniforme',()=>{if(!save.phone)return say('Shin:Cadê o celular?');if(save.dressed)return say('O resto das roupas está uma bagunça.');save.dressed=1;p.pj=false;update();say('Shin:A gravata ficou torta. Ninguém vai reparar.')},false,true);
 let exit=add('exit',396,89,'Sair',()=>save.dressed?enter(1):say('Shin:Ainda não tô pronto.'),false,true);
 function update(){phone.main=!save.phone;closet.main=save.phone&&!save.dressed;exit.main=!!save.dressed;goal(!save.phone?'Pegue o celular':!save.dressed?'Vista o uniforme':'Saia pela porta');checkpoint()}
 add('altar',174,95,'Altar dos tios',()=>choose('O incenso','Os tios eram toda a família de Shin.',[['Acender o incenso',()=>collect(0)],['Só olhar',()=>say('Shin:Tô indo.')]]),false,true);
 add('shelf',331,98,'Geladeira',()=>gift('fridge','Meio onigiri embrulhado em plástico.'),false,true);add('desk',251,198,'Contas',()=>say('Envelopes fechados. Ninguém para abrir com ele.'),false,true);
 boxRug();update();intro('Tóquio • Shibuya:Shin Hakkai acordou sem ar. O mesmo sonho. Ossos estalando, luz vazando do peito.|Shin:De novo isso…|Como jogar:Mova-se com WASD, setas ou o controle de toque. Z ou Agir interage. Siga o losango dourado.')
 }else if(n===1||n===3){
 map('city',784,111,282);start(48,184);scene.traffic=true;
 for(let x of [26,217,312,469,651,762])add('tree',x,245,'',null,false,true);
 for(let x of [120,272,548])add('table',x,232,'',null,false,true);
 if(n===1){
 add('door',168,111,'Konbini',()=>enter(12));npc('Fumiko',95,142,'Fumiko:Bom dia, Hakkai-kun. Que névoa, hein?|Shin:Bom dia, dona Fumiko.');find(5,264,132);find(6,549,216);
 add('exit',724,112,'Avançar',()=>enter(2),true);goal('Atravesse na faixa e siga a leste')
 }else{
 add('door',504,111,'Café',()=>enter(13));npc('Ren',200,156,'Ren:Ouviu aquele barulho no beco? Parecia metal rasgando.');find(2,616,131,'photo');
 let gate=add('exit',726,111,'Meiryo',()=>save.met?enter(4):say('Shin:A Haru tá me esperando.'),save.met);
 let haru=npc('Haru',676,161,()=>{if(save.met)return say('Haru:Você vai me contar desse sonho depois da aula.');choose('Haru','Você tá com uma cara péssima, Shin. Dormiu mal?',[
 ['Forçar um sorriso',()=>meet('Shin:Tudo certo. Só um sonho estranho.|Haru:Mentiroso.')],['Desviar o olhar',()=>meet('Ela esperou. Ele não aguentou.|Shin:Foi aquele sonho de novo.')]])},!save.met);
 function meet(s){save.met=1;gate.main=true;haru.main=false;goal('Entre no Meiryo');checkpoint();say(s+'|Ela endireitou a gravata dele. Como todo dia.|Kuro:Olha o milagre! O morto-vivo chegou no horário!|A mão de Shin tremia. Haru segurou a manga dele.|Haru:Depois da aula você vai me contar desse sonho.|O caos de Kuro. O conforto de Haru. Era tudo o que ele tinha.')}
 npc('Kuro',716,177,'Kuro:Hoje tem pão de melão, eu juro!');goal(save.met?'Entre no Meiryo':'Encontre Haru no portão')
 }
 }else if(n===2){
 map('city',448,111);start(210,182);p.hidden=true;add('rift',224,166);npc('Jinichi',258,176);npc('Lúcios',187,176);
 say('Num beco sem saída, o ar ferveu. Dois homens saíram de uma fenda vermelha.|Lúcios:A transição foi uma merda.|Jinichi:Chegamos vivos, Lúcios. O rastreador não mente. O Núcleo Exponencial está neste quarteirão.|Lúcios:Sente isso, Jinichi? Um garoto vazando energia pura.|Jinichi:Achamos o moleque. Antes que as outras Nações cheguem.|A fenda fechou. Cheiro de ozônio. Os dois sumiram pelos telhados.',()=>enter(3))
 }else if(n===4){
 map('school',800,96);start(38,172);door(155,'Livros',14);door(338,'Saúde',15);door(533,'Artes',16);door(745,'2-B',5,true);
 for(let x=60;x<800;x+=155)add('table',x,235,'',null,false,true);
 npc('Aya',250,142,'Aya:Previsão do tempo de hoje? Sol! Olha essa névoa.');npc('Ren',634,128,'Zelador:Os sinos tocaram sozinhos às cinco. Três vezes.');
 npc('Kuro',106,170,()=>save.bread?say('Kuro:Me empresta a lição de matemática?|Shin:Você nunca devolve.|Kuro:Eu devolvo… emocionalmente.'):say('Kuro:Shin! Pão de melão. Pega!',()=>timing('bread')));
 npc('Haru',73,146,'Haru:O céu tava verde hoje cedo. Você viu?|Kuro:Poluição. Ou alienígenas. Eu voto alienígenas.');
 goal('Entre na sala 2-B');intro('Meiryo • 07h52:Cera de chão e pão de melão. Lá dentro, nada de névoa.|Haru:Depois da aula, café da galeria. Ninguém foge.')
 }else if(n===5){
 map('school');start(50,206);for(let x=98;x<410;x+=72)for(let y of [144,202])add('desk',x,y,x===386&&y===144?'Sentar':null,x===386&&y===144?omen:null,x===386&&y===144,true);
 npc('Mori',49,105,'Prof. Mori:Página quarenta e dois.');npc('Haru',316,124,'Haru:Senta logo, Shin. A professora Mori tá de mau humor.|Shin:Ela tá sempre de mau humor.|Haru:Por sua causa.');
 npc('Kuro',249,172,'Kuro:Teoria. A névoa é bafo de um dragão dormindo embaixo de Shibuya.|Shin:Você precisa dormir mais.|Kuro:Eu durmo na aula de história, isso conta.');
 npc('Aya',98,121,'Aya:Meu celular tá esquentando sozinho. Vê o seu.');npc('Ren',171,180,'Ren:Pesadelo de novo?');goal('Sente-se junto à janela')
 }else if(n===6){
 map('fire',994,91,264);start(39,170);p.pipe=save.pipe;
 if(!save.pipe){let o=add('pipe',98,165,'Cano de ferro',()=>{o.gone=true;p.pipe=save.pipe=true;checkpoint();mission();say('Cano de ferro:Z ou Agir golpeia. Segure para girar e solte. X esquiva, Shift defende, C libera o Pulso. V usa um item.')},true)}
 function mission(){goal(!save.pipe?'Pegue o cano de ferro':'Ache Haru • Resgates '+save.saved.length+'/3')}
 npc('Kuro',178,120,'Kuro:Tem gente presa nas salas! Vai atrás dela, Shin. Eu levo quem sair!');find(1,284,217,'photo');find(8,743,209);
 for(let i=0;i<3;i++)if(!save.saved.includes(i)){
 let x=330+221*i,y=i===1?228:106,o=npc(['Aya','Yui','Ren'][i],x,y,()=>{if(foes.some(a=>dist(a,o)<55))return say('Afaste as brasas primeiro.');o.gone=true;save.saved.push(i);mission();checkpoint();say(o.id+':Obrigada por voltar!'.replace('Obrigada',i===2?'Obrigado':'Obrigada')+'|Shin:Vai com o Kuro. Rápido!')});o.down=true}
 for(let x of [230,448,670,841]){for(let y of [113,217])add('rock',x,y,'',null,false,true).hp=2;spawn(x+22,164);spawn(x+46,119)}
 npc('Haru',949,153,()=>{if(!save.pipe)return say('Procure algo para abrir caminho.');let go=()=>say('Haru:Shin… você veio.|Shin:Vem. Segura em mim.',()=>enter(7));if(save.saved.length<3)choose('Ir ao pátio?','Ainda há colegas presos.',[['Procurar os colegas',resume],['Sair com Haru',go]]);else go()},true).down=true;
 mission();intro('Zumbido. Fumaça. Ele só procurou a cor laranja.|Kuro:Três colegas ficaram presos! Tira quem der!')
 }else if(n<=11){yard(n,start,intro)}
 else{
 map(n===13?'wood':'school');start(221,201);
 let home=n===12?1:n===13?3:4,ret=[168,504,155,338,533][n-12];
 add('exit',396,89,'Voltar',()=>enter(home,true,[ret,141]),true,true);
 for(let x of [50,126,289])add(n===15?'bed':n===13?'table':'shelf',x,115,'',null,false,true);
 if(n===12){npc('Sora',175,146,()=>gift('rice','Atendente:Leva o de atum. Vence hoje mesmo.'));npc('Ren',284,195,'Ren:Os pássaros sumiram da praça. Todos.');add('desk',95,209,'Jornal',()=>say('NÉVOA EM TÓQUIO, QUINTO DIA. Ninguém sabe de onde vem.'))}
 if(n===13){npc('Sora',168,133,()=>gift('tea','Barista:A Haru prometeu passar depois da aula. Toma, por conta da casa.'));npc('Ren',264,186,'Cliente:O rádio da polícia só chiava. Um chiado roxo, eu juro.');find(3,52,139,'photo')}
 if(n===14){npc('Fumiko',174,140,'Bibliotecária:Shin Hakkai. Você ainda não devolveu o livro de contos. Faz três anos.|Shin:É… meu.|Bibliotecária:Eu sei. Só gosto de ver alguém lendo aquilo.');find(7,62,145);npc('Aya',310,192,'Aya:Os dragões de Aetheria só descem quando alguém quebra o silêncio do mundo.')}
 if(n===15){npc('Sora',186,137,()=>gift('med','Enfermeira:Leva um curativo. Hoje parece dia de precisar.'));npc('Yui',300,164,'Yui:Sonhei com uma luz branca saindo do peito de alguém.')}
 if(n===16){npc('Aya',183,144,'Aya:Procurando a Haru? Olha o cavalete do canto. Não fui eu.');find(4,302,142,'photo')}
 goal('Explore ou volte pela porta')
 }
 if(at)start(...at);checkpoint();refresh();music()
}
function boxRug(){let old=g;g=scene.bg.getContext('2d');box(138,141,180,78,'#487989');box(142,145,172,70,'#e5bd8d');box(144,147,168,66,'#3f687b');for(let x=151;x<313;x+=14)for(let y of [152,207])poly('#d6ba8c',x-5,y,x,y-3,x+5,y,x,y+3);g=old}
function omen(){say('Prof. Mori:Bom dia. Página quarenta e dois. Kuro, acorda.|Kuro:Tô acordado! Tô… sempre acordado.|Aya:Ué. Sem sinal? Até o Wi-Fi caiu.|O peito de Shin latejou. Uma vez. Duas. Como no sonho.|Haru:Shin? Você tá pálido.|As carteiras tremeram. O giz caiu.',()=>{scene.omen=true;shake=.5;music();say('Lúcios:Tarde demais.|Jinichi:Coletores?|Lúcios:Não. Aetheria mandou um executor.|Kuro:Gente… olha o céu.|Uma rachadura dourada rasgou as nuvens. Um dragão colossal. Escamas de ouro. Olhos de esmeralda.|Caiu no pátio como um meteoro. Chamas douradas varreram a fachada, derretendo o ferro.',()=>enter(6))})}
function yard(n,start,intro){
 map('yard',n===7?640:448,105,270);start(n===7?596:210,217);
 if(n!==11)boss={x:scene.w/2,y:142,hp:n===10?350:500,flash:0};
 if(n===7){
 haru=npc('Haru',615,226,()=>{haru.down=false;p.inv=1;goal('Leve Haru ao portão oeste')});p.pipe=true;
 add('exit',30,214,'Fugir',()=>haru.down||dist(haru,p)>48?say('Shin:Haru! Comigo!'):enter(8),true);
 for(let x of [152,284,420,530])add('rock',x,x===284||x===530?226:164,'',null,false,true).hp=3;
 goal('Leve Haru ao portão oeste');intro('O pátio. Sob os escombros, uma massa dourada respirava devagar.|Aetheria:O Executor abriu os olhos.|Haru:Shin… aquilo tá olhando pra gente.|Shin:Não olha. Segura em mim.|Haru:Não me solta.|Shin:Nunca.|Fuga:Evite as marcas vermelhas. Se Haru cair, aproxime-se e use Agir para levantá-la.')
 }else if(n===8||n===9){
 p.pipe=true;haru=npc('Haru',45,206);npc('Lúcios',78,173);npc('Jinichi',128,226);barrier=100;
 if(n===8){goal('Defenda a barreira');intro('Dois estranhos surgiram da fumaça.|Lúcios:Pra trás! Não vou segurar isso por muito tempo!|Shin:De onde vocês saíram?!|Haru:Shin… fica perto de mim.|Barreira:Intercepte as brasas e golpeie as bolas de fogo para rebatê-las. A barreira perde força com o tempo.')}
 else{p.x=69;p.y=218;barrier=0;haru.down=true;goal('Proteja Haru');say('A pata atravessou a barreira. As pilastras desabaram sobre Haru.|Shin se jogou sobre ela. Entre a garra e o corpo dela, só restava ele.|Haru:Shin…|Shin:Que se foda. Eu não vou deixar. Mesmo que eu quebre.|Voto de Sacrifício:Toque ou pressione Z quando o anel branco alcançar o dourado. Complete nove batidas. Erros não apagam os acertos.',()=>timing('vow'))}
 }else if(n===10){
 p.awake=true;haru=npc('Haru',40,202);haru.down=true;goal('Derrube o Executor');intro('Haru • lembrança:Depois da aula você vai me contar desse sonho.|Kuro • lembrança:Ninguém foge do café depois da aula.|A pele de Shin rachou em luz violeta.|Shin:Agora é a minha vez.|Núcleo Exponencial:Acerte a cabeça para recuperar Tensão. C dispara o Pulso por 30. Se a Tensão acabar, o fluxo apaga.')
 }else{
 p.scar=true;p.hp=45;haru=npc('Haru',56,182,goodbye);npc('Jinichi',375,168,'Jinichi:O exército está vindo.');let lu=npc('Lúcios',310,206,explain,true);
 add('clock',394,232,'Relógio',()=>say('O relógio do colégio. Parado às 07h03.'));find(9,142,230);
 let step=0;
 function explain(){if(step)return say('Lúcios:Se ficar aqui, vão caçar vocês dois.');say('Lúcios:Isso nos seus braços, garoto, é o recibo.|Shin:Q-Que… porra é essa em mim?|Lúcios:Um Voto de Sacrifício. Sua alma fez um acordo com a realidade. Seus braços em troca de poder. O Núcleo aceitou.|Shin:Quem são vocês?|Jinichi:O tempo de apresentações acabou. O exército está vindo. E os coletores das outras Nações. Vão caçar quem estava perto de você.',()=>{step=1;lu.main=false;haru.main=true;goal('Vá até Haru')})}
 function goodbye(){if(!step)return say('Haru:…Shin?');if(step===2)return say('Haru:Shin… não vai…');say('Haru:O que… o que você é?|Shin:Eu não queria que você morresse.|Haru:Aquela luz não é humana! Não chega perto! Você é um monstro igual àquilo!|Lúcios:Pra ela, você virou uma arma. Se ficar, o governo prende você e apaga ela. Se vier, ela vive achando que foi um pesadelo.|Lúcios:'+(save.saved.length===3?'Os três que você tirou de lá vão viver.':save.saved.length?'Quem você tirou de lá vai viver.':'Ninguém mais saiu daquele corredor.')+' Ela sobrevive se você for.',decision)}
 function decision(){choose('Lúcios','Salvar a menina ou provar que é humano?',[['Salvar a menina',leave],['Provar que é humano',()=>say('Ela ainda chorava. Com medo dele. Hakkai sempre aguentava calado.',()=>choose('Shin','Só me resta uma escolha.',[['Salvar a menina',leave]]))]])}
 function leave(){step=2;haru.main=false;say('Ele tocou o rosto dela.|Shin:Desculpa, Haru. Eu te amo. Sempre amei.|Haru:Shin… não vai…|Shin:Fica viva.',()=>{add('rift',238,153,'Atravessar',()=>say('Haru • lembrança:Depois da aula você vai me contar desse sonho.|Kuro • lembrança:Olha o milagre! O morto-vivo chegou no horário!|A beirada. O vácuo puxava suas roupas.|Shin:…Depois da aula.|Shin Hakkai deixou de existir em Shibuya. Agora, restava apenas a guerra.',finish),true);goal('Caminhe até a fenda')})}
 goal('Fale com Lúcios');intro('A adrenalina passou. E a realidade cobrou a fatura.|Os joelhos cederam. Um grito rasgou a garganta.|Recibo da Tensão:Os braços estavam roxos. Necrosados até os ombros. Veias de luz pulsavam sob a pele.')
 }
}
