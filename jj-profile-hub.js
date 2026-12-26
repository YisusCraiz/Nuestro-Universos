'use strict';
(() => {
  const frames = [
    ['classic', 'Clásico', 'Classic'],
    ['navy', 'Azul medianoche', 'Midnight blue'],
    ['gold', 'Órbita dorada', 'Golden orbit'],
    ['aurora', 'Aurora', 'Aurora']
  ];
  const taskCopy = {
    letter: ['Cartitas', 'Letters', 'Deja una carta en el buzón.', 'Leave a letter in the mailbox.'],
    letters3: ['Cartitas', 'Letters', 'Escribe tres cartitas nuevas.', 'Write three new letters.'],
    song: ['Música', 'Music', 'Comparte una canción nueva.', 'Share a new song.'],
    playlist: ['Playlists', 'Playlists', 'Crea una playlist nueva.', 'Create a new playlist.'],
    photo: ['Recuerdos', 'Memories', 'Guarda un recuerdo nuevo.', 'Save a new memory.'],
    memories3: ['Recuerdos', 'Memories', 'Guarda tres recuerdos nuevos.', 'Save three new memories.'],
    games3: ['Minijuegos', 'Minigames', 'Termina tres partidas registradas.', 'Finish three tracked rounds.'],
    variety: ['Minijuegos', 'Minigames', 'Completa partidas en tres juegos diferentes.', 'Finish rounds in three different games.'],
    puzzle: ['Rompecabezas', 'Puzzles', 'Resuelve una sopa de letras o un laberinto.', 'Solve a word search or maze.'],
    together: ['Verdad o reto', 'Truth or dare', 'Completen una tarjeta juntos.', 'Complete a card together.'],
    together3: ['Verdad o reto', 'Truth or dare', 'Completen tres tarjetas juntos.', 'Complete three cards together.'],
    album_card: ['Álbum JJ', 'JJ Album', 'Abre un sobre de la máquina del álbum.', 'Open a pack from the album machine.']
  };
  const selectedTabs = new Map();
  const hub = (action, args = {}) => rpc('jj_profile_hub', {p_action: action, ...args});

  function openTab(tab) {
    selectedTabs.set(state.profile.id, tab);
    return navigate('profile');
  }

  function styleCard(card, style = {}) {
    if (!card) return;
    card.querySelector('.profile-large').dataset.frame = style.frame || 'classic';
    const bio = card.querySelector('.profile-bio') || document.createElement('p');
    bio.className = 'profile-bio';
    bio.translate = false;
    bio.textContent = style.bio || '';
    if (!bio.isConnected) card.append(bio);
    bio.hidden = !style.bio;
    const medals = card.querySelector('.profile-medal-list') || document.createElement('ul');
    medals.className = 'profile-medal-list';
    medals.replaceChildren(...(style.medals || []).map(name => {
      const medal = document.createElement('li');
      medal.textContent = name;
      return medal;
    }));
    if (!medals.isConnected) card.append(medals);
    medals.hidden = !style.medals?.length;
  }

  function appearance(panel, card, style, available) {
    panel.insertAdjacentHTML('beforeend', `<form id="profile-style-form" class="game-panel stack">
      <h2>${bi('Descripción y marco','Bio and frame')}</h2>
      <label>${bi('Descripción','Bio')}<textarea name="bio" maxlength="240" rows="3" ${available ? '' : 'disabled'}>${esc(style.bio || '')}</textarea></label>
      <label>${bi('Marco de tu avatar','Avatar frame')}<select name="frame" ${available ? '' : 'disabled'}>${frames.map(([id, es, en]) =>
        `<option value="${id}" ${(style.frame || 'classic') === id ? 'selected' : ''}>${say(es,en)}</option>`).join('')}</select></label>
      <button class="btn" ${available ? '' : 'disabled'}>${bi('Guardar apariencia','Save appearance')}</button>
      <p role="status">${available ? '' : bi('La apariencia no está disponible por ahora.','Appearance settings are currently unavailable.')}</p>
    </form>
    <section class="game-panel"><h2>${bi('Medallas','Medals')}</h2><p>${style.medals?.length ?
      bi('Tus medallas aparecen en tu tarjeta de perfil.','Your medals appear on your profile card.') :
      bi('Aquí aparecerán tus medallas cuando las consigas.','Your medals will appear here once you earn them.')}</p></section>`);
    const form = panel.querySelector('#profile-style-form');
    const frame = form.elements.frame;
    const preview = card?.querySelector('.profile-large');
    frame.onchange = () => { if (preview) preview.dataset.frame = frame.value; };
    form.onsubmit = async event => {
      event.preventDefault();
      if (!available || !ensureLive()) return;
      const button = form.querySelector('button');
      const status = form.querySelector('[role="status"]');
      const bio = form.elements.bio.value.trim();
      const chosenFrame = frame.value;
      button.disabled = true;
      try {
        await rpc('jj_save_profile_style', {p_bio: bio, p_frame: chosenFrame});
        if (!form.isConnected) return;
        styleCard(card, {...style, bio, frame: chosenFrame});
        if (preview) preview.dataset.frame = frame.value;
        status.textContent = say('Apariencia guardada.','Appearance saved.');
      } catch {
        status.textContent = say('No se pudo guardar. Inténtalo otra vez.','Could not save. Please try again.');
      } finally {
        button.disabled = false;
      }
    };
  }

  function discountTitles(panel, coupons) {
    const buttons = [...panel.querySelectorAll('[data-title-buy]')];
    const available = coupons.filter(coupon => !coupon.used_at);
    if (!buttons.length || !available.length) return;
    const originals = new Map(buttons.map(button => [button, button.innerHTML]));
    const purchases = buttons.filter(button => button.hasAttribute('data-title-purchase'));
    if (!purchases.length) return;
    const field = document.createElement('div');
    field.className = 'stack profile-coupon-picker';
    field.innerHTML = `<label>${bi('Cupón para esta compra','Coupon for this purchase')}
      <select id="profile-coupon-picker"><option value="">${say('Sin cupón','No coupon')}</option>
      ${available.map(coupon => `<option value="${esc(coupon.id)}">${coupon.percent}% · ${jjDate(coupon.week_start)}</option>`).join('')}</select></label>
      <p class="hint">${bi('El ahorro se redondea en monedas JJ enteras, con un mínimo de 1 JJ de ahorro y 1 JJ de precio.','Savings round to whole JJ coins, with a minimum of 1 JJ saved and a price of at least 1 JJ.')}</p>`;
    panel.querySelector('h2').after(field);
    const select = field.querySelector('select');
    const selected = () => available.find(coupon => coupon.id === select.value);
    select.onchange = () => {
      for (const button of purchases) {
        const coupon = selected();
        const [,es,en,price] = UniverseTitles.find(([id]) => id === button.dataset.titleBuy);
        const cost = coupon ? Math.max(1, price - Math.max(1, Math.round(price * coupon.percent / 100))) : price;
        button.innerHTML = coupon ? `${bi(es,en)} · ${cost} JJ` : originals.get(button);
      }
    };
    for (const button of purchases) {
      button.addEventListener('click', async event => {
        const coupon = selected();
        if (!coupon) return;
        event.stopImmediatePropagation();
        if (!ensureLive()) return;
        const previousDisabled = buttons.map(b => b.disabled);
        buttons.forEach(b => { b.disabled = true; });
        select.disabled = true;
        const status = panel.querySelector('#title-status');
        try {
          await hub('redeem', {p_coupon: coupon.id, p_title: button.dataset.titleBuy});
          if (!panel.isConnected) return;
          toast(say('Título equipado. Cupón canjeado.','Title equipped. Coupon redeemed.'));
          await openTab('mine');
        } catch (error) {
          if (error.message === 'COUPON_UNAVAILABLE' || error.message === 'TITLE_NOT_ELIGIBLE') {
            if (panel.isConnected) await openTab('mine');
            return;
          }
          status.textContent = say('No se pudo canjear. Comprueba tu saldo e inténtalo otra vez.','Redemption failed. Check your balance and try again.');
        } finally {
          buttons.forEach((b, i) => { b.disabled = previousDisabled[i]; });
          select.disabled = false;
        }
      }, true);
    }
  }

  function ticketShop(panel,sale=false){
    if(state.demo||!['jesus','julisa'].includes(state.profile.handle))return;
    const uid=state.profile.id,box=document.createElement('section');
    box.className='game-panel';box.hidden=true;panel.prepend(box);
    const active=()=>box.isConnected&&uid===state.profile?.id;
    const names={factory:['Fábrica','Workshop'],snow:['Tormenta','Storm'],forest:['Bosque','Forest'],memory:['Recuerdos','Memories'],tree:['Árbol','Tree'],stars:['Estrellas','Stars']};
    const title=g=>say(...(names[g]||['Tienda navideña','Christmas shop']));
    function ticket(t){
      return `<article style="position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;padding:16px;margin:10px 0;border:1px solid #e9c783;border-radius:15px;color:#fff4ce;background:radial-gradient(circle at 80% 10%,#ffdf961c,transparent 36%),linear-gradient(120deg,#101d42,#214365 57%,#732741);opacity:${t.used ? 0.7 : 1}">
      <div style="font-size:32px;color:#ffe89b;text-shadow:0 0 15px #ffa43a">✧</div>
      <div style="flex:1;min-width:0"><small style="letter-spacing:2px;color:#ffdc90">J×J · 2026</small>
      <div style="font:bold 21px Georgia;color:white">${say('Pase estelar','Starlight pass')}</div>
      <small>${title(t.game)} · ${t.used?say('Canjeado','Redeemed')+' #'+esc(t.number||''):say('Disponible','Available')}</small></div>
      <div style="padding:12px 0 12px 12px;border-left:2px dashed #fff7;text-align:center"><b>❄</b><br><code style="font-size:11px;color:#fff">${esc(t.id.toUpperCase())}</code></div></article>`
    }
    async function choose(t){
      if(!active())return;
      const L=say, name=c=>L(c.name_es,c.name_en);
      const jump=()=>box.scrollIntoView({block:'start'});
      box.innerHTML='<p role="status">'+L('Abriendo cartas…','Loading cards…')+'</p>';jump();
      try{
        const data=await rpc('jj_collection');
        if(!active())return;
        const labels=[L('Común','Common'),L('Rara','Rare'),L('Épica','Epic'),L('Legendaria','Legendary'),'EXE'];
        const counts=new Map();
        data.inventory.forEach(i=>counts.set(i.card,(counts.get(i.card)||0)+1));
        const cards=data.catalog.filter(c=>data.christmas_active||c.season!=='christmas');
        if(!cards.some(c=>c.id==='december3-eternal-warmth'))cards.push({id:'december3-eternal-warmth',number:1301,rarity:4,name_es:'EXE — Calidez eterna',name_en:'EXE — Eternal Warmth'});
        const seen=new Set(data.discoveries);
        const {art}=window.jjCardView;
        const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
        box.innerHTML=`<button class="btn secondary" data-back>← ${L('Mis boletos','My tickets')}</button>${ticket(t)}
        <div data-list><h3>${L('Elige una carta','Choose a card')}</h3>
        <input type="search" style="width:100%;padding:12px" placeholder="${L('Nombre, número o colección','Name, number or set')}" aria-label="${L('Buscar carta','Search cards')}">
        <select style="width:100%;padding:10px;margin:8px 0" aria-label="${L('Rareza','Rarity')}"><option value="">${L('Todas las rarezas','All rarities')}</option>${labels.map((l,i)=>'<option value="'+i+'">'+l+'</option>').join('')}</select>
        <label><input type="checkbox" style="width:auto"> ${L('Solo las que me faltan','Missing cards only')}</label>
        <p data-total aria-live="polite"></p><div data-grid style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,45%),1fr));gap:10px"></div>
        <button class="btn secondary" data-more>${L('Ver más','Show more')}</button></div><div data-review hidden></div>`;
        const $=s=>box.querySelector(s),list=$('[data-list]'),review=$('[data-review]'),grid=$('[data-grid]'),back=$('[data-back]'),more=$('[data-more]');
        back.onclick=()=>show();
        let limit=12;
        function draw(){
          const term=norm($('input').value.trim().replace(/^#/,'')),r=$('select').value,missing=$('[type=checkbox]').checked;
          const rows=cards.filter(c=>(!missing||!seen.has(c.id))&&(!r||String(c.rarity)===r)&&norm([c.name_es,c.name_en,c.collection,c.number].join(' ')).includes(term));
          $('[data-total]').textContent=rows.length+' '+L('cartas','cards');more.hidden=rows.length<=limit;
          grid.replaceChildren();
          for(const c of rows.slice(0,limit)){
            const btn=document.createElement('button');btn.type='button';btn.className='collect-card rarity-'+c.rarity;
            btn.style.cssText='width:100%;height:auto;min-width:0;padding:9px;background:linear-gradient(145deg,#142945,#402849);color:#fff;border:1px solid #dfbf80;border-radius:14px';
            btn.innerHTML='<small>#'+c.number+' · '+labels[c.rarity]+'</small>'+art(c)+'<strong>'+esc(name(c))+'</strong><small style="display:block;color:#ffda99">'+(counts.has(c.id)?L('Copias','Copies')+' ×'+counts.get(c.id):seen.has(c.id)?L('Descubierta','Discovered'):L('Nueva','New'))+'</small>';
            btn.disabled=c.id==='december3-eternal-warmth'&&counts.has(c.id);
            btn.onclick=()=>confirmCard(c,btn);grid.append(btn)
          }
        }
        function confirmCard(c,btn){
          list.hidden=true;review.hidden=false;
          review.innerHTML=`<div style="max-width:230px;margin:12px auto" class="collect-detail rarity-${c.rarity}">${art(c)}</div><h3>#${c.number} · ${esc(name(c))} · ${labels[c.rarity]}</h3>
          <p>${L('Copias actuales','Current copies')} · ${counts.get(c.id)||0}</p>
          <p>${L('Se gastará solo este boleto. La carta se añadirá a tu álbum sin cobrar monedas.','Only this ticket will be spent. The card goes into your album at no coin cost.')}</p>
          <button class="btn secondary" data-change>${L('Cambiar carta','Change card')}</button>
          <button class="btn" data-confirm>${L('Confirmar · 1 boleto','Confirm · 1 ticket')}</button>`;jump();
          const change=$('[data-change]'),ok=$('[data-confirm]');
          change.onclick=()=>{review.hidden=true;list.hidden=false;btn.focus()};
          ok.onclick=async()=>{
            if(!active()||ok.disabled)return;
            ok.disabled=change.disabled=back.disabled=true;
            try{
              const left=await rpc('jj_xmas_pass',{pass_game:t.game,pass_card:c.id});
              if(!active())return;
              review.innerHTML='<h3>✦ '+esc(name(c))+' · '+L('Añadida al álbum','Added to album')+'</h3><p>'+L('Boletos restantes','Tickets left')+' · '+left.length+'</p><button class="btn" data-again>'+L('Mis boletos','My tickets')+'</button>';
              $('[data-again]').onclick=()=>show();back.disabled=false;jump()
            }catch{if(active()){back.disabled=false;review.textContent=L('Actualiza Mis boletos para comprobar el canje antes de reintentar.','Refresh My tickets to check redemption before retrying.')}}
          }
        }
        list.oninput=()=>{limit=12;draw()};more.onclick=()=>{limit+=12;draw()};draw()
      }catch{if(active()){box.innerHTML='<button class="btn" data-retry>'+L('Volver a mis boletos','Back to my tickets')+'</button>';box.querySelector('button').onclick=()=>show()}}
    }
    async function show(key=null,quote=null){
      if(!active())return;
      box.innerHTML='<p role="status">'+say('Consultando boletos…','Checking tickets…')+'</p>';
      try{
        const owner=state.profile?.id;
        const d=await rpc('jj_ticket_offer26',{p_buy:key,p_quote:quote});
        if(key)window.dispatchEvent(new CustomEvent('jj-pass-paid',{detail:{owner,balance:d.balance}}));
        if(!active()||owner!==state.profile?.id)return;
        const free=d.tickets.filter(t=>!t.used),used=d.tickets.filter(t=>t.used);
        if(sale)panel.availability?.(d.opened);
        if(sale?!d.opened:!d.tickets.length){box.hidden=true;return}
        box.hidden=false;
        box.innerHTML='<h2>'+(sale?say('Comprar Pase estelar','Buy a Starlight pass'):say('Boletos de Navidad','Christmas tickets')+' · '+free.length)+'</h2><p>'+say('Elige una carta disponible del Álbum JJ, incluso EXE. Las navideñas solo se canjean en temporada.','Choose an available JJ Album card, including EXE. Christmas cards are only redeemable in season.')+'</p>'+
        (key?'<p role="status">'+say('Compra confirmada','Purchase confirmed')+'</p>':'')+
        (!sale?free.map((t,i)=>ticket(t)+'<button class="btn" data-spend="'+i+'">'+say('Canjear este boleto','Redeem this ticket')+'</button>').join(''):ticket({id:'✦ ✦ ✦',game:'shop'}).replace(say('Disponible','Available'),say('En venta','For sale')))+
        (sale?`<div style="border:1px solid #dfb766;border-radius:15px;background:#122640;color:#fff5dc;padding:16px;margin:12px 0">
        <strong style="color:#ffdb91">${say('Navidad 2026 · Descuento personal','Christmas 2026 · Personal discount')} · ${d.discount}%</strong>
        <progress style="display:block;width:100%;accent-color:#efc36d;margin:10px 0" value="${d.discount}" max="80"></progress>
        <div>${say('Diarias','Daily')} · ${d.daily} × 5%　 ${say('Semanales','Weekly')} · ${d.weekly} × 10%</div>
        <p>${d.discount?'<s>2,500</s> → ':''}<b>${d.price} JXJ</b> · ${say('Ahorras','You save')} ${2500-d.price} JXJ</p>
        <small>${say('Máximo 80%. Las diarias se reinician a medianoche y las semanales el lunes. Venta hasta el 31 de diciembre, hora de Reynosa.','80% maximum. Daily missions reset at midnight and weekly missions on Monday. Sale ends December 31, Reynosa time.')}</small>
        </div><button type="button" class="btn secondary" data-refresh-pass>${say('Actualizar descuento','Refresh discount')}</button>`:'')+
        (sale?'<p>'+say('Saldo','Balance')+' · <span data-pass-balance>'+d.balance+'</span> JXJ</p><button class="btn" data-buy '+(d.balance<d.price?'disabled':'')+'>'+say('Comprar boleto','Buy ticket')+' · '+d.price+' JXJ</button> ':'')+
        (sale&&d.balance<d.price?'<p>'+say('Te faltan ','You need ')+(d.price-d.balance)+say(' JXJ. Los boletos ganados se canjean gratis.',' more JXJ. Earned tickets are free to redeem.')+'</p>':'')+
        (!sale&&used.length?'<details><summary>'+say('Boletos usados','Used tickets')+' · '+used.length+'</summary>'+used.map(ticket).join('')+'</details>':'');
        box.querySelectorAll('[data-spend]').forEach(b=>b.onclick=()=>choose(free[Number(b.dataset.spend)]));
        if(sale){
          box.querySelector('[data-refresh-pass]').onclick=()=>show();
          const label=box.querySelector('[data-pass-balance]');
          if(label)label.onwallet=jxj=>{
            if(owner!==state.profile?.id||jxj===d.balance||!active())return;
            if((jxj<d.price)!==(d.balance<d.price)){void show();return}
            d.balance=jxj;label.textContent=String(jxj);
          };
        }
        if(sale)box.querySelector('[data-buy]').onclick=()=>{if(active()&&confirm(say('¿Comprar un boleto por ','Buy one ticket for ')+d.price+' JXJ? '+say('Saldo restante','Remaining balance')+' · '+(d.balance-d.price)+' JXJ'))void show(crypto.randomUUID(),d.price)};
      }catch{
        if(!active())return;
        box.hidden=false;
        box.innerHTML='<p>'+say('Actualiza para verificar el precio, tu saldo y tus boletos.','Refresh to check the price, your balance and tickets.')+'</p><button class="btn">'+say('Consultar de nuevo','Check again')+'</button>';
        box.querySelector('button').onclick=()=>show()
      }
    }
    panel.refreshStarPass=()=>show();
    queueMicrotask(()=>show())
  }
  window.jjOpenTickets=()=>openTab('warehouse');
  window.jjStarShop=grid=>ticketShop(grid,true);
  function warehouse(panel, coupons, canRedeem) {
    ticketShop(panel);
    if (!coupons) {
      panel.insertAdjacentHTML('beforeend', `<p role="status">${bi('No pudimos cargar tus cupones. Vuelve a abrir el perfil para reintentar.','Could not load your coupons. Reopen your profile to retry.')}</p>`);
      return;
    }
    panel.insertAdjacentHTML('beforeend', `<section class="game-panel"><h2>${bi('Espacio interdimensional','Interdimensional space')}</h2>
      <p>${bi('Tus cupones de las misiones semanales se quedan aquí hasta que los uses. Cada cupón sirve para una compra elegible y no vence.','Your weekly mission coupons stay here until used. Each coupon is valid for one eligible purchase and never expires.')}</p>
      <div class="profile-coupons">${coupons.map(coupon => {
        const title = UniverseTitles.find(([id]) => id === coupon.used_title);
        return `<article class="profile-coupon"><strong>${coupon.percent}%</strong>
          <p>${coupon.used_at ? bi('Usado','Used') : bi('Disponible','Available')}${title ? ` · ${bi(title[1],title[2])}` : ''}</p>
          <small>${bi('Semana del','Week of')} ${jjDate(coupon.week_start)}</small></article>`;
      }).join('') || `<p>${bi('Todavía no tienes cupones. Completa tu ruta semanal para ganar el primero.','You don’t have any coupons yet. Complete your weekly route to earn your first one.')}</p>`}</div>
      <div class="profile-hub-links">
        ${sectionAllowed('missions') ? jjButton('profile-open-missions','Ir a misiones','Open missions','btn secondary') : ''}
        ${canRedeem ? jjButton('profile-open-titles','Canjear en títulos','Redeem in titles') : ''}
      </div></section>`);
    panel.querySelector('#profile-open-missions')?.addEventListener('click', () => navigate('missions'));
    panel.querySelector('#profile-open-titles')?.addEventListener('click', () => {
      $('#main [data-profile-tab="mine"]').click();
      document.getElementById('profile-titles')?.scrollIntoView({block: 'start'});
      const dressing=document.querySelector('.profile-dressing');if(dressing)dressing.open=true;
      document.getElementById('profile-coupon-picker')?.focus({preventScroll:true});
    });
  }

  const previousProfilePage = profilePage;
  profilePage = async function(version) {
    const user = state.profile.id;
    const styleRequest = state.demo ? Promise.resolve([]) : lifeRows('jj_profile_style');
    const couponRequest = state.demo ? Promise.resolve([]) : hub('coupons');
    const partnerRequest = state.demo ? Promise.resolve(null) : hub('partner');
    const profileData = Promise.allSettled([styleRequest, couponRequest, partnerRequest]);
    await previousProfilePage(version);
    if (version !== state.version || state.profile?.id !== user) return;
    const root = $('#main');
    const pair = root.querySelector('.profile-pair');
    if (!pair) return;
    const [styles, coupons, matches] = await profileData;
    if (version !== state.version || state.profile?.id !== user) return;

    const cards = [...pair.children];
    const mineCard = cards.find(card => card.dataset.titleOwner === user);
    const partnerCard = cards.find(card => card.dataset.titleOwner !== user);
    const partner = LIFE.profiles.find(profile => profile.id !== user);
    const tabs = [
      ['mine','Mi perfil','My profile'],
      ['partner',partner?.display_name || 'Su perfil',partner?.display_name || 'Their profile'],
      ['menus','Menús y ajustes','Menus & settings'],
      ['warehouse','Espacio interdimensional','Interdimensional space']
    ];
    const navigation = document.createElement('nav');
    navigation.className = 'profile-hub-tabs';
    navigation.setAttribute('aria-label', say('Menú de perfiles','Profile menu'));
    navigation.innerHTML = tabs.map(([id, es, en]) =>
      `<button type="button" data-profile-tab="${id}" aria-pressed="false" aria-controls="profile-panel-${id}">${bi(esc(es),esc(en))}</button>`).join('');
    const heading = root.querySelector('.page-heading');
    if (heading) {
      heading.querySelector('h1').innerHTML = bi('Perfiles','Profiles');
      heading.querySelector('p')?.remove();
    }
    const panels = Object.fromEntries(tabs.map(([id]) => {
      const panel = document.createElement('section');
      panel.id = 'profile-panel-' + id;
      panel.className = 'profile-hub-panel';
      panel.hidden = true;
      root.append(panel);
      return [id,panel];
    }));
    if (mineCard) panels.mine.append(mineCard);
    if (partnerCard) panels.partner.append(partnerCard);
    const connectionPanels = [...root.querySelectorAll('.translation-settings,.spotify-profile,#yuki-profile-controls,#anniversary-profile,#section-controls')];
    for (const panel of connectionPanels) panels.menus.append(panel);
    const photoForm = root.querySelector('#profile-form');
    const titles = root.querySelector('#profile-titles');
    const wardrobe = document.createElement('details');
    wardrobe.className='profile-dressing';
    wardrobe.innerHTML='<summary>'+bi('Personalizar apariencia','Customize appearance')+'</summary>';
    panels.mine.append(wardrobe);
    if (!state.demo) window.JxJQuizPreview?.attach(panels.mine);
    if (photoForm) wardrobe.append(photoForm);
    const mineStyle = styles.value?.find(style => style.user_id === user) || {};
    const partnerStyle = styles.value?.find(style => style.user_id === partner?.id) || {};
    styleCard(mineCard, mineStyle);
    styleCard(partnerCard, partnerStyle);
    appearance(wardrobe, mineCard, mineStyle, styles.status === 'fulfilled' && !state.demo);
    if (titles) {
      wardrobe.append(titles);
      discountTitles(titles, coupons.value || []);
    }
    if (partner && !state.demo) {
      const result = matches.value;
      panels.partner.insertAdjacentHTML('beforeend', `<section class="game-panel">
        <h2>${bi('Resultados VS','VS results')}</h2>
        <p>${bi('Partidas con apuesta registradas entre ustedes.','Recorded wager matches between you two.')}</p>
        ${result ? `<dl class="profile-match-stats">
          <div><dt>${bi('Ganadas','Won')}</dt><dd>${result.wins}</dd></div>
          <div><dt>${bi('Perdidas','Lost')}</dt><dd>${result.losses}</dd></div>
          <div><dt>${bi('Empates','Ties')}</dt><dd>${result.draws}</dd></div>
        </dl>` : `<p role="status">${bi('No pudimos cargar los resultados.','Could not load match results.')}</p>`}</section>`);
    }
    if (!panels.menus.querySelector('#section-controls')) {
      panels.menus.insertAdjacentHTML('afterbegin', `<section class="game-panel"><h2>${bi('Tus menús visibles','Your visible menus')}</h2><ul class="profile-visible-menus">${menus.filter(([id]) =>
        sectionAllowed(id) && !['musicalbums','streamclips','puzzles','secretpuzzle','truth','bombitas','music','playlists','videos'].includes(id)
      ).map(([id,,label]) => {
        const name = UniverseI18n.language === 'en' ? (document.querySelector('[data-nav="' + CSS.escape(id) + '"] .lang-en')?.textContent || label) : label;
        return `<li><button class="btn secondary" type="button" data-profile-route="${esc(id)}">${esc(name)}</button></li>`;
      }).join('')}</ul></section>`);
      panels.menus.querySelectorAll('[data-profile-route]').forEach(button => {
        button.onclick = () => navigate(button.dataset.profileRoute);
      });
    }
    warehouse(panels.warehouse, coupons.value, !!titles?.querySelector('#profile-coupon-picker'));
    pair.replaceWith(navigation);
    function selectTab(tab) {
      if(tab==='warehouse')panels.warehouse.refreshStarPass?.();
      selectedTabs.set(user, tab);
      for (const [id, panel] of Object.entries(panels)) panel.hidden = id !== tab;
      navigation.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.profileTab === tab)));
    }
    navigation.querySelectorAll('button').forEach(button => {
      button.onclick = () => selectTab(button.dataset.profileTab);
    });
    selectTab(selectedTabs.get(user) || 'mine');
  };

  const previousMissionPage = missionPage;
  missionPage = async function(version) {
    const user = state.profile.id;
    const weekly = state.demo ? Promise.resolve(null) : hub('weekly').catch(() => null);
    await previousMissionPage(version);
    const data = await weekly;
    if (version !== state.version || state.profile?.id !== user) return;
    const root = $('#main');
    const section = document.createElement('section');
    section.className = 'game-panel weekly-route';
    root.querySelector('.page-heading').after(section);
    const paint = route => {
      section.innerHTML = `<h2>${bi('Ruta semanal','Weekly route')}</h2>${route ? `
        <p>${route.required ? bi('Completa ' + route.required + ' retos de distintos apartados para ganar un cupón sorpresa.','Complete ' + route.required + ' challenges in different sections to earn a surprise coupon.') :
          bi('Por ahora no hay retos disponibles para tu perfil.','There are no available challenges for your profile yet.')}</p>
        <p><strong>${Math.min(route.completed,route.required)} / ${route.required}</strong> · ${bi('Próxima ruta','Next route')} ${jjDate(route.week_end)}</p>
        <div class="weekly-tasks">${route.tasks.map(task => {
          const copy = taskCopy[task.id];
          if (!copy) return '';
          const done = task.progress >= task.target;
          return `<article class="weekly-task"><h3>${bi(copy[0],copy[1])}</h3><p>${bi(copy[2],copy[3])}</p>
            <progress aria-label="${esc(say(copy[0],copy[1]))}" max="${task.target}" value="${Math.min(task.target,task.progress)}"></progress>
            <div><span>${Math.min(task.target,task.progress)} / ${task.target}</span>
            ${done ? `<strong>${bi('Completado','Complete')}</strong>` : `<button class="btn secondary" type="button" data-weekly-route="${esc(task.route)}">${bi('Ir al reto','Open challenge')}</button>`}</div></article>`;
        }).join('')}</div>
        <div class="profile-hub-links">${route.percent ?
          `<strong>${route.percent}% · ${bi('Cupón conseguido','Coupon earned')}</strong>` :
          route.required && route.completed >= route.required ? jjButton('weekly-claim','Revelar cupón','Reveal coupon') : ''}
        ${jjButton('weekly-warehouse','Ver mis cupones','See my coupons','btn secondary')}</div>
        ${route.required && !route.percent ? `<p class="hint">${bi('Revela tu cupón antes de que cambie la semana. Una vez guardado, nunca vence.','Reveal your coupon before the week changes. Once saved, it never expires.')}</p>` : ''}
        <p role="status"></p>` : `<p>${bi(state.demo ? 'Juega desde tu perfil para ganar cupones.' : 'No pudimos cargar la ruta semanal. Vuelve a abrir Misiones para reintentar.',
        state.demo ? 'Play from your account to earn coupons.' : 'Could not load the weekly route. Reopen Missions to retry.')}</p>`}`;
      section.querySelectorAll('[data-weekly-route]').forEach(button => {
        button.onclick = () => navigate(button.dataset.weeklyRoute);
      });
      section.querySelector('#weekly-warehouse')?.addEventListener('click', () => openTab('warehouse'));
      const claim = section.querySelector('#weekly-claim');
      if (claim) claim.onclick = async () => {
        claim.disabled = true;
        try {
          const result = await hub('claim');
          if (section.isConnected) paint(result);
        } catch {
          section.querySelector('[role="status"]').textContent = say('No se pudo revelar el cupón. Actualiza el progreso e inténtalo de nuevo.','Could not reveal the coupon. Refresh your progress and try again.');
          claim.disabled = false;
        }
      };
    };
    paint(data);
  };
})();

window.addEventListener('jj-chip-synced',({detail})=>{
 if(detail?.owner===state.profile?.id)document.querySelectorAll('[data-pass-balance]').forEach(el=>el.onwallet?.(detail.jxj));
});
