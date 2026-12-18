/* Galeria Épica e Álbum de Figurinhas — Boreal Saga Play
   Uma figurinha por história. Tudo roda no navegador; o progresso fica salvo
   no próprio aparelho (localStorage). Sem bibliotecas. */
(function () {
  'use strict';
  var host = document.getElementById('saga'), root = document.getElementById('saga-app');
  var CAT = window.BT_CAT;
  if (!host || !root || !CAT) return;
  var L = host.getAttribute('data-lang') || 'pt', MODO = host.getAttribute('data-modo') || 'galeria';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ITENS = CAT.itens, TOTAL = CAT.total, POR = {};
  ITENS.forEach(function (x) { POR[x.i] = x; });

  var TXT = {
    pt: {
      reinos: ['Mitos e Deuses', 'Sagas e Reis', 'Era Viking', 'Contos e Folclore'],
      rar: ['Comum', 'Rara', 'Épica', 'Lendária'],
      busca: 'Buscar história', todos: 'Todos', natureza: 'Natureza', raridade: 'Raridade', reino: 'Reino',
      nada: 'Nenhuma história encontrada com esses filtros.', limpar: 'Limpar filtros', mais: 'Mostrar mais',
      mostrando: function (a, b) { return 'Mostrando ' + a + ' de ' + b; }, ler: 'Ler a história', jogar: 'Jogar', fechar: 'Fechar',
      ant: 'Anterior', prox: 'Próxima', num: 'Figurinha', tenho: 'Na sua coleção', ir_album: 'Abrir o álbum', ir_gal: 'Ver a galeria',
      figs: 'figurinhas coladas', pacotes: 'Pacotes', brasas: 'Brasas', abrir: 'Abrir pacote', sem_pacote: 'Sem pacotes agora',
      como: 'Como ganhar pacotes', como1: 'Um pacote grátis por dia (guarda até 3).', como2: 'Um pacote por jogo vencido, uma vez por jogo.', como3: 'Dez brasas na Fogueira viram um pacote.',
      volta: 'O próximo pacote diário chega amanhã.', cheio: 'Você já guarda o máximo de pacotes diários.',
      bolsa: 'Sua bolsa', bolsa_vazia: 'Nenhuma figurinha para colar. Abra um pacote.', colar_todas: 'Colar todas',
      dica_sel: function (n) { return 'Figurinha ' + n + ' escolhida. Toque no espaço marcado do álbum, ou arraste.'; },
      dica_bolsa: 'Toque numa figurinha da bolsa e depois no espaço dela, ou arraste até lá.',
      espaco: 'Espaço', vazio: 'vazio', colada: 'colada', errado: 'Esse não é o espaço dessa figurinha.',
      fogueira: 'Fogueira', fog_txt: 'Ao queimar figurinhas repetidas você ganha brasas: comum 1, rara 2, épica 4, lendária 8. Cada 10 brasas acendem um pacote novo.',
      forjar: 'Acender pacote (10 brasas)', forjou: 'A Fogueira acendeu um pacote novo.',
      nova: 'Nova', repetida: 'Repetida', revelar: 'Revelar tudo', continuar: 'Guardar na bolsa', pacote_t: 'Seu pacote',
      toque_virar: 'Toque para virar', vol_ok: function (v) { return 'Volume completo: ' + v + '!'; },
      alb_ok: 'Álbum completo! Você reuniu todas as histórias.',
      ganhou: function (n) { return n === 1 ? 'Você ganhou 1 pacote por vencer um jogo.' : 'Você ganhou ' + n + ' pacotes por vencer jogos.'; },
      exportar: 'Exportar coleção', importar: 'Importar coleção', apagar: 'Apagar meu álbum', confirma: 'Toque de novo para confirmar',
      importou: 'Coleção importada e somada à sua.', imp_erro: 'Arquivo inválido.', apagou: 'Álbum apagado deste aparelho.',
      priv: 'Sem conta, seu álbum fica salvo só neste aparelho, no navegador, e nada é enviado. Use Exportar para levar a coleção a outro aparelho. Limpar os dados do navegador apaga tudo.',
      sem_storage: 'Este navegador não permite salvar dados. O álbum funciona só enquanto esta página estiver aberta.',
      jg: 'Jogos', jogos: '/pt/jogos/', galeria: '/pt/galeria/', album: '/pt/album/', conta_t: 'Conta',
      c_txt: 'Entre com seu e-mail para levar o álbum a outros aparelhos.', c_email: 'Seu e-mail', c_aceite: 'Tenho mais de 13 anos  e aceito que o Boreal Saga Play guarde meu e-mail e o progresso do meu álbum para sincronizar entre aparelhos. Posso sair e apagar tudo quando quiser.',
      c_enviar: 'Enviar link de acesso', c_enviado: 'Se o e-mail estiver correto, o link chegou. Ele vale por 15 minutos.', c_con: function (e) { return 'Conectado como ' + e; }, c_sync: 'Sincronizar agora', c_sync_ok: 'Álbum sincronizado.',
      c_sair: 'Sair da conta', c_apagar: 'Apagar conta e dados', c_apagou: 'Conta e dados apagados do servidor.', c_erro: 'Não foi possível falar com o servidor. Tente de novo mais tarde.', c_link_inv: 'Esse link venceu ou já foi usado. Peça outro.', c_ent: 'Você entrou. Seu álbum foi sincronizado.', c_email_inv: 'Confira o e-mail e marque o aceite.',
      volta_b: 'Voltar', fs: 'Tela cheia', fs_sair: 'Sair da tela cheia', menu_g: 'Galeria', menu_a: 'Álbum', home: '/pt/',
      rep_t: 'Repetidas', rep_txt: 'As figurinhas que você já tem ficam aqui. Queime-as em brasas (comum 1, rara 2, épica 4, lendária 8) ou guarde-as para trocar com outros jogadores (veja Trocas, logo abaixo).', rep_vazio: 'Nenhuma repetida por enquanto. Elas aparecem aqui quando você abre pacotes.', rep_vai: 'vai para Repetidas', queimar1: 'Queimar 1', queimar_t: function (g) { return 'Queimar todas (+' + g + ' brasas)'; }, queimou: function (g) { return 'Queimadas! +' + g + ' brasas.'; }, merc: 'Mercador', merc_btn: '🧙 Abrir o Mercador', merc_txt: function (p) { return 'Troque brasas por uma figurinha que falta. Preços: comum ' + p[0] + ', rara ' + p[1] + ', épica ' + p[2] + ', lendária ' + p[3] + ' (uma lendária por semana).'; }, merc_tem: function (n) { return 'Suas brasas: ' + n; }, merc_comprar: function (n, p) { return 'Comprar ' + n + ' por ' + p + ' brasas'; }, merc_ok: function (n) { return 'Figurinha ' + n + ' na sua bolsa!'; }, merc_sem: 'Brasas insuficientes.', merc_lend: 'Você já comprou uma lendária nos últimos 7 dias.', merc_nada: 'Você já tem todas desta raridade.', merc_mais: 'Mostrar mais', merc_escolha: 'Toque numa figurinha para escolher.',
      completo: 'completo', vol: 'Volume'
    },
    en: {
      reinos: ['Myths & Gods', 'Sagas & Kings', 'Viking Age', 'Tales & Folklore'],
      rar: ['Common', 'Rare', 'Epic', 'Legendary'],
      busca: 'Search stories', todos: 'All', natureza: 'Nature', raridade: 'Rarity', reino: 'Realm',
      nada: 'No stories match these filters.', limpar: 'Clear filters', mais: 'Show more',
      mostrando: function (a, b) { return 'Showing ' + a + ' of ' + b; }, ler: 'Read the story', jogar: 'Play', fechar: 'Close',
      ant: 'Previous', prox: 'Next', num: 'Sticker', tenho: 'In your collection', ir_album: 'Open the album', ir_gal: 'See the gallery',
      figs: 'stickers stuck', pacotes: 'Packs', brasas: 'Embers', abrir: 'Open pack', sem_pacote: 'No packs right now',
      como: 'How to get packs', como1: 'One free pack a day (stores up to 3).', como2: 'One pack for each game you win, once per game.', como3: 'Ten embers in the Bonfire light a pack.',
      volta: 'The next daily pack arrives tomorrow.', cheio: 'You are already holding the maximum of daily packs.',
      bolsa: 'Your bag', bolsa_vazia: 'No stickers to stick. Open a pack.', colar_todas: 'Stick all',
      dica_sel: function (n) { return 'Sticker ' + n + ' selected. Tap the highlighted space in the album, or drag it there.'; },
      dica_bolsa: 'Tap a sticker in the bag and then its space, or drag it there.',
      espaco: 'Space', vazio: 'empty', colada: 'stuck', errado: 'That is not the space for this sticker.',
      fogueira: 'Bonfire', fog_txt: 'Burning duplicate stickers gives embers: common 1, rare 2, epic 4, legendary 8. Every 10 embers light a new pack.',
      forjar: 'Light a pack (10 embers)', forjou: 'The Bonfire lit a new pack.',
      nova: 'New', repetida: 'Duplicate', revelar: 'Reveal all', continuar: 'Put in the bag', pacote_t: 'Your pack',
      toque_virar: 'Tap to flip', vol_ok: function (v) { return 'Volume complete: ' + v + '!'; },
      alb_ok: 'Album complete! You gathered every story.',
      ganhou: function (n) { return n === 1 ? 'You earned 1 pack for winning a game.' : 'You earned ' + n + ' packs for winning games.'; },
      exportar: 'Export collection', importar: 'Import collection', apagar: 'Delete my album', confirma: 'Tap again to confirm',
      importou: 'Collection imported and merged with yours.', imp_erro: 'Invalid file.', apagou: 'Album deleted from this device.',
      priv: 'Without an account, your album is saved only on this device, in the browser, and nothing is sent. Use Export to take the collection to another device. Clearing browser data erases everything.',
      sem_storage: 'This browser does not allow saving data. The album works only while this page stays open.',
      jg: 'Games', jogos: '/games/', galeria: '/gallery/', album: '/album/', conta_t: 'Account',
      c_txt: 'Sign in with your email to take the album to other devices.', c_email: 'Your email', c_aceite: 'I am 13 or older and I agree that Boreal Saga Play stores my email and my album progress to sync between devices. I can sign out and delete everything at any time.',
      c_enviar: 'Send sign-in link', c_enviado: 'If the email is correct, the link has arrived. It is valid for 15 minutes.', c_con: function (e) { return 'Signed in as ' + e; }, c_sync: 'Sync now', c_sync_ok: 'Album synced.',
      c_sair: 'Sign out', c_apagar: 'Delete account and data', c_apagou: 'Account and data deleted from the server.', c_erro: 'Could not reach the server. Try again later.', c_link_inv: 'This link has expired or was already used. Ask for another.', c_ent: 'You are signed in. Your album was synced.', c_email_inv: 'Check the email and tick the agreement.',
      volta_b: 'Back', fs: 'Full screen', fs_sair: 'Exit full screen', menu_g: 'Gallery', menu_a: 'Album', home: '/',
      rep_t: 'Duplicates', rep_txt: 'The stickers you already own land here. Burn them into embers (common 1, rare 2, epic 4, legendary 8) or keep them to swap with other players (see Trades, just below).', rep_vazio: 'No duplicates yet. They show up here when you open packs.', rep_vai: 'goes to Duplicates', queimar1: 'Burn 1', queimar_t: function (g) { return 'Burn all (+' + g + ' embers)'; }, queimou: function (g) { return 'Burned! +' + g + ' embers.'; }, merc: 'The Merchant', merc_btn: '🧙 Open the Merchant', merc_txt: function (p) { return 'Trade embers for a sticker you are missing. Prices: common ' + p[0] + ', rare ' + p[1] + ', epic ' + p[2] + ', legendary ' + p[3] + ' (one legendary per week).'; }, merc_tem: function (n) { return 'Your embers: ' + n; }, merc_comprar: function (n, p) { return 'Buy ' + n + ' for ' + p + ' embers'; }, merc_ok: function (n) { return 'Sticker ' + n + ' is in your bag!'; }, merc_sem: 'Not enough embers.', merc_lend: 'You already bought a legendary in the last 7 days.', merc_nada: 'You already have every sticker of this rarity.', merc_mais: 'Show more', merc_escolha: 'Tap a sticker to choose it.',
      completo: 'complete', vol: 'Volume'
    },
    no: {
      reinos: ['Myter og guder', 'Sagaer og konger', 'Vikingtid', 'Eventyr og folketro'],
      rar: ['Vanlig', 'Sjelden', 'Episk', 'Legendarisk'],
      busca: 'Søk i historier', todos: 'Alle', natureza: 'Art', raridade: 'Sjeldenhet', reino: 'Rike',
      nada: 'Ingen historier passer med disse filtrene.', limpar: 'Fjern filtre', mais: 'Vis flere',
      mostrando: function (a, b) { return 'Viser ' + a + ' av ' + b; }, ler: 'Les historien', jogar: 'Spill', fechar: 'Lukk',
      ant: 'Forrige', prox: 'Neste', num: 'Klistremerke', tenho: 'I samlingen din', ir_album: 'Åpne albumet', ir_gal: 'Se galleriet',
      figs: 'klistremerker limt inn', pacotes: 'Pakker', brasas: 'Glør', abrir: 'Åpne pakke', sem_pacote: 'Ingen pakker nå',
      como: 'Slik får du pakker', como1: 'En gratis pakke hver dag (du kan spare opptil 3).', como2: 'En pakke for hvert spill du vinner, én gang per spill.', como3: 'Ti glør i Bålet tenner en pakke.',
      volta: 'Neste daglige pakke kommer i morgen.', cheio: 'Du har allerede det høyeste antallet daglige pakker.',
      bolsa: 'Posen din', bolsa_vazia: 'Ingen klistremerker å lime. Åpne en pakke.', colar_todas: 'Lim inn alle',
      dica_sel: function (n) { return 'Klistremerke ' + n + ' valgt. Trykk på det markerte feltet i albumet, eller dra det dit.'; },
      dica_bolsa: 'Trykk på et klistremerke i posen og deretter på feltet, eller dra det dit.',
      espaco: 'Felt', vazio: 'tomt', colada: 'limt inn', errado: 'Dette er ikke feltet til dette klistremerket.',
      fogueira: 'Bålet', fog_txt: 'Å brenne dubletter gir glør: vanlig 1, sjelden 2, episk 4, legendarisk 8. Hver 10. glør tenner en ny pakke.',
      forjar: 'Tenn en pakke (10 glør)', forjou: 'Bålet tente en ny pakke.',
      nova: 'Ny', repetida: 'Duplikat', revelar: 'Avslør alle', continuar: 'Legg i posen', pacote_t: 'Pakken din',
      toque_virar: 'Trykk for å snu', vol_ok: function (v) { return 'Bind ferdig: ' + v + '!'; },
      alb_ok: 'Albumet er komplett! Du har samlet alle historiene.',
      ganhou: function (n) { return n === 1 ? 'Du fikk 1 pakke for å vinne et spill.' : 'Du fikk ' + n + ' pakker for å vinne spill.'; },
      exportar: 'Eksporter samlingen', importar: 'Importer samlingen', apagar: 'Slett albumet mitt', confirma: 'Trykk igjen for å bekrefte',
      importou: 'Samlingen er importert og lagt til din.', imp_erro: 'Ugyldig fil.', apagou: 'Albumet er slettet fra denne enheten.',
      priv: 'Uten konto lagres albumet ditt bare på denne enheten, i nettleseren, og ingenting sendes. Bruk Eksporter for å ta samlingen med til en annen enhet. Hvis du sletter nettleserdata, forsvinner alt.',
      sem_storage: 'Denne nettleseren tillater ikke lagring av data. Albumet fungerer bare mens siden er åpen.',
      jg: 'Spill', jogos: '/no/spill/', galeria: '/no/galleri/', album: '/no/album/', conta_t: 'Konto',
      c_txt: 'Logg inn med e-posten din for å ta albumet med til andre enheter.', c_email: 'E-posten din', c_aceite: 'Jeg er 13 år eller eldre og samtykker til at Boreal Saga Play lagrer e-posten min og albumfremgangen min for synkronisering mellom enheter. Jeg kan logge ut og slette alt når som helst.',
      c_enviar: 'Send innloggingslenke', c_enviado: 'Hvis e-posten er riktig, er lenken sendt. Den gjelder i 15 minutter.', c_con: function (e) { return 'Logget inn som ' + e; }, c_sync: 'Synkroniser nå', c_sync_ok: 'Albumet er synkronisert.',
      c_sair: 'Logg ut', c_apagar: 'Slett konto og data', c_apagou: 'Konto og data er slettet fra serveren.', c_erro: 'Kunne ikke nå serveren. Prøv igjen senere.', c_link_inv: 'Denne lenken er utløpt eller allerede brukt. Be om en ny.', c_ent: 'Du er logget inn. Albumet ditt er synkronisert.', c_email_inv: 'Sjekk e-posten og kryss av for samtykket.',
      volta_b: 'Tilbake', fs: 'Fullskjerm', fs_sair: 'Avslutt fullskjerm', menu_g: 'Galleri', menu_a: 'Album', home: '/no/',
      rep_t: 'Dubletter', rep_txt: 'Klistremerkene du allerede har havner her. Brenn dem til glør (vanlig 1, sjelden 2, episk 4, legendarisk 8) eller behold dem for å bytte med andre spillere (se Bytter, rett under).', rep_vazio: 'Ingen dubletter ennå. De dukker opp her når du åpner pakker.', rep_vai: 'går til Dubletter', queimar1: 'Brenn 1', queimar_t: function (g) { return 'Brenn alle (+' + g + ' glør)'; }, queimou: function (g) { return 'Brent! +' + g + ' glør.'; }, merc: 'Kjøpmannen', merc_btn: '🧙 Åpne kjøpmannen', merc_txt: function (p) { return 'Bytt glør mot et klistremerke du mangler. Priser: vanlig ' + p[0] + ', sjelden ' + p[1] + ', episk ' + p[2] + ', legendarisk ' + p[3] + ' (ett legendarisk per uke).'; }, merc_tem: function (n) { return 'Dine glør: ' + n; }, merc_comprar: function (n, p) { return 'Kjøp ' + n + ' for ' + p + ' glør'; }, merc_ok: function (n) { return 'Klistremerke ' + n + ' er i posen din!'; }, merc_sem: 'For lite glør.', merc_lend: 'Du har allerede kjøpt et legendarisk de siste 7 dagene.', merc_nada: 'Du har allerede alle i denne sjeldenheten.', merc_mais: 'Vis flere', merc_escolha: 'Trykk på et klistremerke for å velge.',
      completo: 'komplett', vol: 'Bind'
    }
  };
  // Espanhol: herda o inglês até a tradução completa; já troca a navegação.
  TXT.es = Object.assign({}, TXT.en, {
    jg: 'Juegos', jogos: '/es/juegos/', galeria: '/es/galeria/', album: '/es/album/', home: '/es/',
    menu_g: 'Galería', menu_a: 'Álbum', volta_b: 'Volver', fs: 'Pantalla completa', fs_sair: 'Salir de pantalla completa',
    completo: 'completo', vol: 'Volumen', rep_t: 'Repetidos', rep_txt: 'Los cromos que ya tienes quedan aquí. Quémalos en brasas (común 1, rara 2, épica 4, legendaria 8) o guárdalos para intercambiarlos con otros jugadores (mira Intercambios, justo debajo).', rep_vazio: 'Todavía no hay repetidos. Aparecen aquí cuando abres sobres.', rep_vai: 'va a Repetidos', queimar1: 'Quemar 1', queimar_t: function (g) { return 'Quemar todos (+' + g + ' brasas)'; }, queimou: function (g) { return '¡Quemados! +' + g + ' brasas.'; }, merc: 'El Mercader', merc_btn: '🧙 Abrir el Mercader', merc_txt: function (p) { return 'Cambia brasas por un cromo que te falta. Precios: común ' + p[0] + ', rara ' + p[1] + ', épica ' + p[2] + ', legendaria ' + p[3] + ' (una legendaria por semana).'; }, merc_tem: function (n) { return 'Tus brasas: ' + n; }, merc_comprar: function (n, p) { return 'Comprar el ' + n + ' por ' + p + ' brasas'; }, merc_ok: function (n) { return '¡El cromo ' + n + ' está en tu bolsa!'; }, merc_sem: 'Brasas insuficientes.', merc_lend: 'Ya compraste una legendaria en los últimos 7 días.', merc_nada: 'Ya tienes todos los de esta rareza.', merc_mais: 'Mostrar más', merc_escolha: 'Toca un cromo para elegirlo.', fog_txt: 'Al quemar cromos repetidos ganas brasas: común 1, rara 2, épica 4, legendaria 8. Cada 10 brasas encienden un sobre nuevo.', repetida: 'Repetido', conta_t: 'Cuenta', ler: 'Leer la historia', jogar: 'Jugar', fechar: 'Cerrar', c_txt: 'Entra con tu correo para llevar el álbum a otros dispositivos.', c_email: 'Tu correo', c_aceite: 'Tengo 13 años o más y acepto que Boreal Saga Play guarde mi correo y el progreso de mi álbum para sincronizar entre dispositivos. Puedo salir y borrar todo cuando quiera.', c_enviar: 'Enviar enlace de acceso', c_enviado: 'Si el correo es correcto, el enlace ya llegó. Vale 15 minutos.', c_con: function (e) { return 'Conectado como ' + e; }, c_sync: 'Sincronizar ahora', c_sync_ok: 'Álbum sincronizado.', c_sair: 'Cerrar sesión', c_apagar: 'Borrar cuenta y datos', c_apagou: 'Cuenta y datos borrados del servidor.', c_erro: 'No se pudo contactar con el servidor. Inténtalo más tarde.', c_link_inv: 'Ese enlace caducó o ya se usó. Pide otro.', c_ent: 'Has entrado. Tu álbum se sincronizó.', c_email_inv: 'Revisa el correo y marca la aceptación.'
  });
  /* Realidade aumentada (3D) da figurinha */
  Object.assign(TXT.pt, { ar_ver: 'Ver em 3D e AR', ar_ilus: 'Ver a ilustração', ar_mesa: 'Ver na sua mesa', ar_dica: 'Gire com o dedo. Em celulares compatíveis, toque em "Ver na sua mesa" e aponte a câmera para uma superfície plana.', ar_erro: 'Não foi possível abrir o 3D agora.', ar_vr: 'Ver em VR' });
  Object.assign(TXT.en, { ar_ver: 'View in 3D and AR', ar_ilus: 'View the illustration', ar_mesa: 'View on your table', ar_dica: 'Rotate with your finger. On supported phones, tap "View on your table" and point the camera at a flat surface.', ar_erro: 'Could not open the 3D view right now.', ar_vr: 'View in VR' });
  Object.assign(TXT.no, { ar_ver: 'Se i 3D og AR', ar_ilus: 'Se illustrasjonen', ar_mesa: 'Se på bordet ditt', ar_dica: 'Roter med fingeren. På støttede mobiler trykker du «Se på bordet ditt» og peker kameraet mot en flat flate.', ar_erro: 'Kunne ikke åpne 3D-visningen akkurat nå.', ar_vr: 'Se i VR' });
  Object.assign(TXT.es, { ar_ver: 'Ver en 3D y RA', ar_ilus: 'Ver la ilustración', ar_mesa: 'Verlo en tu mesa', ar_dica: 'Gira con el dedo. En móviles compatibles, toca «Verlo en tu mesa» y apunta la cámara a una superficie plana.', ar_erro: 'No se pudo abrir la vista 3D ahora.', ar_vr: 'Ver en VR' });
  /* Trocas entre jogadores */
  Object.assign(TXT.pt, {
    minha: '/pt/minha-pagina/',
    tr_t: 'Trocas', tr_btn: '🤝 Abrir Trocas', tr_txt: 'Troque suas repetidas com outros jogadores pelo Mural de ofertas. Sem conversa livre, só mensagens prontas. Figurinhas não valem dinheiro e não podem ser vendidas.',
    tr_login: 'Entre com seu e-mail, na seção Conta logo abaixo, para trocar figurinhas com outros jogadores.',
    tr_regras: 'Valor por raridade: comum 1, rara 2, épica 4, lendária 8. Quem aceita vê os dois lados antes de confirmar. Só uma lendária por semana pode sair de você.',
    tr_carregando: 'Carregando…', tr_fechar: 'Fechar',
    tr_req_t: 'Para liberar as trocas faltam:', tr_req_ap: 'escolher seu apelido', tr_req_dias: function (n) { return 'esperar mais ' + n + (n === 1 ? ' dia' : ' dias') + ' de conta'; }, tr_req_figs: function (n) { return 'colar mais ' + n + ' figurinhas no álbum'; },
    tr_ap_t: 'Escolha seu apelido', tr_ap_txt: 'Este é o nome que os outros jogadores veem no Mural. Ele não revela quem você é e não pode ser trocado depois, a não ser apagando a conta.', tr_ap_novas: 'Outras opções', tr_ap_ok: function (a) { return 'Seu apelido é ' + a + '.'; },
    tr_mural: 'Mural', tr_minhas: 'Minhas ofertas', tr_criar: 'Criar oferta', tr_so_posso: 'Só as que posso aceitar',
    tr_vazio_mural: 'Nenhuma oferta no momento. Crie a primeira!', tr_vazio_minhas: 'Você não tem ofertas abertas nem trocas recentes.',
    tr_da: 'Oferece', tr_quer: 'Quer', tr_valor: function (n) { return 'valor ' + n; }, tr_qualquer: 'qualquer',
    tr_aceitar: 'Aceitar', tr_nao_posso: 'Você não tem as repetidas pedidas', tr_cancelar: 'Cancelar oferta', tr_publicar: 'Publicar oferta',
    tr_confirma_t: 'Confirmar troca com', tr_voce_da: 'Você dá', tr_voce_recebe: 'Você recebe', tr_confirmar: 'Confirmar troca', tr_voltar: 'Voltar',
    tr_ofer_ok: 'Oferta publicada. Suas figurinhas ficam guardadas até alguém aceitar ou você cancelar.', tr_aceit_ok: 'Troca feita! As figurinhas novas estão na sua bolsa.', tr_cancel_ok: 'Oferta cancelada. As figurinhas voltaram às suas repetidas.',
    tr_esc_da: 'O que você oferece (até 4, das suas repetidas)', tr_esc_quer: 'O que você quer (até 4)', tr_sem_rep: 'Você não tem repetidas para oferecer ainda.', tr_qualquer_q: function (n) { return 'Qualquer ' + n.toLowerCase(); },
    tr_esp: 'Escolher uma específica', tr_esp_t: 'Figurinhas que faltam', tr_msg: 'Mensagem pronta', tr_tira: 'Remover', tr_por: function (a) { return 'de ' + a; },
    tr_aceita_por: function (a) { return 'Aceita por ' + a; }, tr_aberta: 'Aberta', tr_resumo: function (a, b) { return 'Você oferece valor ' + a + ' e pede valor ' + b + '.'; },
    tr_msgs: ['Boa troca!', 'Faltam poucas para completar meu álbum!', 'Troco com prazer.', 'Procuro esta figurinha há tempos.', 'Obrigado por trocar!', 'Vamos completar os álbuns!'],
    tr_e: { sem_figurinha: 'Alguma figurinha dessa troca já não está nas suas repetidas.', limite_abertas: 'Você já tem o máximo de ofertas abertas.', limite_dia: 'Limite diário de trocas atingido. Volte amanhã.', limite_lendaria: 'Só uma lendária por semana pode sair de você em trocas.', inelegivel: 'Você ainda não cumpre os requisitos para trocar.', indisponivel: 'Esta oferta não está mais disponível.', catalogo: 'As trocas estão indisponíveis agora. Tente mais tarde.', apelido_uso: 'Esse apelido acabou de ser escolhido por outra pessoa. Escolha outro.', dados: 'Algo nessa troca não confere. Atualize e tente de novo.', apelido: 'Apelido inválido.' }
  });
  Object.assign(TXT.en, {
    minha: '/my-page/',
    tr_t: 'Trades', tr_btn: '🤝 Open Trades', tr_txt: 'Swap your duplicates with other players on the Offer Board. No free chat, only ready-made messages. Stickers have no cash value and cannot be sold.',
    tr_login: 'Sign in with your email, in the Account section just below, to trade stickers with other players.',
    tr_regras: 'Value by rarity: common 1, rare 2, epic 4, legendary 8. Whoever accepts sees both sides before confirming. Only one legendary a week can leave you.',
    tr_carregando: 'Loading…', tr_fechar: 'Close',
    tr_req_t: 'To unlock trading you still need to:', tr_req_ap: 'choose your nickname', tr_req_dias: function (n) { return 'wait ' + n + (n === 1 ? ' more day' : ' more days') + ' of account age'; }, tr_req_figs: function (n) { return 'paste ' + n + ' more stickers in the album'; },
    tr_ap_t: 'Choose your nickname', tr_ap_txt: 'This is the name other players see on the board. It does not reveal who you are and cannot be changed later, except by deleting the account.', tr_ap_novas: 'More options', tr_ap_ok: function (a) { return 'Your nickname is ' + a + '.'; },
    tr_mural: 'Board', tr_minhas: 'My offers', tr_criar: 'Create offer', tr_so_posso: 'Only those I can accept',
    tr_vazio_mural: 'No offers right now. Create the first one!', tr_vazio_minhas: 'You have no open offers or recent trades.',
    tr_da: 'Offers', tr_quer: 'Wants', tr_valor: function (n) { return 'value ' + n; }, tr_qualquer: 'any',
    tr_aceitar: 'Accept', tr_nao_posso: 'You do not have the duplicates asked for', tr_cancelar: 'Cancel offer', tr_publicar: 'Publish offer',
    tr_confirma_t: 'Confirm trade with', tr_voce_da: 'You give', tr_voce_recebe: 'You receive', tr_confirmar: 'Confirm trade', tr_voltar: 'Back',
    tr_ofer_ok: 'Offer published. Your stickers are held until someone accepts or you cancel.', tr_aceit_ok: 'Trade done! The new stickers are in your bag.', tr_cancel_ok: 'Offer cancelled. The stickers are back in your duplicates.',
    tr_esc_da: 'What you offer (up to 4, from your duplicates)', tr_esc_quer: 'What you want (up to 4)', tr_sem_rep: 'You have no duplicates to offer yet.', tr_qualquer_q: function (n) { return 'Any ' + n.toLowerCase(); },
    tr_esp: 'Pick a specific one', tr_esp_t: 'Stickers you are missing', tr_msg: 'Ready-made message', tr_tira: 'Remove', tr_por: function (a) { return 'from ' + a; },
    tr_aceita_por: function (a) { return 'Accepted by ' + a; }, tr_aberta: 'Open', tr_resumo: function (a, b) { return 'You offer value ' + a + ' and ask for value ' + b + '.'; },
    tr_msgs: ['Good trade!', 'I only need a few more to finish my album!', 'Happy to trade.', 'I have been looking for this sticker for ages.', 'Thanks for trading!', 'Let us complete our albums!'],
    tr_e: { sem_figurinha: 'A sticker in this trade is no longer in your duplicates.', limite_abertas: 'You already have the maximum number of open offers.', limite_dia: 'Daily trade limit reached. Come back tomorrow.', limite_lendaria: 'Only one legendary a week can leave you in trades.', inelegivel: 'You do not meet the requirements to trade yet.', indisponivel: 'This offer is no longer available.', catalogo: 'Trading is unavailable right now. Try again later.', apelido_uso: 'Someone just picked that nickname. Choose another.', dados: 'Something in this trade does not match. Refresh and try again.', apelido: 'Invalid nickname.' }
  });
  Object.assign(TXT.no, {
    minha: '/no/min-side/',
    tr_t: 'Bytter', tr_btn: '🤝 Åpne Bytter', tr_txt: 'Bytt dubletter med andre spillere på Tilbudstavla. Ingen fri chat, bare ferdige meldinger. Klistremerker har ingen pengeverdi og kan ikke selges.',
    tr_login: 'Logg inn med e-posten din, i Konto-delen rett under, for å bytte klistremerker med andre spillere.',
    tr_regras: 'Verdi etter sjeldenhet: vanlig 1, sjelden 2, episk 4, legendarisk 8. Den som godtar ser begge sider før bekreftelse. Bare én legendarisk i uka kan forlate deg.',
    tr_carregando: 'Laster…', tr_fechar: 'Lukk',
    tr_req_t: 'For å låse opp bytter mangler du:', tr_req_ap: 'å velge kallenavn', tr_req_dias: function (n) { return 'å vente ' + n + (n === 1 ? ' dag til' : ' dager til') + ' på kontoalder'; }, tr_req_figs: function (n) { return 'å lime inn ' + n + ' klistremerker til i albumet'; },
    tr_ap_t: 'Velg kallenavn', tr_ap_txt: 'Dette er navnet de andre spillerne ser på tavla. Det avslører ikke hvem du er og kan ikke endres senere, bortsett fra ved å slette kontoen.', tr_ap_novas: 'Flere forslag', tr_ap_ok: function (a) { return 'Kallenavnet ditt er ' + a + '.'; },
    tr_mural: 'Tavle', tr_minhas: 'Mine tilbud', tr_criar: 'Lag tilbud', tr_so_posso: 'Bare de jeg kan godta',
    tr_vazio_mural: 'Ingen tilbud akkurat nå. Lag det første!', tr_vazio_minhas: 'Du har ingen åpne tilbud eller nylige bytter.',
    tr_da: 'Tilbyr', tr_quer: 'Vil ha', tr_valor: function (n) { return 'verdi ' + n; }, tr_qualquer: 'hvilken som helst',
    tr_aceitar: 'Godta', tr_nao_posso: 'Du har ikke dublettene som etterspørres', tr_cancelar: 'Avbryt tilbud', tr_publicar: 'Publiser tilbud',
    tr_confirma_t: 'Bekreft bytte med', tr_voce_da: 'Du gir', tr_voce_recebe: 'Du får', tr_confirmar: 'Bekreft bytte', tr_voltar: 'Tilbake',
    tr_ofer_ok: 'Tilbudet er publisert. Klistremerkene dine holdes til noen godtar eller du avbryter.', tr_aceit_ok: 'Byttet er gjort! De nye klistremerkene ligger i posen din.', tr_cancel_ok: 'Tilbudet er avbrutt. Klistremerkene er tilbake blant dublettene dine.',
    tr_esc_da: 'Det du tilbyr (opptil 4, fra dublettene dine)', tr_esc_quer: 'Det du vil ha (opptil 4)', tr_sem_rep: 'Du har ingen dubletter å tilby ennå.', tr_qualquer_q: function (n) { return 'Hvilken som helst ' + n.toLowerCase(); },
    tr_esp: 'Velg et bestemt', tr_esp_t: 'Klistremerker du mangler', tr_msg: 'Ferdig melding', tr_tira: 'Fjern', tr_por: function (a) { return 'fra ' + a; },
    tr_aceita_por: function (a) { return 'Godtatt av ' + a; }, tr_aberta: 'Åpen', tr_resumo: function (a, b) { return 'Du tilbyr verdi ' + a + ' og ber om verdi ' + b + '.'; },
    tr_msgs: ['Fint bytte!', 'Jeg mangler bare noen få for å fullføre albumet!', 'Bytter gjerne.', 'Jeg har lett etter dette klistremerket lenge.', 'Takk for byttet!', 'La oss fullføre albumene!'],
    tr_e: { sem_figurinha: 'Et klistremerke i dette byttet ligger ikke lenger blant dublettene dine.', limite_abertas: 'Du har allerede maks antall åpne tilbud.', limite_dia: 'Daglig bytte-grense nådd. Kom tilbake i morgen.', limite_lendaria: 'Bare én legendarisk i uka kan forlate deg i bytter.', inelegivel: 'Du oppfyller ikke kravene for å bytte ennå.', indisponivel: 'Dette tilbudet er ikke lenger tilgjengelig.', catalogo: 'Bytter er utilgjengelige akkurat nå. Prøv igjen senere.', apelido_uso: 'Noen valgte akkurat det kallenavnet. Velg et annet.', dados: 'Noe i dette byttet stemmer ikke. Oppdater og prøv igjen.', apelido: 'Ugyldig kallenavn.' }
  });
  Object.assign(TXT.es, {
    minha: '/es/mi-pagina/',
    tr_t: 'Intercambios', tr_btn: '🤝 Abrir Intercambios', tr_txt: 'Cambia tus repetidos con otros jugadores en el Tablón de ofertas. Sin chat libre, solo mensajes prediseñados. Los cromos no tienen valor en dinero y no se pueden vender.',
    tr_login: 'Entra con tu correo, en la sección Cuenta justo debajo, para intercambiar cromos con otros jugadores.',
    tr_regras: 'Valor por rareza: común 1, rara 2, épica 4, legendaria 8. Quien acepta ve los dos lados antes de confirmar. Solo una legendaria por semana puede salir de ti.',
    tr_carregando: 'Cargando…', tr_fechar: 'Cerrar',
    tr_req_t: 'Para activar los intercambios te falta:', tr_req_ap: 'elegir tu apodo', tr_req_dias: function (n) { return 'esperar ' + n + (n === 1 ? ' día más' : ' días más') + ' de antigüedad de la cuenta'; }, tr_req_figs: function (n) { return 'pegar ' + n + ' cromos más en el álbum'; },
    tr_ap_t: 'Elige tu apodo', tr_ap_txt: 'Es el nombre que ven los demás jugadores en el tablón. No revela quién eres y no se puede cambiar después, salvo borrando la cuenta.', tr_ap_novas: 'Más opciones', tr_ap_ok: function (a) { return 'Tu apodo es ' + a + '.'; },
    tr_mural: 'Tablón', tr_minhas: 'Mis ofertas', tr_criar: 'Crear oferta', tr_so_posso: 'Solo las que puedo aceptar',
    tr_vazio_mural: 'No hay ofertas ahora. ¡Crea la primera!', tr_vazio_minhas: 'No tienes ofertas abiertas ni intercambios recientes.',
    tr_da: 'Ofrece', tr_quer: 'Quiere', tr_valor: function (n) { return 'valor ' + n; }, tr_qualquer: 'cualquiera',
    tr_aceitar: 'Aceptar', tr_nao_posso: 'No tienes los repetidos que piden', tr_cancelar: 'Cancelar oferta', tr_publicar: 'Publicar oferta',
    tr_confirma_t: 'Confirmar intercambio con', tr_voce_da: 'Tú das', tr_voce_recebe: 'Tú recibes', tr_confirmar: 'Confirmar intercambio', tr_voltar: 'Volver',
    tr_ofer_ok: 'Oferta publicada. Tus cromos quedan guardados hasta que alguien acepte o canceles.', tr_aceit_ok: '¡Intercambio hecho! Los cromos nuevos están en tu bolsa.', tr_cancel_ok: 'Oferta cancelada. Los cromos volvieron a tus repetidos.',
    tr_esc_da: 'Lo que ofreces (hasta 4, de tus repetidos)', tr_esc_quer: 'Lo que quieres (hasta 4)', tr_sem_rep: 'Todavía no tienes repetidos para ofrecer.', tr_qualquer_q: function (n) { return 'Cualquier ' + n.toLowerCase(); },
    tr_esp: 'Elegir uno concreto', tr_esp_t: 'Cromos que te faltan', tr_msg: 'Mensaje prediseñado', tr_tira: 'Quitar', tr_por: function (a) { return 'de ' + a; },
    tr_aceita_por: function (a) { return 'Aceptada por ' + a; }, tr_aberta: 'Abierta', tr_resumo: function (a, b) { return 'Ofreces valor ' + a + ' y pides valor ' + b + '.'; },
    tr_msgs: ['¡Buen intercambio!', '¡Me faltan pocos cromos para completar mi álbum!', 'Intercambio con gusto.', 'Llevo mucho tiempo buscando este cromo.', '¡Gracias por intercambiar!', '¡Completemos los álbumes!'],
    tr_e: { sem_figurinha: 'Un cromo de este intercambio ya no está en tus repetidos.', limite_abertas: 'Ya tienes el máximo de ofertas abiertas.', limite_dia: 'Límite diario de intercambios alcanzado. Vuelve mañana.', limite_lendaria: 'Solo una legendaria por semana puede salir de ti en intercambios.', inelegivel: 'Todavía no cumples los requisitos para intercambiar.', indisponivel: 'Esta oferta ya no está disponible.', catalogo: 'Los intercambios no están disponibles ahora. Inténtalo más tarde.', apelido_uso: 'Alguien acaba de elegir ese apodo. Elige otro.', dados: 'Algo de este intercambio no coincide. Actualiza e inténtalo de nuevo.', apelido: 'Apodo no válido.' }
  });
  var TX = TXT[L] || TXT.en;
  var NATS = []; ITENS.forEach(function (x) { if (x.k && NATS.indexOf(x.k) < 0) NATS.push(x.k); });

  /* ---------- tela imersiva com imagem de fundo ---------- */
  var FUNDOS = CAT.fundos || [], camada = 0, camadas = [], fundoAtual = '';
  function fundo(i) {
    var u = FUNDOS[i] || FUNDOS.filter(Boolean)[0] || ''; if (!u || u === fundoAtual || !camadas.length) return;
    fundoAtual = u; camada = 1 - camada;
    camadas[camada].style.backgroundImage = 'url("' + u + '")';
    camadas[camada].classList.add('on'); camadas[1 - camada].classList.remove('on');
  }
  function imersivo() {
    document.body.classList.add('sg-imersivo');
    var f = document.createElement('div'); f.className = 'sg-fundo'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<i></i><i></i><b></b>'; host.insertBefore(f, host.firstChild); camadas = [].slice.call(f.querySelectorAll('i'));
    var top = document.createElement('div'); top.className = 'sg-top';
    top.innerHTML = '<a class="sg-home" href="' + TX.jogos + '">Boreal Saga Play</a><nav class="sg-top-nav">' +
      '<a href="' + TX.galeria + '"' + (MODO === 'galeria' ? ' aria-current="page"' : '') + '>' + esc(TX.menu_g) + '</a>' +
      '<a href="' + TX.album + '"' + (MODO === 'album' ? ' aria-current="page"' : '') + '>' + esc(TX.menu_a) + '</a>' +
      '<a href="' + TX.jogos + '">' + esc(TX.jg) + '</a></nav>' +
      '<button type="button" class="sg-fs" hidden></button><button type="button" class="sg-volta">← ' + esc(TX.volta_b) + '</button>';
    host.insertBefore(top, f.nextSibling);
    top.querySelector('.sg-volta').onclick = function () {
      var mesmo = false; try { mesmo = document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
      if (mesmo && history.length > 1) history.back(); else location.href = TX.home;
    };
    var b = top.querySelector('.sg-fs'), el0 = host;
    var pode = !!(el0.requestFullscreen || el0.webkitRequestFullscreen);
    function rot() { var on = document.fullscreenElement || document.webkitFullscreenElement; b.textContent = '⛶ ' + (on ? TX.fs_sair : TX.fs); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (pode) {
      b.hidden = false; rot();
      b.onclick = function () {
        var on = document.fullscreenElement || document.webkitFullscreenElement;
        try { if (on) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (el0.requestFullscreen || el0.webkitRequestFullscreen).call(el0); } catch (e) {}
      };
      document.addEventListener('fullscreenchange', rot); document.addEventListener('webkitfullscreenchange', rot);
    }
  }
  imersivo();

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { n = String(n); return n.length < 3 ? ('000' + n).slice(-3) : n; }
  function mini(m) { return m ? m.replace('/materias/', '/materias/mini/') : ''; }
  function img(x, cls, grande) {
    if (!x.m) return '<span class="' + cls + ' sg-semimg" aria-hidden="true">ᚠ</span>';
    var src = grande ? x.m : mini(x.m);
    return '<img class="' + cls + '" src="' + esc(src) + '" alt="" loading="lazy" decoding="async"' + (grande ? '' : ' onerror="this.onerror=null;this.src=\'' + esc(x.m) + '\'"') + '>';
  }
  function cred(x) { return x.c != null ? x.c : CAT.cred; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function rnd() {
    try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
  }
  var ST_OK = true;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { ST_OK = false; return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { ST_OK = false; return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { ST_OK = false; } }

  /* ---------- estado ---------- */
  var PERFIL = 1; try { var pp = parseInt(lsGet('bt_alb_perfil'), 10); if (window.BT_CLUBE && pp >= 2 && pp <= 4) PERFIL = pp; } catch (e) {}
  var KEY = PERFIL === 1 ? 'bt_alb_v1' : 'bt_alb_v1_p' + PERFIL, CAP_DIA = (window.BT_CLUBE ? 4 : 3), CUSTO_FOG = 10, BRASA = [1, 2, 4, 8], PESO = [60, 25, 11, 4];
  function vazio() { return { v: 1, stuck: {}, bag: {}, dup: {}, dpk: 0, wpk: 0, day: '', won: {}, ember: 0, opened: 0, seals: {}, lend: '', t: 0, rev: 0, dd: {} }; }
  var PRECO = [8, 16, 32, 64], LEND_DIAS = 7, MAX_DUP = 99;
  function idOk(id) { return typeof id === 'string' && id.length > 0 && id.length <= 200 && /^[A-Za-z0-9_\-.]+$/.test(id); }
  function limpa(s) {
    var o = vazio();
    if (!s || s.v !== 1) return o;
    ['stuck', 'bag', 'won', 'seals'].forEach(function (k) {
      var src = s[k] || {};
      Object.keys(src).forEach(function (id) { if (k === 'won' || k === 'seals' || idOk(id)) o[k][id] = 1; });
    });
    Object.keys(o.stuck).forEach(function (id) { delete o.bag[id]; });
    ['dpk', 'wpk', 'ember', 'opened', 't'].forEach(function (k) { var n = parseInt(s[k], 10); o[k] = n > 0 ? n : 0; });
    o.dpk = Math.min(o.dpk, CAP_DIA);
    var dd = s.dup || {};
    Object.keys(dd).forEach(function (id) { var n = parseInt(dd[id], 10); if (idOk(id) && n > 0) o.dup[id] = Math.min(n, MAX_DUP); });
    var rv = parseInt(s.rev, 10); o.rev = rv > 0 ? rv : 0;
    var d2 = s.dd || {};
    Object.keys(d2).forEach(function (id) { var n = parseInt(d2[id], 10); if (idOk(id) && n && Math.abs(n) <= 9999) o.dd[id] = n; });
    o.lend = typeof s.lend === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.lend) ? s.lend : '';
    o.day = typeof s.day === 'string' ? s.day.slice(0, 10) : '';
    return o;
  }
  var S;
  try { S = limpa(JSON.parse(lsGet(KEY) || 'null')); } catch (e) { S = vazio(); }
  var SEM_SALVAR = false, aoSalvar = null;
  function salvar() { S.t = Date.now(); if (!lsSet(KEY, JSON.stringify(S))) SEM_SALVAR = true; if (aoSalvar) aoSalvar(); }
  function paraObj() { return { app: 'boreal-album', v: 1, stuck: Object.keys(S.stuck), bag: Object.keys(S.bag), won: Object.keys(S.won), dpk: S.dpk, wpk: S.wpk, ember: S.ember, day: S.day, opened: S.opened, dup: S.dup, lend: S.lend }; }
  /* Junta dados de outro aparelho (ou arquivo) aos daqui: nunca perde figurinha. */
  function mesclar(o, semDup) {
    (o.stuck || []).forEach(function (id) { if (idOk(id)) { S.stuck[id] = 1; delete S.bag[id]; } });
    (o.bag || []).forEach(function (id) { if (idOk(id) && !S.stuck[id]) S.bag[id] = 1; });
    var od = semDup ? {} : (o.dup || {});
    Object.keys(od).forEach(function (id) { var n = Math.min(MAX_DUP, parseInt(od[id], 10) || 0); if (idOk(id) && n > (S.dup[id] || 0)) S.dup[id] = n; });
    if (typeof o.lend === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.lend) && o.lend > S.lend) S.lend = o.lend;
    (o.won || []).forEach(function (id) { if (typeof id === 'string' && id.length < 80) S.won[id] = 1; });
    S.wpk = Math.max(S.wpk, Math.min(999, parseInt(o.wpk, 10) || 0));
    S.dpk = Math.max(S.dpk, Math.min(CAP_DIA, parseInt(o.dpk, 10) || 0));
    S.ember = Math.max(S.ember, Math.min(9999, parseInt(o.ember, 10) || 0));
    if (typeof o.day === 'string' && o.day > S.day) S.day = o.day.slice(0, 10);
    S.opened = Math.max(S.opened, parseInt(o.opened, 10) || 0);
  }
  /* Controle das repetidas entre aparelhos e trocas: o servidor manda no monte de repetidas;
     o aparelho guarda só o que mudou desde a última sincronização (dd) e refaz a conta em cima. */
  function ddMais(id, n) { var v = (S.dd[id] || 0) + n; if (v) S.dd[id] = v; else delete S.dd[id]; }
  function adotar(dados, rev) {
    rev = parseInt(rev, 10) || 0;
    if (dados) {
      if (!S.rev) mesclar(dados);
      else if (rev !== S.rev) {
        mesclar(dados, true);
        var sd = dados.dup || {}, novo = {};
        Object.keys(sd).concat(Object.keys(S.dd)).forEach(function (id) {
          if (!idOk(id) || novo[id] != null) return;
          novo[id] = Math.max(0, Math.min(MAX_DUP, (parseInt(sd[id], 10) || 0) + (S.dd[id] || 0)));
        });
        S.dup = {}; Object.keys(novo).forEach(function (id) { if (novo[id] > 0) S.dup[id] = novo[id]; });
      }
    }
    S.rev = rev;
  }
  function hoje() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function diasEntre(a, b) { var p = a.split('-'), q = b.split('-'); return Math.round((Date.UTC(+q[0], +q[1] - 1, +q[2]) - Date.UTC(+p[0], +p[1] - 1, +p[2])) / 864e5); }
  function qtdColadas() { return Object.keys(S.stuck).filter(function (i) { return POR[i]; }).length; }
  function possui(id) { return !!(S.stuck[id] || S.bag[id]); }
  function pacotes() { return S.dpk + S.wpk; }

  /* Pacotes: um por dia (guarda até 3) e um por jogo vencido (uma vez por jogo). */
  function creditar() {
    var h = hoje(), ganhos = 0;
    if (S.day !== h) {
      var d = S.day ? Math.max(0, diasEntre(S.day, h)) : 1;
      S.dpk = Math.min(CAP_DIA, S.dpk + Math.min(d, CAP_DIA)); S.day = h;
    }
    var validos = {};
    try { var J = window.BT_JOGOS || {}; Object.keys(J).forEach(function (l) { J[l].forEach(function (g) { validos[g[0]] = 1; }); }); } catch (e) {}
    var tem = Object.keys(validos).length > 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('bt_med_') !== 0) continue;
        var rest = k.slice(7), cut = rest.lastIndexOf('_'); if (cut < 1) continue;
        var id = rest.slice(0, cut);
        if (tem ? !validos[id] : id.indexOf('jogo-') !== 0) continue;
        if (!(parseInt(localStorage.getItem(k), 10) > 0) || S.won[id]) continue;
        S.won[id] = 1; S.wpk++; ganhos++;
      }
    } catch (e) {}
    /* Desafio do dia, sequência e meta da semana (jogador.js) deixam pacotes em bt_jog_v1.pend. */
    try {
      var J = JSON.parse(lsGet('bt_jog_v1') || 'null');
      if (J && J.pend > 0) { var q = Math.min(J.pend, 20); S.wpk += q; ganhos += q; J.pend = 0; lsSet('bt_jog_v1', JSON.stringify(J)); }
    } catch (e) {}
    salvar();
    return ganhos;
  }

  /* ---------- sorteio ---------- */
  function sortear(exigeNova, extra) {
    var cand = ITENS.filter(function (x) { return !possui(x.i) && !extra[x.i]; });
    if (!exigeNova || !cand.length) cand = ITENS;
    var por = [[], [], [], []], tot = 0;
    cand.forEach(function (x) { por[x.q].push(x); });
    for (var q = 0; q < 4; q++) if (por[q].length) tot += PESO[q];
    var r = rnd() * tot, qq = 0;
    for (q = 0; q < 4; q++) { if (!por[q].length) continue; if (r < PESO[q]) { qq = q; break; } r -= PESO[q]; qq = q; }
    var lista = por[qq];
    return lista[Math.floor(rnd() * lista.length)];
  }
  function abrirPacote() {
    if (pacotes() < 1) return null;
    if (S.dpk > 0) S.dpk--; else S.wpk--;
    var novos = {}, cartas = [];
    var faltam = ITENS.some(function (x) { return !possui(x.i); });
    for (var k = 0; k < 3; k++) {
      var x = sortear(faltam && (k === 0 || rnd() < 0.5), novos);
      var nova = !possui(x.i) && !novos[x.i];
      if (nova) { novos[x.i] = 1; S.bag[x.i] = 1; }
      else if ((S.dup[x.i] || 0) >= MAX_DUP) { S.ember += BRASA[x.q]; }
      else { S.dup[x.i] = (S.dup[x.i] || 0) + 1; ddMais(x.i, 1); }
      cartas.push({ x: x, nova: nova });
    }
    S.opened++; salvar();
    return cartas;
  }
  function queimar(id, n) {
    var x = POR[id], t = S.dup[id] || 0; n = Math.min(n, t);
    if (!x || n < 1) return 0;
    if (t - n > 0) S.dup[id] = t - n; else delete S.dup[id];
    ddMais(id, -n);
    var g = n * BRASA[x.q]; S.ember += g; salvar(); return g;
  }
  function queimarTodas() {
    var g = 0; Object.keys(S.dup).forEach(function (id) { if (POR[id]) g += queimar(id, S.dup[id]); }); return g;
  }
  function podeLend() { return !S.lend || diasEntre(S.lend, hoje()) >= LEND_DIAS; }
  function comprar(id) {
    var x = POR[id]; if (!x || possui(id)) return 'tem';
    if (x.q === 3 && !podeLend()) return 'lend';
    if (S.ember < PRECO[x.q]) return 'brasas';
    S.ember -= PRECO[x.q]; S.bag[id] = 1; if (x.q === 3) S.lend = hoje(); salvar(); return true;
  }
  function acenderFogueira() {
    if (S.ember < CUSTO_FOG) return false;
    S.ember -= CUSTO_FOG; S.wpk++; salvar(); return true;
  }
  function colar(id) {
    if (!S.bag[id]) return false;
    delete S.bag[id]; S.stuck[id] = 1;
    var v = POR[id].s, tot = 0, got = 0;
    ITENS.forEach(function (x) { if (x.s === v) { tot++; if (S.stuck[x.i]) got++; } });
    var msg = '';
    if (tot && got === tot && !S.seals['v' + v]) { S.seals['v' + v] = 1; msg = TX.vol_ok(TX.reinos[v]); }
    if (qtdColadas() === TOTAL && !S.seals.tudo) { S.seals.tudo = 1; msg = TX.alb_ok; }
    salvar();
    return msg || true;
  }

  /* ---------- aviso e diálogo ---------- */
  var live = el('div', 'sg-live'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); host.appendChild(live);
  var toastT;
  function aviso(txt) {
    live.textContent = ''; var t = el('div', 'sg-toast', esc(txt)); live.appendChild(t);
    clearTimeout(toastT); toastT = setTimeout(function () { live.textContent = ''; }, 5200);
  }
  var foco, aberto = null;
  function abrirDialogo(dlg, aoFechar, inicial) {
    foco = document.activeElement; aberto = { dlg: dlg, fechar: aoFechar };
    document.body.classList.add('sg-trava');
    host.appendChild(dlg);
    (inicial || dlg.querySelector('button,a[href]') || dlg).focus();
  }
  function fecharDialogo() {
    if (!aberto) return;
    var a = aberto; aberto = null;
    if (a.dlg.parentNode) a.dlg.parentNode.removeChild(a.dlg);
    document.body.classList.remove('sg-trava');
    if (a.fechar) a.fechar();
    if (foco && foco.focus && document.contains(foco)) foco.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (!aberto) return;
    if (e.key === 'Escape') { e.preventDefault(); fecharDialogo(); return; }
    if (e.key === 'Tab') {
      var f = [].slice.call(aberto.dlg.querySelectorAll('button:not([disabled]),a[href],input,select,[tabindex="0"]')).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* ---------- 3D / realidade aumentada (model-viewer, carregado só ao tocar) ---------- */
  function carregarMV(cb) {
    if (window.customElements && customElements.get('model-viewer')) return cb();
    var s = document.createElement('script'); s.type = 'module'; s.src = '/g/ar/model-viewer.min.js';
    s.onload = function () { customElements.whenDefined('model-viewer').then(cb); };
    s.onerror = function () { aviso(TX.ar_erro); };
    document.head.appendChild(s);
  }
  function alternarAR(dlg, x, bt) {
    var fig = dlg.querySelector('.sg-fig'); if (!fig) return;
    if (fig.getAttribute('data-ar')) { fig.innerHTML = fig._h; fig.removeAttribute('data-ar'); bt.textContent = TX.ar_ver; return; }
    carregarMV(function () {
      fig._h = fig.innerHTML; fig.setAttribute('data-ar', '1'); bt.textContent = TX.ar_ilus;
      fig.innerHTML = '<model-viewer class="sg-mv" src="/g/ar/' + esc(x.i) + '.glb" alt="' + esc(x.a) + '" ar ar-modes="scene-viewer quick-look" ar-placement="floor" ar-scale="fixed" camera-controls touch-action="pan-y" auto-rotate shadow-intensity="1.2" shadow-softness="0.8" exposure="1.1" interaction-prompt="none" camera-orbit="0deg 78deg auto"><button slot="ar-button" type="button" class="sg-btn sg-btn-p sg-ar-b">' + esc(TX.ar_mesa) + '</button></model-viewer><p class="sg-ar-d">' + esc(TX.ar_dica) + '</p>';
    });
  }

  /* ---------- visor (lightbox) ---------- */
  function visor(lista, pos) {
    var x0 = lista[pos], dlg = el('div', 'sg-dlg sg-visor'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    function desenhar() {
      var x = lista[pos], c = cred(x);
      dlg.innerHTML = '<div class="sg-visor-in q' + x.q + '">' +
        '<button type="button" class="sg-x" aria-label="' + esc(TX.fechar) + '">×</button>' +
        '<figure class="sg-fig">' + (x.m ? '<span class="sg-wm"><img src="' + esc(x.m) + '" alt="' + esc(x.a) + '" decoding="async"><img class="sg-marca" src="/g/vr/marca.png" alt="" aria-hidden="true" decoding="async"></span>' : '<span class="sg-semimg big" aria-hidden="true">ᚠ</span>') + '</figure>' +
        '<div class="sg-info"><p class="sg-sel"><span class="sg-q q' + x.q + '">' + esc(TX.rar[x.q]) + '</span> <span>' + esc(TX.num) + ' ' + pad(x.n) + ' / ' + TOTAL + '</span>' + (possui(x.i) ? ' <span class="sg-tem">✓ ' + esc(TX.tenho) + '</span>' : '') + '</p>' +
        '<h2 id="sg-v-t">' + esc(x.t) + '</h2><p class="sg-reino">' + esc(TX.reinos[x.s]) + (x.k ? ' · ' + esc(x.k) : '') + '</p>' +
        '<p class="sg-res">' + esc(x.r) + '</p>' +
        (x.ar ? '<p class="sg-ar-linha"><button type="button" class="sg-btn sg-ar-t">' + esc(TX.ar_ver) + '</button><a class="sg-btn" href="/g/vr/?l=' + L + '&h=' + encodeURIComponent(x.i) + '">' + esc(TX.ar_vr) + '</a></p>' : '') +
        '<p class="sg-acoes"><a class="sg-btn sg-btn-p" href="' + esc(x.u) + '">' + esc(TX.ler) + '</a>' + (x.j ? '<a class="sg-btn sg-btn-p" href="' + esc(x.j) + '">▶ ' + esc(TX.jogar) + '</a>' : '') + '</p>' +
        '<p class="sg-cred">Boreal Saga Play</p></div>' +
        (lista.length > 1 ? '<button type="button" class="sg-nav sg-nav-a" aria-label="' + esc(TX.ant) + '">‹</button><button type="button" class="sg-nav sg-nav-p" aria-label="' + esc(TX.prox) + '">›</button>' : '') +
        '</div>';
      dlg.setAttribute('aria-labelledby', 'sg-v-t');
      dlg.querySelector('.sg-x').onclick = fecharDialogo;
      var bAR = dlg.querySelector('.sg-ar-t'); if (bAR) bAR.onclick = function () { alternarAR(dlg, x, bAR); };
      var a = dlg.querySelector('.sg-nav-a'), p = dlg.querySelector('.sg-nav-p');
      if (a) { a.onclick = function () { ir(-1); }; p.onclick = function () { ir(1); }; }
    }
    function ir(d) { pos = (pos + d + lista.length) % lista.length; var f = document.activeElement && document.activeElement.className; desenhar(); var alvo = dlg.querySelector(f && f.indexOf('sg-nav-a') >= 0 ? '.sg-nav-a' : f && f.indexOf('sg-nav-p') >= 0 ? '.sg-nav-p' : '.sg-x'); if (alvo) alvo.focus(); }
    desenhar();
    dlg.addEventListener('click', function (e) { if (e.target === dlg) fecharDialogo(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') ir(-1); else if (e.key === 'ArrowRight') ir(1); });
    var sx = null;
    dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) ir(dx < 0 ? 1 : -1); }, { passive: true });
    abrirDialogo(dlg, null, dlg.querySelector('.sg-x'));
    return x0;
  }

  /* =========================================================
     GALERIA
     ========================================================= */
  function galeria() {
    var F = { q: '', s: -1, k: '', r: -1 }, mostrar = 48, params = new URLSearchParams(location.search);
    if (params.has('secao')) { var n = parseInt(params.get('secao'), 10); if (n >= 0 && n < 4) F.s = n; }
    if (params.has('q')) F.q = String(params.get('q')).slice(0, 80);
    root.innerHTML = '';
    var bar = el('div', 'sg-filtros');
    var chips = el('div', 'sg-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', TX.reino);
    var busca = el('input', 'sg-busca'); busca.type = 'search'; busca.placeholder = TX.busca; busca.setAttribute('aria-label', TX.busca); busca.value = F.q;
    var selN = el('select', 'sg-sel-f'); selN.setAttribute('aria-label', TX.natureza);
    selN.innerHTML = '<option value="">' + esc(TX.natureza) + ': ' + esc(TX.todos) + '</option>' + NATS.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('');
    var selR = el('select', 'sg-sel-f'); selR.setAttribute('aria-label', TX.raridade);
    selR.innerHTML = '<option value="-1">' + esc(TX.raridade) + ': ' + esc(TX.todos) + '</option>' + TX.rar.map(function (n, i) { return '<option value="' + i + '">' + esc(n) + '</option>'; }).join('');
    bar.appendChild(busca); bar.appendChild(selN); bar.appendChild(selR);
    var cont = el('p', 'sg-cont'); cont.setAttribute('aria-live', 'polite');
    var grade = el('ul', 'sg-grade');
    var mais = el('button', 'sg-btn sg-mais'); mais.type = 'button'; mais.textContent = TX.mais;
    var alb = el('p', 'sg-lig'); alb.innerHTML = '<a class="sg-btn" href="' + esc(TX.album) + '">' + esc(TX.ir_album) + '</a>';
    root.appendChild(chips); root.appendChild(bar); root.appendChild(cont); root.appendChild(grade); root.appendChild(mais); root.appendChild(alb);
    var atual = [];
    function chipsHtml() {
      var tot = [ITENS.length, 0, 0, 0, 0]; ITENS.forEach(function (x) { tot[x.s + 1]++; });
      chips.innerHTML = ['<button type="button" data-s="-1" aria-pressed="' + (F.s === -1) + '">' + esc(TX.todos) + ' <small>' + tot[0] + '</small></button>']
        .concat(TX.reinos.map(function (n, i) { return '<button type="button" class="c' + i + '" data-s="' + i + '" aria-pressed="' + (F.s === i) + '">' + esc(n) + ' <small>' + tot[i + 1] + '</small></button>'; })).join('');
    }
    function filtrar() {
      var q = F.q.trim().toLowerCase();
      atual = ITENS.filter(function (x) {
        if (F.s >= 0 && x.s !== F.s) return false;
        if (F.k && x.k !== F.k) return false;
        if (F.r >= 0 && x.q !== F.r) return false;
        if (q && (x.t + ' ' + x.r).toLowerCase().indexOf(q) < 0 && pad(x.n).indexOf(q) < 0) return false;
        return true;
      });
    }
    function desenhar() {
      fundo(F.s >= 0 ? F.s : 2);
      chipsHtml(); filtrar();
      var parte = atual.slice(0, mostrar);
      grade.innerHTML = parte.map(function (x, i) {
        return '<li><button type="button" class="sg-card q' + x.q + ' r' + x.s + '" data-i="' + i + '" aria-label="' + esc(x.t + ' — ' + TX.rar[x.q] + ', ' + TX.num + ' ' + pad(x.n)) + '">' +
          '<span class="sg-card-img">' + img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span>' + (possui(x.i) ? '<span class="sg-tem-c" aria-hidden="true">✓</span>' : '') + '</span>' +
          '<span class="sg-card-t">' + esc(x.t) + '</span><span class="sg-card-m"><span class="sg-q q' + x.q + '">' + esc(TX.rar[x.q]) + '</span> ' + esc(TX.reinos[x.s]) + '</span></button></li>';
      }).join('');
      grade.classList.toggle('sg-vazia', !atual.length);
      if (!atual.length) grade.innerHTML = '<li class="sg-nada">' + esc(TX.nada) + ' <button type="button" class="sg-btn sg-lim">' + esc(TX.limpar) + '</button></li>';
      mais.hidden = atual.length <= mostrar;
      cont.textContent = TX.mostrando(parte.length, atual.length);
    }
    function url() {
      try {
        var p = new URLSearchParams(); if (F.s >= 0) p.set('secao', F.s); if (F.q) p.set('q', F.q);
        history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
      } catch (e) {}
    }
    chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; F.s = parseInt(b.getAttribute('data-s'), 10); mostrar = 48; desenhar(); url(); });
    var tq; busca.addEventListener('input', function () { clearTimeout(tq); tq = setTimeout(function () { F.q = busca.value; mostrar = 48; desenhar(); url(); }, 180); });
    selN.addEventListener('change', function () { F.k = selN.value; mostrar = 48; desenhar(); });
    selR.addEventListener('change', function () { F.r = parseInt(selR.value, 10); mostrar = 48; desenhar(); });
    mais.addEventListener('click', function () { mostrar += 48; desenhar(); var cs = grade.querySelectorAll('.sg-card'); if (cs[mostrar - 48]) cs[mostrar - 48].focus(); });
    grade.addEventListener('click', function (e) {
      var l = e.target.closest('.sg-lim'); if (l) { F = { q: '', s: -1, k: '', r: -1 }; busca.value = ''; selN.value = ''; selR.value = '-1'; desenhar(); url(); return; }
      var b = e.target.closest('.sg-card'); if (!b) return;
      visor(atual, parseInt(b.getAttribute('data-i'), 10));
    });
    selN.value = F.k; desenhar();
  }

  /* =========================================================
     ÁLBUM
     ========================================================= */
  function album(ganhos) {
    var vol = 0, sel = null, confirmando = false, nlimpar;
    root.innerHTML = '';
    var topo = el('section', 'sg-topo');
    var bolsaSec = el('section', 'sg-bolsa-sec');
    var tabs = el('div', 'sg-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', TX.vol);
    var pagina = el('ol', 'sg-slots');
    var perfSec = el('section', 'sg-perfis');
    var dica = el('p', 'sg-dica'); dica.setAttribute('aria-live', 'polite');
    var repSec = el('section', 'sg-rep');
    var rodape = el('section', 'sg-rodape');
    root.appendChild(perfSec); root.appendChild(topo); root.appendChild(bolsaSec); root.appendChild(dica); root.appendChild(tabs); root.appendChild(pagina); root.appendChild(repSec); root.appendChild(rodape);

    var CLUBE_NOTA = { pt: 'Clube Boreal: +1 pacote por dia.', en: 'Boreal Club: +1 pack per day.', no: 'Boreal-klubben: +1 pakke per dag.', es: 'Club Boreal: +1 sobre por d\u00eda.' };
    function clubeNota() {
      if (!window.BT_CLUBE) return '';
      var l = String(document.documentElement.lang || 'pt').slice(0, 2).toLowerCase(); if (l === 'nb' || l === 'nn') l = 'no';
      return ' \u00b7 ' + esc(CLUBE_NOTA[l] || CLUBE_NOTA.pt);
    }
    /* ---- Perfis do Clube: o perfil 1 e o album de sempre; 2 a 4 sao albuns separados (so membros) ---- */
    var PX = {
      pt: { t: 'Jogadores do Clube', main: 'Principal', novo: '+ Novo jogador', nome: 'Nome do jogador', criar: 'Criar', aqui: 'Você está no álbum de {n}. Este álbum é separado e não faz trocas.', apagar: 'Apagar este jogador', conf: 'Toque de novo para apagar' },
      en: { t: 'Club players', main: 'Main', novo: '+ New player', nome: 'Player name', criar: 'Create', aqui: 'You are in {n}’s album. This album is separate and does not trade.', apagar: 'Delete this player', conf: 'Tap again to delete' },
      no: { t: 'Klubbspillere', main: 'Hovedspiller', novo: '+ Ny spiller', nome: 'Spillernavn', criar: 'Opprett', aqui: 'Du er i albumet til {n}. Dette albumet er separat og har ingen bytter.', apagar: 'Slett denne spilleren', conf: 'Trykk igjen for å slette' },
      es: { t: 'Jugadores del Club', main: 'Principal', novo: '+ Nuevo jugador', nome: 'Nombre del jugador', criar: 'Crear', aqui: 'Estás en el álbum de {n}. Este álbum es aparte y no hace intercambios.', apagar: 'Borrar este jugador', conf: 'Toca otra vez para borrar' }
    };
    function px() { var l = String(L || 'pt').slice(0, 2).toLowerCase(); if (l === 'nb' || l === 'nn') l = 'no'; return PX[l] || PX.pt; }
    var PERF = {}; try { PERF = JSON.parse(lsGet('bt_alb_perfis') || '{}') || {}; } catch (e) { PERF = {}; }
    function guardarPerfis() { lsSet('bt_alb_perfis', JSON.stringify(PERF)); }
    var tpush, confPerf = false, criando = false;
    function pushPerfil() {
      var c = conta(); if (!API || !c || PERFIL === 1) return Promise.resolve();
      return post('clube_perfil_salvar', { sessao: c.s, slot: PERFIL, dados: JSON.stringify(paraObj()) }).catch(function () {});
    }
    function pushAgendar() { if (!API || !conta() || PERFIL === 1) return; clearTimeout(tpush); tpush = setTimeout(pushPerfil, 2500); }
    function irPara(n) {
      lsSet('bt_alb_perfil', String(n));
      var feito = false; function ir() { if (!feito) { feito = true; location.reload(); } }
      setTimeout(ir, 1500); (PERFIL === 1 ? Promise.resolve() : pushPerfil()).then(ir, ir);
    }
    function desenharPerfis() {
      if (!window.BT_CLUBE || !API) { perfSec.hidden = true; return; }
      perfSec.hidden = false; var T = px(), n = 0, h = '<h2>' + esc(T.t) + '</h2><div class="sg-perf-l">';
      h += '<button type="button" class="sg-btn' + (PERFIL === 1 ? ' sg-btn-p' : '') + '" data-p="1">' + esc(T.main) + '</button>';
      [2, 3, 4].forEach(function (s) { if (PERF[s]) { n++; h += '<button type="button" class="sg-btn' + (PERFIL === s ? ' sg-btn-p' : '') + '" data-p="' + s + '">' + esc(PERF[s]) + '</button>'; } });
      if (n < 3 && !criando) h += '<button type="button" class="sg-btn sg-perf-novo">' + esc(T.novo) + '</button>';
      h += '</div>';
      if (criando) h += '<p class="sg-perf-f"><input type="text" class="sg-busca sg-perf-nome" maxlength="24" placeholder="' + esc(T.nome) + '" aria-label="' + esc(T.nome) + '"> <button type="button" class="sg-btn sg-btn-p sg-perf-ok">' + esc(T.criar) + '</button></p>';
      if (PERFIL !== 1) h += '<p class="sg-rep-t">' + esc(T.aqui.replace('{n}', PERF[PERFIL] || '')) + '</p><p><button type="button" class="sg-btn sg-perf-del' + (confPerf ? ' conf' : '') + '">' + esc(confPerf ? T.conf : T.apagar) + '</button></p>';
      perfSec.innerHTML = h;
      var i = perfSec.querySelector('.sg-perf-nome'); if (i) i.focus();
    }
    perfSec.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-p')) { var p = parseInt(b.getAttribute('data-p'), 10); if (p !== PERFIL) irPara(p); return; }
      if (b.classList.contains('sg-perf-novo')) { criando = true; desenharPerfis(); return; }
      if (b.classList.contains('sg-perf-ok')) {
        var nome = (perfSec.querySelector('.sg-perf-nome').value || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!nome) return;
        var slot = [2, 3, 4].filter(function (s) { return !PERF[s]; })[0]; if (!slot) return;
        var c = conta(); b.disabled = true;
        (c ? post('clube_perfil_criar', { sessao: c.s, slot: slot, nome: nome }) : Promise.resolve({ ok: true })).then(function (r) {
          if (!r.ok && r.erro !== 'existe') { b.disabled = false; aviso(TX.c_erro); return; }
          PERF[slot] = r.nome || nome; guardarPerfis(); irPara(slot);
        }).catch(function () { b.disabled = false; aviso(TX.c_erro); });
        return;
      }
      if (b.classList.contains('sg-perf-del')) {
        if (!confPerf) { confPerf = true; desenharPerfis(); setTimeout(function () { confPerf = false; desenharPerfis(); }, 4000); return; }
        var c2 = conta(), sl = PERFIL;
        function fim() { lsDel('bt_alb_v1_p' + sl); delete PERF[sl]; guardarPerfis(); lsSet('bt_alb_perfil', '1'); location.reload(); }
        if (c2) post('clube_perfil_apagar', { sessao: c2.s, slot: sl }).then(fim, fim); else fim();
      }
    });
    function jogApi(acao, d) { var c = conta(); if (!API || !c) return Promise.reject(0); var f = new URLSearchParams(); f.set('acao', acao); f.set('sessao', c.s); Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); }); return fetch(API.replace(/\/$/, '') + '/jogadores.php', { method: 'POST', body: f }).then(function (r) { return r.json(); }); }
    function apagarJog(s) { var f = new URLSearchParams(); f.set('acao', 'jog_apagar_tudo'); f.set('sessao', s); return fetch(API.replace(/\/$/, '') + '/jogadores.php', { method: 'POST', body: f }).catch(function () {}); }
    function recolherJog() { if (!window.BT_CLUBE || !API || !conta()) return; jogApi('jog_recolher', { slot: PERFIL }).then(function (r) { if (r && r.ok && r.n > 0) { S.wpk += r.n; salvar(); tudo(); aviso(TX.ganhou(r.n)); } }).catch(function () {}); }
    function iniciarPerfis() {
      var c = conta(); if (!window.BT_CLUBE || !API || !c) return;
      post('clube_perfis', { sessao: c.s }).then(function (r) {
        if (!r.ok) return;
        var novo = {}; (r.perfis || []).forEach(function (p) { novo[p.slot] = p.nome; });
        if (JSON.stringify(novo) !== JSON.stringify(PERF)) { PERF = novo; guardarPerfis(); }
        if (PERFIL !== 1 && !PERF[PERFIL]) { lsDel('bt_alb_v1_p' + PERFIL); lsSet('bt_alb_perfil', '1'); location.reload(); return; }
        desenharPerfis();
      }).catch(function () {});
      if (PERFIL === 1) return;
      aoSalvar = pushAgendar;
      post('clube_perfil_obter', { sessao: c.s, slot: PERFIL }).then(function (r) {
        if (!r.ok) return;
        if (r.dados) mesclar(r.dados);
        aoSalvar = null; salvar(); aoSalvar = pushAgendar; tudo(); pushPerfil();
      }).catch(function () {});
    }
    function desenharTopo() {
      var n = qtdColadas(), pct = TOTAL ? Math.round(n * 100 / TOTAL) : 0, pk = pacotes();
      var nota = S.dpk >= CAP_DIA ? TX.cheio : TX.volta;
      topo.innerHTML = '<div class="sg-prog"><div class="sg-prog-n"><b>' + n + '</b><span>/ ' + TOTAL + '</span></div><div class="sg-prog-l">' + esc(TX.figs) + ' · ' + pct + '%</div>' +
        '<div class="sg-barra" role="progressbar" aria-valuemin="0" aria-valuemax="' + TOTAL + '" aria-valuenow="' + n + '"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="sg-pacote"><button type="button" class="sg-abrir" ' + (pk ? '' : 'disabled') + '><span class="sg-pacote-ico" aria-hidden="true">᛭</span><span>' + esc(pk ? TX.abrir : TX.sem_pacote) + '</span><b>' + pk + '</b></button>' +
        '<p class="sg-pacote-n">' + esc(TX.pacotes) + ': ' + pk + ' · ' + esc(nota) + clubeNota() + '</p></div>' +
        '<details class="sg-como"><summary>' + esc(TX.como) + '</summary><ul><li>' + esc(TX.como1) + '</li><li>' + esc(TX.como2) + '</li><li>' + esc(TX.como3) + '</li></ul></details>';
      topo.querySelector('.sg-abrir').onclick = onAbrir;
    }
    function desenharBolsa() {
      var ids = Object.keys(S.bag).map(function (i) { return POR[i]; }).filter(Boolean).sort(function (a, b) { return a.n - b.n; });
      if (sel && !S.bag[sel]) sel = null;
      bolsaSec.innerHTML = '<div class="sg-bolsa-cab"><h2>' + esc(TX.bolsa) + ' <small>' + ids.length + '</small></h2>' +
        (ids.length ? '<button type="button" class="sg-btn sg-todas">' + esc(TX.colar_todas) + '</button>' : '') + '</div>' +
        (ids.length ? '<ul class="sg-bolsa">' + ids.map(function (x) {
          return '<li><button type="button" class="sg-fig-b q' + x.q + (sel === x.i ? ' sel' : '') + '" draggable="true" data-id="' + esc(x.i) + '" aria-pressed="' + (sel === x.i) + '" aria-label="' + esc(TX.num + ' ' + pad(x.n) + ' — ' + x.t + ', ' + TX.rar[x.q]) + '">' + img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span></button></li>';
        }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.bolsa_vazia) + '</p>');
      dica.textContent = sel ? TX.dica_sel(pad(POR[sel].n)) : (ids.length ? TX.dica_bolsa : '');
    }
    function desenharTabs() {
      tabs.innerHTML = TX.reinos.map(function (nome, v) {
        var tot = 0, got = 0; ITENS.forEach(function (x) { if (x.s === v) { tot++; if (S.stuck[x.i]) got++; } });
        return '<button type="button" class="c' + v + '" data-v="' + v + '" aria-pressed="' + (vol === v) + '"><span>' + esc(nome) + '</span><small>' + got + '/' + tot + (tot && got === tot ? ' ✦' : '') + '</small></button>';
      }).join('');
    }
    function desenharPagina() {
      fundo(vol);
      var lista = ITENS.filter(function (x) { return x.s === vol; });
      pagina.className = 'sg-slots c' + vol;
      pagina.innerHTML = lista.map(function (x) {
        var cola = !!S.stuck[x.i], alvo = sel === x.i;
        var rot = TX.espaco + ' ' + pad(x.n) + (cola ? ': ' + x.t + ', ' + TX.rar[x.q] : ', ' + TX.vazio);
        return '<li><button type="button" class="sg-slot q' + x.q + (cola ? ' colada' : '') + (alvo ? ' alvo' : '') + '" data-id="' + esc(x.i) + '" aria-label="' + esc(rot) + '">' +
          (cola ? img(x, 'sg-img') + '<span class="sg-slot-t">' + esc(x.t) + '</span>' : '<span class="sg-slot-vz" aria-hidden="true">' + pad(x.n) + '</span>') +
          (cola ? '<span class="sg-n">' + pad(x.n) + '</span>' : '') + '</button></li>';
      }).join('');
    }
    function desenharRodape() {
      var pronto = S.ember >= CUSTO_FOG;
      rodape.innerHTML = '<div class="sg-fog"><h2>🔥 ' + esc(TX.fogueira) + '</h2><p>' + esc(TX.fog_txt) + '</p>' +
        '<div class="sg-brasas" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(S.ember * 100 / CUSTO_FOG)) + '%"></i></div>' +
        '<p class="sg-brasas-n">' + esc(TX.brasas) + ': <b>' + S.ember + '</b></p>' +
        '<button type="button" class="sg-btn sg-btn-p sg-acender"' + (pronto ? '' : ' disabled') + '>' + esc(TX.forjar) + '</button></div>' +
        '<div class="sg-util"><p><a class="sg-btn" href="' + esc(TX.galeria) + '">' + esc(TX.ir_gal) + '</a> <a class="sg-btn" href="' + esc(TX.jogos) + '">🎮 ' + esc(TX.jg) + '</a></p>' +
        '<p><button type="button" class="sg-btn sg-exp">' + esc(TX.exportar) + '</button> <label class="sg-btn sg-imp">' + esc(TX.importar) + '<input type="file" accept="application/json,.json" hidden></label> ' +
        '<button type="button" class="sg-btn sg-apagar' + (confirmando ? ' conf' : '') + '">' + esc(confirmando ? TX.confirma : TX.apagar) + '</button></p>' +
        desenharConta() + '<p class="sg-priv">' + esc(TX.priv) + '</p>' + ((!ST_OK || SEM_SALVAR) ? '<p class="sg-priv sg-alerta">' + esc(TX.sem_storage) + '</p>' : '') + '</div>';
      rodape.querySelector('.sg-acender').onclick = function () { if (acenderFogueira()) { aviso(TX.forjou); tudo(); } };
      rodape.querySelector('.sg-exp').onclick = exportar;
      rodape.querySelector('.sg-imp input').onchange = importar;
      rodape.querySelector('.sg-apagar').onclick = apagar;
      ligarConta();
    }
    var API = CAT.api || '', SK = 'bt_alb_conta', tsync;
    function conta() { try { return JSON.parse(lsGet(SK) || 'null'); } catch (e) { return null; } }
    function post(acao, d) {
      var f = new URLSearchParams(); f.set('acao', acao); Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); });
      return fetch(API.replace(/\/$/, '') + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); });
    }
    var pSync = null;
    function sincronizar(msg) {
      var c = conta(); if (!c || PERFIL !== 1) return Promise.resolve(false);
      if (pSync) return pSync;
      var tent = 0;
      function guardar() { aoSalvar = null; salvar(); aoSalvar = agendar; }
      function enviar() {
        var env = JSON.parse(JSON.stringify(S.dd));
        return post('salvar', { sessao: c.s, dados: JSON.stringify(paraObj()), base_rev: S.rev }).then(function (r) {
          if (r.ok) { S.rev = r.rev; Object.keys(env).forEach(function (id) { ddMais(id, -env[id]); }); guardar(); return true; }
          if (r.erro === 'conflito' && tent++ < 2) { adotar(r.dados, r.rev); guardar(); return enviar(); }
          throw 0;
        });
      }
      pSync = post('obter', { sessao: c.s }).then(function (r) {
        if (!r.ok) { if (r.erro === 'sessao') lsDel(SK); throw 0; }
        adotar(r.dados, r.rev); guardar();
        return enviar();
      }).then(function () { pSync = null; if (msg) aviso(msg); tudo(); return true; })
        .catch(function () { pSync = null; if (msg) aviso(TX.c_erro); tudo(); return false; });
      return pSync;
    }
    function agendar() { if (!API || !conta()) return; clearTimeout(tsync); tsync = setTimeout(function () { sincronizar(); }, 2500); }
    if (API && PERFIL === 1) aoSalvar = agendar;
    function desenharConta() {
      if (!API) return '';
      var c = conta();
      if (c) return '<div class="sg-conta" id="conta"><h2>👤 ' + esc(TX.conta_t) + '</h2><p>' + esc(TX.c_con(c.email)) + '</p><p><button type="button" class="sg-btn sg-c-sync">' + esc(TX.c_sync) + '</button> <button type="button" class="sg-btn sg-c-sair">' + esc(TX.c_sair) + '</button> <button type="button" class="sg-btn sg-c-apagar">' + esc(TX.c_apagar) + '</button></p></div>';
      return '<form class="sg-conta" id="conta" novalidate><h2>👤 ' + esc(TX.conta_t) + '</h2><p>' + esc(TX.c_txt) + '</p><p><input type="email" class="sg-busca sg-c-email" autocomplete="email" placeholder="' + esc(TX.c_email) + '" aria-label="' + esc(TX.c_email) + '" maxlength="190"></p>' +
        '<p><label class="sg-aceite"><input type="checkbox" class="sg-c-aceite"> <span>' + esc(TX.c_aceite) + '</span></label></p><p><button type="submit" class="sg-btn sg-btn-p">' + esc(TX.c_enviar) + '</button></p></form>';
    }
    function ligarConta() {
      var f = rodape.querySelector('form.sg-conta');
      if (f) f.onsubmit = function (e) {
        e.preventDefault();
        var em = f.querySelector('.sg-c-email').value.trim(), ok = f.querySelector('.sg-c-aceite').checked;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || !ok) { aviso(TX.c_email_inv); return; }
        post('entrar', { email: em, idioma: L, consentimento: '1' }).then(function (r) { aviso(r.ok ? TX.c_enviado : TX.c_erro); }).catch(function () { aviso(TX.c_erro); });
      };
      var q = function (s) { return rodape.querySelector(s); };
      if (q('.sg-c-sync')) q('.sg-c-sync').onclick = function () { sincronizar(TX.c_sync_ok); };
      if (q('.sg-c-sair')) q('.sg-c-sair').onclick = function () { var c = conta(); lsDel(SK); S.rev = 0; S.dd = {}; salvar(); if (c) post('sair', { sessao: c.s }).catch(function () {}); tudo(); };
      if (q('.sg-c-apagar')) q('.sg-c-apagar').onclick = function () {
        var b = q('.sg-c-apagar');
        if (!b.classList.contains('conf')) { b.classList.add('conf'); b.textContent = TX.confirma; return; }
        var c = conta(); lsDel(SK); S.rev = 0; S.dd = {}; salvar();
        apagarJog(c.s).then(function () { return post('apagar', { sessao: c.s }); }).then(function () { aviso(TX.c_apagou); }).catch(function () { aviso(TX.c_erro); }); tudo();
      };
    }
    function entrarPorLink() {
      var m = /#entrar=([a-f0-9]{64})/.exec(location.hash); if (!m || !API) return;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      post('trocar', { token: m[1] }).then(function (r) {
        if (!r.ok) { aviso(TX.c_link_inv); return; }
        lsSet(SK, JSON.stringify({ s: r.sessao, email: r.email }));
        sincronizar(TX.c_ent).then(function () { location.href = TX.minha; });
      }).catch(function () { aviso(TX.c_erro); });
    }
    var confQ = false, tQ;
    function desenharRep() {
      var lst = Object.keys(S.dup).map(function (i) { return POR[i]; }).filter(Boolean).sort(function (a, b) { return a.n - b.n; });
      var tot = 0, g = 0; lst.forEach(function (x) { tot += S.dup[x.i]; g += S.dup[x.i] * BRASA[x.q]; });
      repSec.innerHTML = '<div class="sg-bolsa-cab"><h2>♻ ' + esc(TX.rep_t) + ' <small>' + tot + '</small></h2>' +
        (lst.length ? '<button type="button" class="sg-btn sg-q-todas' + (confQ ? ' conf' : '') + '">' + esc(confQ ? TX.confirma : TX.queimar_t(g)) + '</button>' : '') + '</div>' +
        '<p class="sg-rep-t">' + esc(TX.rep_txt) + '</p>' +
        (lst.length ? '<ul class="sg-rep-l">' + lst.map(function (x) {
          return '<li><span class="sg-rep-i q' + x.q + '">' + img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span><b class="sg-rep-c">×' + S.dup[x.i] + '</b></span>' +
            '<span class="sg-rep-nm">' + esc(x.t) + '</span><button type="button" class="sg-btn sg-q1" data-id="' + esc(x.i) + '">' + esc(TX.queimar1) + ' (+' + BRASA[x.q] + ')</button></li>';
        }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.rep_vazio) + '</p>') +
        '<p class="sg-rep-m"><button type="button" class="sg-btn sg-btn-p sg-merc-b">' + esc(TX.merc_btn) + '</button></p>';
    }
    repSec.addEventListener('click', function (e) {
      var q1 = e.target.closest('.sg-q1');
      if (q1) { var g = queimar(q1.getAttribute('data-id'), 1); if (g) { aviso(TX.queimou(g)); tudo(); } return; }
      if (e.target.closest('.sg-q-todas')) {
        if (!confQ) { confQ = true; desenharRep(); clearTimeout(tQ); tQ = setTimeout(function () { confQ = false; desenharRep(); }, 4000); return; }
        clearTimeout(tQ); confQ = false; var t = queimarTodas(); if (t) aviso(TX.queimou(t)); tudo(); return;
      }
      if (e.target.closest('.sg-merc-b')) mercador();
    });
    /* --- Mercador: brasas por uma figurinha que falta --- */
    function mercador() {
      var q = 0, mostrar = 24, pick = null;
      var dlg = el('div', 'sg-dlg sg-merc'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', TX.merc);
      var inner = el('div', 'sg-merc-in'); dlg.appendChild(inner);
      function falta(qq) { return ITENS.filter(function (x) { return x.q === qq && !possui(x.i); }).sort(function (a, b) { return a.n - b.n; }); }
      function desenhar() {
        var lst = falta(q), parte = lst.slice(0, mostrar);
        inner.innerHTML = '<button type="button" class="sg-x" aria-label="' + esc(TX.fechar) + '">×</button><h2>🧙 ' + esc(TX.merc) + '</h2><p class="sg-merc-t">' + esc(TX.merc_txt(PRECO)) + '</p>' +
          '<p class="sg-merc-n"><b>' + esc(TX.merc_tem(S.ember)) + '</b></p>' +
          '<div class="sg-chips sg-merc-q" role="group" aria-label="' + esc(TX.raridade) + '">' + TX.rar.map(function (n, i) { return '<button type="button" data-q="' + i + '" aria-pressed="' + (q === i) + '">' + esc(n) + ' · ' + PRECO[i] + ' <small>' + falta(i).length + '</small></button>'; }).join('') + '</div>' +
          (lst.length ? '<ul class="sg-merc-l">' + parte.map(function (x) {
            return '<li><button type="button" class="sg-merc-it q' + x.q + (pick === x.i ? ' sel' : '') + '" data-id="' + esc(x.i) + '" aria-pressed="' + (pick === x.i) + '"><span class="sg-card-img">' + img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span></span><span class="sg-card-t">' + esc(x.t) + '</span></button></li>';
          }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.merc_nada) + '</p>') +
          (lst.length > mostrar ? '<p><button type="button" class="sg-btn sg-merc-mais">' + esc(TX.merc_mais) + '</button></p>' : '') +
          '<p class="sg-merc-acao">' + (pick ? '<button type="button" class="sg-btn sg-btn-p sg-merc-ok">' + esc(TX.merc_comprar(pad(POR[pick].n), PRECO[POR[pick].q])) + '</button>' : '<span>' + esc(TX.merc_escolha) + '</span>') + '</p>';
      }
      inner.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.classList.contains('sg-x')) { fecharDialogo(); return; }
        if (b.hasAttribute('data-q')) { q = +b.getAttribute('data-q'); mostrar = 24; pick = null; desenhar(); var c = inner.querySelector('[data-q="' + q + '"]'); if (c) c.focus(); return; }
        if (b.classList.contains('sg-merc-it')) { pick = b.getAttribute('data-id'); desenhar(); var s = inner.querySelector('.sg-merc-it.sel'); if (s) s.focus(); return; }
        if (b.classList.contains('sg-merc-mais')) { mostrar += 24; desenhar(); return; }
        if (b.classList.contains('sg-merc-ok')) {
          var r = comprar(pick);
          if (r === true) { aviso(TX.merc_ok(pad(POR[pick].n))); pick = null; } else aviso(r === 'lend' ? TX.merc_lend : r === 'brasas' ? TX.merc_sem : TX.merc_nada);
          desenhar(); var x2 = inner.querySelector('.sg-merc-it'); if (x2) x2.focus();
        }
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) fecharDialogo(); });
      desenhar();
      abrirDialogo(dlg, function () { tudo(); }, inner.querySelector('.sg-x'));
    }
    /* --- Trocas entre jogadores (mural de ofertas; o servidor confere e entrega) --- */
    var trSec = el('section', 'sg-tr'); trSec.id = 'trocas'; root.insertBefore(trSec, rodape);
    var TR = { e: null };
    function trErro(r) { return (r && r.erro && TX.tr_e[r.erro]) || TX.c_erro; }
    function trPost(acao, d) {
      var c = conta(); if (!c) return Promise.reject(new Error('sessao'));
      return sincronizar().then(function () { d = d || {}; d.sessao = c.s; return post(acao, d); });
    }
    function trAdotar(r) { if (r && r.ok && r.dados) { adotar(r.dados, r.rev); aoSalvar = null; salvar(); aoSalvar = agendar; tudo(); } }
    function figChip(id, q) {
      var x = POR[id]; q = x ? x.q : (q || 0);
      return '<span class="sg-tr-f q' + q + '"' + (x ? ' title="' + esc(x.t) + '"' : '') + '>' + (x ? img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span>' : '<span class="sg-semimg" aria-hidden="true">ᚠ</span>') + '</span>';
    }
    function queroChip(t) {
      return t.i ? figChip(t.i, t.q) : '<span class="sg-tr-f sg-tr-any q' + t.q + '"><b>' + esc(TX.rar[t.q]) + '</b><small>' + esc(TX.tr_qualquer) + '</small></span>';
    }
    function valorLista(arr) { var v = 0; arr.forEach(function (q) { v += BRASA[q] || 0; }); return v; }
    /* Quais das minhas repetidas cobrem o que a oferta pede? (null se não dá) */
    function minhasParaOferta(o) {
      var uso = {}, dou = [];
      function livre(id) { return (S.dup[id] || 0) - (uso[id] || 0); }
      for (var k = 0; k < o.quer.length; k++) {
        var t = o.quer[k], id = null;
        if (t.i) { if (livre(t.i) > 0) id = t.i; }
        else {
          var melhor = null;
          Object.keys(S.dup).forEach(function (i) {
            var x = POR[i]; if (!x || x.q !== t.q || livre(i) < 1) return;
            if (!melhor || livre(i) > livre(melhor) || (livre(i) === livre(melhor) && x.n < POR[melhor].n)) melhor = i;
          });
          id = melhor;
        }
        if (!id) return null;
        uso[id] = (uso[id] || 0) + 1; dou.push(id);
      }
      return dou;
    }
    function desenharTr() {
      if (!API || PERFIL !== 1) { trSec.hidden = true; return; }
      trSec.hidden = false;
      trSec.innerHTML = '<h2>🤝 ' + esc(TX.tr_t) + '</h2><p class="sg-rep-t">' + esc(TX.tr_txt) + '</p>' +
        (conta() ? '<p class="sg-rep-m"><button type="button" class="sg-btn sg-btn-p sg-tr-b">' + esc(TX.tr_btn) + '</button></p>' : '<p class="sg-rep-t"><a href="#conta" class="sg-tr-l">' + esc(TX.tr_login) + '</a></p>');
      var b = trSec.querySelector('.sg-tr-b'); if (b) b.onclick = trocas;
      var l = trSec.querySelector('.sg-tr-l'); if (l) l.onclick = function (e) { e.preventDefault(); var c = document.getElementById('conta'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    }
    function trocas() {
      var aba = 'mural', soPosso = false, ops = null, carreg = true, conf = null;
      var cr = { da: [], quer: [], msg: 0, esp: false, eq: 0, mostrar: 24 };
      var dlg = el('div', 'sg-dlg sg-tr-d');  dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', TX.tr_t);
      var inner = el('div', 'sg-merc-in sg-tr-in'); inner.setAttribute('tabindex', '-1'); dlg.appendChild(inner);
      function carregar() {
        carreg = true; desenhar();
        trPost('troca_estado').then(function (r) {
          carreg = false;
          if (!r.ok) { aviso(trErro(r)); fecharDialogo(); return; }
          TR.e = r; adotar(r.dados, r.rev); aoSalvar = null; salvar(); aoSalvar = agendar; tudo();
          if (!r.apelido && !ops) return trPost('troca_apelido_opcoes').then(function (o) { ops = o.ok ? o.opcoes : []; desenhar(); });
          desenhar();
        }).catch(function () { aviso(TX.c_erro); fecharDialogo(); });
      }
      function cabeca() {
        return '<button type="button" class="sg-x" data-f="x" aria-label="' + esc(TX.tr_fechar) + '">×</button><h2>🤝 ' + esc(TX.tr_t) + '</h2>';
      }
      function vApelido() {
        return '<h3>' + esc(TX.tr_ap_t) + '</h3><p class="sg-merc-t">' + esc(TX.tr_ap_txt) + '</p><div class="sg-chips">' +
          (ops || []).map(function (a, i) { return '<button type="button" data-f="ap' + i + '" data-ap="' + esc(a) + '">' + esc(a.replace(/-/g, ' ')) + '</button>'; }).join('') +
          '</div><p><button type="button" class="sg-btn" data-f="novas" data-acao="novas">' + esc(TX.tr_ap_novas) + '</button></p>';
      }
      function vReq(e) {
        var f = e.elegivel.falta, li = [];
        if (f.indexOf('apelido') >= 0) li.push(TX.tr_req_ap);
        if (f.indexOf('dias') >= 0) li.push(TX.tr_req_dias(e.elegivel.dias));
        if (f.indexOf('figs') >= 0) li.push(TX.tr_req_figs(e.elegivel.figs));
        return '<p class="sg-merc-t"><b>' + esc(TX.tr_req_t) + '</b></p><ul class="sg-tr-req">' + li.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="sg-merc-t">' + esc(TX.tr_regras) + '</p>';
      }
      function cartaoOferta(o, mina) {
        var dv = valorLista(o.dq), qv = valorLista(o.quer.map(function (t) { return t.q; }));
        return '<li class="sg-tr-o"><p class="sg-tr-ap">' + (mina ? (o.status === 'aceita' ? '✔ ' + esc(TX.tr_aceita_por(o.por || '?')) : esc(TX.tr_aberta)) : '<b>' + esc(o.ap.replace(/-/g, ' ')) + '</b>') + (o.msg >= 0 && TX.tr_msgs[o.msg] ? ' · <i>“' + esc(TX.tr_msgs[o.msg]) + '”</i>' : '') + '</p>' +
          '<div class="sg-tr-lado"><span class="sg-tr-rot">' + esc(TX.tr_da) + ' <small>' + esc(TX.tr_valor(dv)) + '</small></span><span class="sg-tr-fs">' + o.da.map(function (id, i) { return figChip(id, o.dq[i]); }).join('') + '</span></div>' +
          '<div class="sg-tr-lado"><span class="sg-tr-rot">' + esc(TX.tr_quer) + ' <small>' + esc(TX.tr_valor(qv)) + '</small></span><span class="sg-tr-fs">' + o.quer.map(queroChip).join('') + '</span></div>' +
          (o.status === 'aceita' && o.entregue ? '<div class="sg-tr-lado"><span class="sg-tr-rot">' + esc(TX.tr_voce_recebe) + '</span><span class="sg-tr-fs">' + o.entregue.map(function (id, i) { return figChip(id, (o.eq || [])[i]); }).join('') + '</span></div>' : '') +
          (mina ? (o.status === 'aberta' ? '<button type="button" class="sg-btn" data-f="c' + o.id + '" data-cancelar="' + o.id + '">' + esc(TX.tr_cancelar) + '</button>' : '') :
            (minhasParaOferta(o) ? '<button type="button" class="sg-btn sg-btn-p" data-f="a' + o.id + '" data-aceitar="' + o.id + '">' + esc(TX.tr_aceitar) + '</button>' : '<span class="sg-tr-nao">' + esc(TX.tr_nao_posso) + '</span>')) + '</li>';
      }
      function vMural() {
        var l = TR.e.mural.filter(function (o) { return !soPosso || minhasParaOferta(o); });
        return '<div class="sg-chips"><button type="button" data-f="sp" data-acao="sp" aria-pressed="' + soPosso + '">' + esc(TX.tr_so_posso) + '</button></div>' +
          (l.length ? '<ul class="sg-tr-l2">' + l.map(function (o) { return cartaoOferta(o, false); }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.tr_vazio_mural) + '</p>');
      }
      function vMinhas() {
        var l = TR.e.minhas;
        return l.length ? '<ul class="sg-tr-l2">' + l.map(function (o) { return cartaoOferta(o, true); }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.tr_vazio_minhas) + '</p>';
      }
      function repLivres() {
        var uso = {}; cr.da.forEach(function (i) { uso[i] = (uso[i] || 0) + 1; });
        return Object.keys(S.dup).filter(function (i) { return POR[i]; }).sort(function (a, b) { return POR[a].n - POR[b].n; }).map(function (i) { return { i: i, livre: S.dup[i] - (uso[i] || 0) }; });
      }
      function vCriar() {
        var rep = repLivres(), dv = valorLista(cr.da.map(function (i) { return POR[i].q; })), qv = valorLista(cr.quer.map(function (t) { return t.i ? POR[t.i].q : t.q; }));
        var h = '<p class="sg-merc-t">' + esc(TX.tr_regras) + '</p><h3>' + esc(TX.tr_esc_da) + '</h3>';
        h += rep.length ? '<ul class="sg-tr-pick">' + rep.map(function (r) {
          return '<li><button type="button" class="sg-tr-pk q' + POR[r.i].q + '" data-f="d' + esc(r.i) + '" data-da="' + esc(r.i) + '"' + (r.livre < 1 || cr.da.length >= 4 ? ' disabled' : '') + ' aria-label="' + esc(POR[r.i].t) + '">' + img(POR[r.i], 'sg-img') + '<span class="sg-n">' + pad(POR[r.i].n) + '</span><b class="sg-rep-c">×' + r.livre + '</b></button></li>';
        }).join('') + '</ul>' : '<p class="sg-vazia-b">' + esc(TX.tr_sem_rep) + '</p>';
        h += '<p class="sg-tr-sel">' + cr.da.map(function (id, k) { return '<button type="button" class="sg-tr-x" data-f="rd' + k + '" data-rd="' + k + '" aria-label="' + esc(TX.tr_tira) + '">' + figChip(id) + '<i>×</i></button>'; }).join('') + '</p>';
        h += '<h3>' + esc(TX.tr_esc_quer) + '</h3><div class="sg-chips">' + TX.rar.map(function (n, q) { return '<button type="button" data-f="q' + q + '" data-qq="' + q + '"' + (cr.quer.length >= 4 ? ' disabled' : '') + '>' + esc(TX.tr_qualquer_q(n)) + ' · ' + BRASA[q] + '</button>'; }).join('') +
          '<button type="button" data-f="esp" data-acao="esp" aria-pressed="' + cr.esp + '">' + esc(TX.tr_esp) + '</button></div>';
        if (cr.esp) {
          var lst = ITENS.filter(function (x) { return x.q === cr.eq && !possui(x.i); }).sort(function (a, b) { return a.n - b.n; });
          h += '<p class="sg-merc-t">' + esc(TX.tr_esp_t) + '</p><div class="sg-chips">' + TX.rar.map(function (n, q) { return '<button type="button" data-f="eq' + q + '" data-eq="' + q + '" aria-pressed="' + (cr.eq === q) + '">' + esc(n) + '</button>'; }).join('') + '</div>' +
            '<ul class="sg-tr-pick">' + lst.slice(0, cr.mostrar).map(function (x) { return '<li><button type="button" class="sg-tr-pk q' + x.q + '" data-f="e' + esc(x.i) + '" data-esp="' + esc(x.i) + '"' + (cr.quer.length >= 4 ? ' disabled' : '') + ' aria-label="' + esc(x.t) + '">' + img(x, 'sg-img') + '<span class="sg-n">' + pad(x.n) + '</span></button></li>'; }).join('') + '</ul>' +
            (lst.length > cr.mostrar ? '<p><button type="button" class="sg-btn" data-f="mais" data-acao="mais">' + esc(TX.merc_mais) + '</button></p>' : '');
        }
        h += '<p class="sg-tr-sel">' + cr.quer.map(function (t, k) { return '<button type="button" class="sg-tr-x" data-f="rq' + k + '" data-rq="' + k + '" aria-label="' + esc(TX.tr_tira) + '">' + queroChip(t.i ? { i: t.i, q: POR[t.i].q } : t) + '<i>×</i></button>'; }).join('') + '</p>';
        h += '<p><label>' + esc(TX.tr_msg) + ' <select class="sg-busca" data-f="msg" data-msg>' + TX.tr_msgs.map(function (m, i) { return '<option value="' + i + '"' + (cr.msg === i ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></label></p>';
        h += '<p class="sg-merc-acao">' + (cr.da.length && cr.quer.length ? '<span>' + esc(TX.tr_resumo(dv, qv)) + '</span><br><button type="button" class="sg-btn sg-btn-p" data-f="pub" data-acao="pub">' + esc(TX.tr_publicar) + '</button>' : '') + '</p>';
        return h;
      }
      function vConfirma() {
        var o = conf.o;
        return '<h3>' + esc(TX.tr_confirma_t) + ' ' + esc(o.ap.replace(/-/g, ' ')) + '</h3>' +
          '<div class="sg-tr-lado"><span class="sg-tr-rot">' + esc(TX.tr_voce_da) + '</span><span class="sg-tr-fs">' + conf.dou.map(function (id) { return figChip(id); }).join('') + '</span></div>' +
          '<div class="sg-tr-lado"><span class="sg-tr-rot">' + esc(TX.tr_voce_recebe) + '</span><span class="sg-tr-fs">' + o.da.map(function (id, i) { return figChip(id, o.dq[i]); }).join('') + '</span></div>' +
          '<p class="sg-merc-acao"><button type="button" class="sg-btn" data-f="vl" data-acao="vl">' + esc(TX.tr_voltar) + '</button> <button type="button" class="sg-btn sg-btn-p" data-f="cf" data-acao="cf">' + esc(TX.tr_confirmar) + '</button></p>';
      }
      function desenhar() {
        var foco0 = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-f') : null, st = inner.scrollTop;
        var h = cabeca(), e = TR.e;
        if (carreg || !e) h += '<p class="sg-merc-t">' + esc(TX.tr_carregando) + '</p>';
        else if (!e.apelido) h += vApelido();
        else if (!e.elegivel.ok) h += vReq(e);
        else if (conf) h += vConfirma();
        else {
          h += '<div class="sg-chips sg-tr-abas" role="group">' + [['mural', TX.tr_mural], ['minhas', TX.tr_minhas], ['criar', TX.tr_criar]].map(function (a) { return '<button type="button" data-f="t' + a[0] + '" data-aba="' + a[0] + '" aria-pressed="' + (aba === a[0]) + '">' + esc(a[1]) + '</button>'; }).join('') + '</div>' +
            (aba === 'mural' ? vMural() : aba === 'minhas' ? vMinhas() : vCriar());
        }
        inner.innerHTML = h; inner.scrollTop = st;
        if (foco0) { var f = inner.querySelector('[data-f="' + foco0.replace(/"/g, '') + '"]'); if (f && !f.disabled) f.focus(); }
      }
      function aposAcao(r, ok) {
        if (r.ok) { trAdotar(r); if (ok) aviso(ok); return true; }
        aviso(trErro(r)); return false;
      }
      inner.addEventListener('change', function (e) { if (e.target.hasAttribute('data-msg')) cr.msg = +e.target.value; });
      inner.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.classList.contains('sg-x')) { fecharDialogo(); return; }
        if (b.hasAttribute('data-ap')) {
          trPost('troca_apelido', { apelido: b.getAttribute('data-ap') }).then(function (r) { if (r.ok) { aviso(TX.tr_ap_ok(r.apelido.replace(/-/g, ' '))); ops = null; carregar(); } else { aviso(trErro(r)); if (r.erro === 'apelido_uso') { ops = null; carregar(); } } }).catch(function () { aviso(TX.c_erro); }); return;
        }
        var ac = b.getAttribute('data-acao');
        if (ac === 'novas') { ops = null; carreg = true; desenhar(); trPost('troca_apelido_opcoes').then(function (o) { carreg = false; ops = o.ok ? o.opcoes : []; desenhar(); }).catch(function () { aviso(TX.c_erro); }); return; }
        if (b.hasAttribute('data-aba')) { aba = b.getAttribute('data-aba'); desenhar(); return; }
        if (ac === 'sp') { soPosso = !soPosso; desenhar(); return; }
        if (b.hasAttribute('data-da')) { var id = b.getAttribute('data-da'); if (cr.da.length < 4) cr.da.push(id); desenhar(); return; }
        if (b.hasAttribute('data-rd')) { cr.da.splice(+b.getAttribute('data-rd'), 1); desenhar(); return; }
        if (b.hasAttribute('data-qq')) { if (cr.quer.length < 4) cr.quer.push({ q: +b.getAttribute('data-qq') }); desenhar(); return; }
        if (ac === 'esp') { cr.esp = !cr.esp; desenhar(); return; }
        if (b.hasAttribute('data-eq')) { cr.eq = +b.getAttribute('data-eq'); cr.mostrar = 24; desenhar(); return; }
        if (ac === 'mais') { cr.mostrar += 24; desenhar(); return; }
        if (b.hasAttribute('data-esp')) { var ie = b.getAttribute('data-esp'); if (cr.quer.length < 4) cr.quer.push({ i: ie }); desenhar(); return; }
        if (b.hasAttribute('data-rq')) { cr.quer.splice(+b.getAttribute('data-rq'), 1); desenhar(); return; }
        if (ac === 'pub') {
          trPost('troca_ofertar', { da: JSON.stringify(cr.da), quer: JSON.stringify(cr.quer.map(function (t) { return t.i ? { i: t.i } : { q: t.q }; })), msg: cr.msg }).then(function (r) {
            if (aposAcao(r, TX.tr_ofer_ok)) { cr.da = []; cr.quer = []; cr.esp = false; aba = 'minhas'; carregar(); } else carregar();
          }).catch(function () { aviso(TX.c_erro); }); return;
        }
        if (b.hasAttribute('data-cancelar')) {
          trPost('troca_cancelar', { id: b.getAttribute('data-cancelar') }).then(function (r) { aposAcao(r, TX.tr_cancel_ok); carregar(); }).catch(function () { aviso(TX.c_erro); }); return;
        }
        if (b.hasAttribute('data-aceitar')) {
          var oid = +b.getAttribute('data-aceitar'), o = TR.e.mural.filter(function (x) { return x.id === oid; })[0], dou = o && minhasParaOferta(o);
          if (!dou) { aviso(TX.tr_nao_posso); return; }
          conf = { o: o, dou: dou }; desenhar(); return;
        }
        if (ac === 'vl') { conf = null; desenhar(); return; }
        if (ac === 'cf') {
          var c0 = conf; b.disabled = true;
          trPost('troca_aceitar', { id: c0.o.id, da: JSON.stringify(c0.dou) }).then(function (r) { conf = null; aposAcao(r, TX.tr_aceit_ok); carregar(); }).catch(function () { conf = null; aviso(TX.c_erro); carregar(); }); return;
        }
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) fecharDialogo(); });
      abrirDialogo(dlg, null, inner);
      carregar();
    }
    function tudo() { desenharPerfis(); desenharTopo(); desenharBolsa(); desenharTabs(); desenharPagina(); desenharRep(); desenharTr(); desenharRodape(); }

    /* Figurinha rara ou melhor: raios, fagulhas, som e vibração (nada disso com movimento reduzido). */
    var ACX = null;
    function somRaro(q) {
      if (lsGet('bt_mudo') === '1') return;
      try {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ACX = ACX || new C(); if (ACX.state === 'suspended') ACX.resume();
        var notas = q === 3 ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
        notas.forEach(function (f, i) {
          var o = ACX.createOscillator(), g = ACX.createGain(), t0 = ACX.currentTime + i * 0.09;
          o.type = q === 3 ? 'triangle' : 'sine'; o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (q === 3 ? 0.9 : 0.5));
          o.connect(g); g.connect(ACX.destination); o.start(t0); o.stop(t0 + 1);
        });
      } catch (e) {}
    }
    function efeitoRaro(b, q) {
      somRaro(q);
      if (q === 3 && navigator.vibrate) { try { navigator.vibrate([40, 40, 90]); } catch (e) {} }
      if (RM) return;
      b.classList.add('raro-fx');
      var cores = q === 3 ? ['#f0c15a', '#fff2b8', '#ffd84a'] : ['#c27cff', '#e6c8ff', '#ffffff'];
      for (var i = 0; i < (q === 3 ? 18 : 10); i++) {
        var s = document.createElement('i'); s.className = 'sg-fagulha';
        var ang = Math.random() * 6.283, d = 60 + Math.random() * 90;
        s.style.cssText = '--dx:' + Math.round(Math.cos(ang) * d) + 'px;--dy:' + Math.round(Math.sin(ang) * d) + 'px;background:' + cores[i % cores.length] + ';animation-delay:' + Math.round(Math.random() * 180) + 'ms';
        b.appendChild(s); setTimeout((function (n) { return function () { n.remove(); }; })(s), 1500);
      }
    }
    /* --- pacote --- */
    function onAbrir() {
      var cartas = abrirPacote(); if (!cartas) return;
      desenharTopo(); desenharBolsa();
      var dlg = el('div', 'sg-dlg sg-pk'); dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', TX.pacote_t);
      var vistas = 0;
      dlg.innerHTML = '<div class="sg-pk-in"><h2>' + esc(TX.pacote_t) + '</h2><p class="sg-pk-d">' + esc(TX.toque_virar) + '</p><div class="sg-pk-cartas">' + cartas.map(function (c, i) {
        var x = c.x;
        return '<button type="button" class="sg-pc q' + x.q + '" data-i="' + i + '" aria-label="' + esc(TX.toque_virar + ' ' + (i + 1)) + '"><span class="sg-pc-in">' +
          '<span class="sg-pc-costa" aria-hidden="true">᛭</span>' +
          '<span class="sg-pc-frente">' + img(x, 'sg-img', false) + '<span class="sg-n">' + pad(x.n) + '</span><b class="sg-pc-t">' + esc(x.t) + '</b>' +
          '<span class="sg-q q' + x.q + '">' + esc(TX.rar[x.q]) + '</span><span class="sg-pc-s ' + (c.nova ? 'nova' : 'rep') + '">' + esc(c.nova ? TX.nova : TX.repetida + ' · ' + TX.rep_vai) + '</span></span></span></button>';
      }).join('') + '</div><p class="sg-pk-btns"><button type="button" class="sg-btn sg-rev">' + esc(TX.revelar) + '</button><button type="button" class="sg-btn sg-btn-p sg-ok" hidden>' + esc(TX.continuar) + '</button></p></div>';
      var rev = dlg.querySelector('.sg-rev'), ok = dlg.querySelector('.sg-ok');
      function virar(b) {
        if (b.classList.contains('virada')) return;
        b.classList.add('virada'); vistas++;
        var c = cartas[+b.getAttribute('data-i')], x = c.x;
        b.setAttribute('aria-label', TX.num + ' ' + pad(x.n) + ' — ' + x.t + ', ' + TX.rar[x.q] + ', ' + (c.nova ? TX.nova : TX.repetida));
        if (x.q >= 2) efeitoRaro(b, x.q);
        if (vistas === 3) { rev.hidden = true; ok.hidden = false; ok.focus(); }
      }
      dlg.querySelectorAll('.sg-pc').forEach(function (b) { b.onclick = function () { virar(b); }; });
      rev.onclick = function () { dlg.querySelectorAll('.sg-pc').forEach(virar); };
      ok.onclick = fecharDialogo;
      abrirDialogo(dlg, function () { tudo(); }, dlg.querySelector('.sg-pc'));
    }

    /* --- colar --- */
    function tentarColar(id, slotEl) {
      var r = colar(id);
      if (r) {
        if (typeof r === 'string') aviso(r);
        sel = null; vol = POR[id].s; tudo();
        var nv = pagina.querySelector('[data-id="' + id + '"]'); if (nv && !RM) { nv.classList.add('pop'); }
        return true;
      }
      return false;
    }
    bolsaSec.addEventListener('click', function (e) {
      var t = e.target.closest('.sg-todas');
      if (t) {
        var ids = Object.keys(S.bag), msgs = [];
        ids.forEach(function (id) { var r = colar(id); if (typeof r === 'string') msgs.push(r); });
        sel = null; tudo(); if (msgs.length) aviso(msgs[msgs.length - 1]); return;
      }
      var b = e.target.closest('.sg-fig-b'); if (!b) return;
      var id = b.getAttribute('data-id'); sel = sel === id ? null : id;
      if (sel) vol = POR[sel].s;
      tudo();
      if (sel) { var alvo = pagina.querySelector('.alvo'); if (alvo && alvo.scrollIntoView) alvo.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); }
      var nb = bolsaSec.querySelector('.sg-fig-b[data-id="' + id + '"]'); if (nb) nb.focus();
    });
    var arrastando = null;
    bolsaSec.addEventListener('dragstart', function (e) {
      var b = e.target.closest('.sg-fig-b'); if (!b) return;
      arrastando = b.getAttribute('data-id'); sel = arrastando; vol = POR[sel].s;
      try { e.dataTransfer.setData('text/plain', arrastando); e.dataTransfer.effectAllowed = 'move'; } catch (er) {}
      desenharTabs(); desenharPagina();
    });
    bolsaSec.addEventListener('dragend', function () { arrastando = null; });
    pagina.addEventListener('dragover', function (e) { if (arrastando && e.target.closest('.sg-slot')) { e.preventDefault(); } });
    pagina.addEventListener('drop', function (e) {
      var s = e.target.closest('.sg-slot'); if (!s || !arrastando) return; e.preventDefault();
      var id = arrastando; arrastando = null;
      if (s.getAttribute('data-id') === id) tentarColar(id); else erro(s);
    });
    function erro(s) { aviso(TX.errado); if (!RM) { s.classList.add('treme'); setTimeout(function () { s.classList.remove('treme'); }, 500); } }
    pagina.addEventListener('click', function (e) {
      var s = e.target.closest('.sg-slot'); if (!s) return;
      var id = s.getAttribute('data-id');
      if (S.stuck[id]) {
        var lista = ITENS.filter(function (x) { return S.stuck[x.i]; });
        visor(lista, lista.indexOf(POR[id])); return;
      }
      if (sel) { if (sel === id) tentarColar(id); else erro(s); }
    });
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; vol = +b.getAttribute('data-v'); desenharTabs(); desenharPagina(); });

    /* --- exportar / importar / apagar --- */
    function exportar() {
      var o = paraObj();
      var blob = new Blob([JSON.stringify(o)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'boreal-album.json'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    function importar(e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var o = JSON.parse(r.result); if (!o || o.app !== 'boreal-album') throw 0;
          mesclar(o);
          salvar(); aviso(TX.importou); tudo();
        } catch (er) { aviso(TX.imp_erro); }
      };
      r.readAsText(f); e.target.value = '';
    }
    function apagar() {
      if (!confirmando) { confirmando = true; desenharRodape(); nlimpar = setTimeout(function () { confirmando = false; desenharRodape(); }, 4000); return; }
      clearTimeout(nlimpar); confirmando = false; lsDel(KEY); S = vazio(); S.day = hoje(); S.dpk = 1; salvar(); sel = null; aviso(TX.apagou); tudo();
    }

    tudo();
    if (ganhos) aviso(TX.ganhou(ganhos));
    entrarPorLink(); if (API && conta()) sincronizar();
    recolherJog();
    iniciarPerfis();
    if (location.hash === '#conta') setTimeout(function () { var c = document.getElementById('conta'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 500);
  }

  /* ---------- partida ---------- */
  if (MODO === 'album') album(creditar()); else galeria();
})();
