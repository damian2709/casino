/* ============================================================
   VIP SYSTEM
   ============================================================ */
var VIP_TIERS=[
  {name:'Bronce',icon:'🥉',xpRequired:0,xpNext:150,cssClass:'vip-0',bonusMult:1.0,vaultBonus:1,dailyXp:0,reward:'$5 de regalo al inicio'},
  {name:'Plata',icon:'🥈',xpRequired:150,xpNext:400,cssClass:'vip-1',bonusMult:1.05,vaultBonus:2,dailyXp:5,reward:'+5% en ganancias · Bóveda: $2'},
  {name:'Oro',icon:'🥇',xpRequired:400,xpNext:900,cssClass:'vip-2',bonusMult:1.10,vaultBonus:3,dailyXp:10,reward:'+10% en ganancias · Bóveda: $3'},
  {name:'Diamante',icon:'💎',xpRequired:900,xpNext:2000,cssClass:'vip-3',bonusMult:1.15,vaultBonus:5,dailyXp:15,reward:'+15% en ganancias · Bóveda: $5'},
  {name:'Maestro',icon:'👑',xpRequired:2000,xpNext:5000,cssClass:'vip-4',bonusMult:1.20,vaultBonus:8,dailyXp:20,reward:'+20% en ganancias · Bóveda: $8'},
  {name:'Leyenda',icon:'🔥',xpRequired:5000,xpNext:99999,cssClass:'vip-5',bonusMult:1.30,vaultBonus:15,dailyXp:30,reward:'+30% en ganancias · Bóveda: $15'},
];
function getVipLevel(xp){var l=0;for(var i=VIP_TIERS.length-1;i>=0;i--){if(xp>=VIP_TIERS[i].xpRequired){l=i;break;}}return l;}
function getVipTier(){return VIP_TIERS[getVipLevel(usersDB[currentUser]?usersDB[currentUser].xp||0:0)];}
function getWinMult(){return getVipTier().bonusMult;}
function gainXP(amount){if(!currentUser)return;var old=usersDB[currentUser].xp||0;var oldLvl=getVipLevel(old);usersDB[currentUser].xp=old+amount;saveDB();var newLvl=getVipLevel(usersDB[currentUser].xp);showXpFloat(amount);updateVipUI();if(newLvl>oldLvl)setTimeout(()=>showLevelUpReward(newLvl),600);}
function showXpFloat(amount){var root=document.getElementById('casino-root');var el=document.createElement('div');el.className='xp-float';el.textContent='+'+amount+' XP';el.style.left=(30+Math.random()*40)+'%';el.style.top='55%';root.appendChild(el);setTimeout(()=>el.remove(),1300);}
function showLevelUpReward(lvl){var tier=VIP_TIERS[lvl];document.getElementById('rpTitle').textContent='¡NIVEL SUBIDO!';document.getElementById('rpTier').textContent=tier.icon+' '+tier.name.toUpperCase();document.getElementById('rpReward').textContent=tier.reward;var popup=document.getElementById('rewardPopup');popup.classList.add('show');sfxWin();celebrate();var bonus=tier.xpRequired>0?Math.floor(tier.xpRequired*0.05):5;saveBalance(sharedBalance+bonus);setTimeout(()=>popup.classList.remove('show'),3500);}
function updateVipUI(){if(!currentUser||!usersDB[currentUser])return;var xp=usersDB[currentUser].xp||0;var lvl=getVipLevel(xp);var tier=VIP_TIERS[lvl];var nextTier=VIP_TIERS[Math.min(lvl+1,VIP_TIERS.length-1)];var pct=lvl<VIP_TIERS.length-1?Math.min(100,((xp-tier.xpRequired)/(nextTier.xpRequired-tier.xpRequired))*100):100;var badge=document.getElementById('lobbyVipBadge');if(badge){badge.textContent=tier.icon+' '+tier.name.toUpperCase();badge.className='vip-badge '+tier.cssClass;}var xpMini=document.getElementById('lobbyXpMini');if(xpMini)xpMini.textContent='⭐ '+xp+' XP · '+tier.name;var fill=document.getElementById('lobbyXpFill');if(fill)fill.style.width=pct+'%';var lxpL=document.getElementById('lxpLeft');var lxpR=document.getElementById('lxpRight');if(lxpL)lxpL.textContent=xp+' XP';if(lxpR)lxpR.textContent=lvl<VIP_TIERS.length-1?'Siguiente ('+nextTier.name+'): '+nextTier.xpRequired+' XP':'¡Nivel MÁXIMO!';}
function openVipPanel(){var xp=usersDB[currentUser].xp||0;var lvl=getVipLevel(xp);var tier=VIP_TIERS[lvl];var nextTier=VIP_TIERS[Math.min(lvl+1,VIP_TIERS.length-1)];var pct=lvl<VIP_TIERS.length-1?Math.min(100,((xp-tier.xpRequired)/(nextTier.xpRequired-tier.xpRequired))*100):100;document.getElementById('vpXpCurr').textContent=xp+' XP · '+tier.name;document.getElementById('vpXpBar').style.width=pct+'%';document.getElementById('vpXpNext').textContent=lvl<VIP_TIERS.length-1?'Sig. nivel: '+nextTier.xpRequired+' XP':'¡Leyenda!';document.getElementById('vpCurrentReward').textContent='✨ Beneficio activo: '+tier.reward;var list=document.getElementById('vipTiersList');list.innerHTML=VIP_TIERS.map((t,i)=>{var state=i<lvl?'done':i===lvl?'current':'locked';return`<div class="vip-tier-card ${state}"><div class="vtc-icon">${t.icon}</div><div class="vtc-info"><div class="vtc-name">${t.name.toUpperCase()}</div><div class="vtc-perk">${t.reward}</div><div class="vtc-req">Requiere ${t.xpRequired} XP</div></div><div class="vtc-status ${state==='done'?'done':state==='current'?'active':''}">${state==='done'?'✓ Completado':state==='current'?'◉ Nivel actual':'🔒 Bloqueado'}</div></div>`;}).join('');document.getElementById('vipPanel').style.display='flex';}
function closeVipPanel(){document.getElementById('vipPanel').style.display='none';}

/* ============================================================
   MÚSICA
   ============================================================ */
var audioCtx,musicPlaying=false,musicNodes=[],musicInterval=null;
function initAudio(){if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();}
var JAZZ_NOTES=[261.63,293.66,311.13,349.23,392.00,415.30,466.16,523.25,587.33];
var BASS_NOTES=[65.41,73.42,82.41,87.31,98.00];
function playMusicNote(freq,time,dur,vol,type){if(!audioCtx||!musicPlaying)return;var o=audioCtx.createOscillator(),g=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2000;o.type=type||'sine';o.frequency.value=freq;g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(vol,time+0.05);g.gain.exponentialRampToValueAtTime(0.001,time+dur);o.connect(filter);filter.connect(g);g.connect(audioCtx.destination);o.start(time);o.stop(time+dur+0.05);}
function scheduleJazzBar(){if(!audioCtx||!musicPlaying)return;var now=audioCtx.currentTime,beat=0.5;[0,2,3,1,0,3,2,1].forEach((n,i)=>playMusicNote(BASS_NOTES[n%BASS_NOTES.length],now+i*beat,beat*0.85,0.08,'triangle'));[null,3,null,5,2,null,4,null].forEach((n,i)=>{if(n!==null&&Math.random()>0.3){var oct=Math.random()>0.5?2:1;playMusicNote(JAZZ_NOTES[n]*oct,now+i*beat+(Math.random()*0.05),beat*(0.4+Math.random()*0.3),0.04,'sine');}});for(var i=0;i<8;i++)if(Math.random()>0.4)playMusicNote(800+Math.random()*400,now+i*beat*0.5,0.04,0.015,'square');}
function startMusic(){initAudio();if(audioCtx.state==='suspended')audioCtx.resume();musicPlaying=true;scheduleJazzBar();musicInterval=setInterval(()=>{if(musicPlaying)scheduleJazzBar();},4000);document.getElementById('musicToggle').textContent='🎵 MÚSICA ON';document.getElementById('musicToggle').classList.add('playing');}
function stopMusic(){musicPlaying=false;if(musicInterval)clearInterval(musicInterval);musicInterval=null;document.getElementById('musicToggle').textContent='🎵 MÚSICA';document.getElementById('musicToggle').classList.remove('playing');}
function toggleMusic(){initAudio();if(audioCtx.state==='suspended')audioCtx.resume();if(musicPlaying)stopMusic();else startMusic();}

/* ============================================================
   SFX
   ============================================================ */
function playTone(f,t,d,v=0.1){if(!audioCtx)return;var o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d);}
function sfxChip(){initAudio();playTone(800,'sine',0.1,0.15);}
function sfxCard(){initAudio();playTone(300,'triangle',0.1,0.1);}
function sfxWin(){initAudio();playTone(440,'sine',0.2,0.2);setTimeout(()=>playTone(554,'sine',0.2,0.2),100);setTimeout(()=>playTone(659,'sine',0.4,0.2),200);}
function sfxLose(){initAudio();playTone(200,'sawtooth',0.4,0.1);}
function sfxTick(){initAudio();playTone(1200,'square',0.05,0.02);}
function sfxGallop(){initAudio();playTone(150+Math.random()*50,'sawtooth',0.05,0.05);}
function sfxGem(){initAudio();playTone(600+Math.random()*200,'sine',0.15,0.12);setTimeout(()=>playTone(900,'sine',0.1,0.08),80);}
function sfxBoom(){initAudio();playTone(80,'sawtooth',0.6,0.3);playTone(120,'square',0.4,0.2);setTimeout(()=>playTone(50,'sawtooth',0.5,0.2),100);}

/* ============================================================
   AUTH SYSTEM
   ============================================================ */
var usersDB=JSON.parse(localStorage.getItem('royalCasinoUsers'))||{};
var currentUser=localStorage.getItem('royalCasinoCurrentUser')||null;
var sharedBalance=0;
function toggleAuth(type){document.getElementById('loginForm').style.display=type==='log'?'block':'none';document.getElementById('regForm').style.display=type==='reg'?'block':'none';}
function saveDB(){localStorage.setItem('royalCasinoUsers',JSON.stringify(usersDB));}
function selAvatar(el, avatar) {
    document.querySelectorAll('.avatar-opt').forEach(a => {
        a.style.opacity = '0.5';
        a.style.filter = 'grayscale(1)';
        a.classList.remove('selected');
    });
    el.style.opacity = '1';
    el.style.filter = 'grayscale(0)';
    el.classList.add('selected');
    document.getElementById('authRegAvatar').value = avatar;
}

function doRegister(){
  initAudio();
  if(localStorage.getItem('deviceAccountCreated')==='true') return alert("Seguridad: Solo se permite una cuenta por dispositivo.");
  var u=document.getElementById('authRegUser').value.trim();
  var p=document.getElementById('authRegPass').value.trim();
  var a=document.getElementById('authRegAvatar').value || '🦁';
  if(!u||!p)return alert("Llena ambos campos.");
  if(usersDB[u])return alert("Ese usuario ya existe.");
  usersDB[u]={pass:p,balance:100,won:0,lost:0,loan:false,blocked:false,vaultDate:"",xp:0,vipLevel:0, avatar:a, missions:{'bj':0, 'roul':0, 'slots':0}};
  saveDB();
  localStorage.setItem('deviceAccountCreated','true');
  performLogin(u);
}
function doLogin(){initAudio();var u=document.getElementById('authLogUser').value.trim();var p=document.getElementById('authLogPass').value.trim();if(!usersDB[u]||usersDB[u].pass!==p)return alert("Usuario o contraseña incorrectos.");performLogin(u);}
function performLogin(user){currentUser=user;localStorage.setItem('royalCasinoCurrentUser',user);loadUserData();}
function doLogout(){stopMusic();currentUser=null;localStorage.removeItem('royalCasinoCurrentUser');document.getElementById('lobby').style.display='none';document.getElementById('authView').style.display='flex';document.getElementById('musicToggle').style.display='none';document.getElementById('blockModal').style.display='none';document.getElementById('loanModal').style.display='none';document.querySelectorAll('.game-view').forEach(el=>el.classList.remove('active'));}
function loadUserData(){if(!currentUser||!usersDB[currentUser])return doLogout();if(usersDB[currentUser].xp===undefined)usersDB[currentUser].xp=0;if(usersDB[currentUser].blocked){showBlockScreen();return;}document.getElementById('authView').style.display='none';document.getElementById('lobby').style.display='flex';document.getElementById('musicToggle').style.display='block';var d=usersDB[currentUser];sharedBalance=d.balance;document.getElementById('lobbyUserName').textContent=(d.avatar||'👤')+' '+currentUser;document.getElementById('lobbyWon').textContent='$'+d.won.toFixed(2);document.getElementById('lobbyLost').textContent='$'+d.lost.toFixed(2);updateVipUI();checkVaultStatus();updateBalanceUI();checkBankrupt();updateMissionsUI();updateLeaderboardUI();}
function updateBalanceUI(){var b='$'+sharedBalance.toFixed(2);['bjBalDisp','roulBalDisp','hrBalDisp','slotBalDisp','minasBalDisp'].forEach(id=>{var el=document.getElementById(id);if(el)el.textContent=b;});}
function saveBalance(amount){sharedBalance=amount;usersDB[currentUser].balance=sharedBalance;saveDB();updateBalanceUI();}
function recordWinLose(w,l){usersDB[currentUser].won+=w;usersDB[currentUser].lost+=l;saveDB();document.getElementById('lobbyWon').textContent='$'+usersDB[currentUser].won.toFixed(2);document.getElementById('lobbyLost').textContent='$'+usersDB[currentUser].lost.toFixed(2);}
window.onload=function(){if(currentUser&&usersDB[currentUser])loadUserData();};

function updateMissionsUI() {
    var m = usersDB[currentUser].missions || {'bj':0, 'roul':0, 'slots':0};
    var html = `<div>🃏 Juega 5 manos de Blackjack: <span style="color:var(--gold2);">${Math.min(m.bj, 5)}/5</span></div>
                <div>🎡 Gira 5 veces la Ruleta: <span style="color:var(--gold2);">${Math.min(m.roul, 5)}/5</span></div>
                <div>🎰 Juega 10 tiros de Slots: <span style="color:var(--gold2);">${Math.min(m.slots, 10)}/10</span></div>`;
    document.getElementById('missionsList').innerHTML = html;
}
function updateLeaderboardUI() {
    var users = Object.keys(usersDB).map(k => ({name:k, bal:usersDB[k].balance, av:usersDB[k].avatar||'👤'})).sort((a,b)=>b.bal-a.bal);
    var html = users.slice(0,3).map((u,i) => `<div style="display:flex; justify-content:space-between; align-items:center;"><span>${i===0?'🥇':i===1?'🥈':'🥉'} <span style="font-size:16px;">${u.av}</span> ${u.name}</span> <span style="color:#6ee0a0; font-weight:bold;">$${u.bal.toFixed(2)}</span></div>`).join('');
    document.getElementById('leaderboardPreview').innerHTML = html || 'Sin jugadores aún.';
}
function openLeaderboard() {
    var users = Object.keys(usersDB).map(k => ({name:k, bal:usersDB[k].balance, av:usersDB[k].avatar||'👤'})).sort((a,b)=>b.bal-a.bal);
    var text = "🏆 TOP JUGADORES 🏆\n\n" + users.slice(0,10).map((u,i) => `${i+1}. ${u.av} ${u.name} - $${u.bal.toFixed(2)}`).join('\n');
    alert(text);
}
function progressMission(game) {
    if(!usersDB[currentUser].missions) usersDB[currentUser].missions = {'bj':0, 'roul':0, 'slots':0};
    if(usersDB[currentUser].missions[game] >= (game==='slots'?10:5)) return;
    usersDB[currentUser].missions[game]++;
    if(usersDB[currentUser].missions[game] === (game==='slots'?10:5)) {
        setTimeout(() => { showWinBanner('MISIÓN COMPLETADA', '+$15 · +20 XP'); saveBalance(sharedBalance+15); gainXP(20); }, 2000);
    }
    saveDB();
    updateMissionsUI();
}

/* ============================================================
   LOAN & BLOCK
   ============================================================ */
function checkBankrupt(){if(sharedBalance<1&&sharedBalance>=0){if(usersDB[currentUser].loan){usersDB[currentUser].blocked=true;saveDB();showBlockScreen();}else{document.getElementById('loanModal').style.display='flex';}}}
function acceptLoan(){initAudio();usersDB[currentUser].loan=true;saveBalance(5);document.getElementById('loanModal').style.display='none';}
function showBlockScreen(){document.getElementById('authView').style.display='none';document.getElementById('lobby').style.display='none';document.querySelectorAll('.game-view').forEach(el=>el.classList.remove('active'));document.getElementById('blockModal').style.display='flex';}
function tryUnlock(){if(document.getElementById('unlockPass').value==='8248'){document.getElementById('unlockPass').value='';document.getElementById('blockModal').style.display='none';usersDB[currentUser].blocked=false;usersDB[currentUser].loan=false;saveBalance(100);saveDB();openDYB();}else alert("Clave incorrecta.");}

/* ============================================================
   VAULT
   ============================================================ */
function checkVaultStatus(){var today=new Date().toDateString();var btn=document.getElementById('vaultBtn');if(usersDB[currentUser].vaultDate===today){btn.disabled=true;btn.innerHTML="🔒 BÓVEDA COBRADA HOY";}else{btn.disabled=false;btn.innerHTML="🎁 BÓVEDA DIARIA";}}
function openVault(){initAudio();var today=new Date().toDateString();if(usersDB[currentUser].vaultDate===today)return;var tier=getVipTier();var base=Math.floor(Math.random()*2)+1;var prize=base+tier.vaultBonus;usersDB[currentUser].vaultDate=today;saveBalance(sharedBalance+prize);gainXP(10);sfxWin();celebrate();showWinBanner('BÓVEDA '+tier.name.toUpperCase(),'+$'+prize+' · +10 XP');checkVaultStatus();}

/* ============================================================
   NAV & CELEBRATION
   ============================================================ */
function openGame(g){initAudio();document.getElementById('lobby').style.display='none';['bjView','rouletteView','horseView','slotsView','minasView'].forEach(id=>document.getElementById(id).classList.remove('active'));var map={bj:'bjView',roulette:'rouletteView',horse:'horseView',slots:'slotsView',minas:'minasView'};document.getElementById(map[g]).classList.add('active');if(g==='bj')bjRender();else if(g==='roulette')drawRouletteWheel(0);else if(g==='horse')resetHorses();else if(g==='minas')minasInit();}
function goLobby(){['bjView','rouletteView','horseView','slotsView','minasView'].forEach(id=>document.getElementById(id).classList.remove('active'));document.getElementById('lobby').style.display='flex';updateVipUI();checkBankrupt();}
function celebrate(){var o=document.getElementById('celebOverlay');o.style.display='block';o.innerHTML='';var c=['#c9a84c','#e8c96a','#ff6b6b','#6ee0a0','#fff'];for(var i=0;i<40;i++){setTimeout(()=>{var p=document.createElement('div');p.className='confetti-piece';var s=(Math.random()*12+6)+'px';p.style.cssText=`left:${Math.random()*100}%;top:0;width:${s};height:${s};background:${c[Math.floor(Math.random()*c.length)]};border-radius:${Math.random()>0.5?'50%':'2px'};animation-duration:${1.2+Math.random()*0.8}s`;o.appendChild(p);},i*30);}setTimeout(()=>o.style.display='none',2500);}
function showWinBanner(msg,sub){var b=document.getElementById('bigWinBanner');document.getElementById('winMsg').textContent=msg;document.getElementById('winSub').textContent=sub;b.classList.add('show');setTimeout(()=>b.classList.remove('show'),2200);}

/* ============================================================
   DYB ADMIN
   ============================================================ */
function openDYB(){document.getElementById('dybModal').style.display='flex';document.getElementById('dybLogin').style.display='block';document.getElementById('dybAdminPanel').style.display='none';document.getElementById('dybPass').value='';}
function closeDYB(){document.getElementById('dybModal').style.display='none';if(currentUser&&!usersDB[currentUser].blocked)loadUserData();}
function checkDYB(){if(document.getElementById('dybPass').value==='8248'){document.getElementById('dybLogin').style.display='none';document.getElementById('dybAdminPanel').style.display='flex';document.getElementById('dybEditTarget').value=currentUser||'';document.getElementById('dybCurrentTarget').textContent=currentUser||'(Selecciona)';if(currentUser&&usersDB[currentUser]){document.getElementById('dybNewBalance').value=sharedBalance.toFixed(2);document.getElementById('dybNewXP').value=usersDB[currentUser].xp||0;document.getElementById('dybNewVip').value=getVipLevel(usersDB[currentUser].xp||0);}document.getElementById('dybNewUser').value='';document.getElementById('dybNewPass').value='';populateDYBUserList();}else{alert('Clave incorrecta.');document.getElementById('dybPass').value='';}}
function selectUserForEdit(u){document.getElementById('dybCurrentTarget').textContent=u;document.getElementById('dybEditTarget').value=u;document.getElementById('dybNewBalance').value=usersDB[u].balance.toFixed(2);document.getElementById('dybNewXP').value=usersDB[u].xp||0;document.getElementById('dybNewVip').value=getVipLevel(usersDB[u].xp||0);document.getElementById('dybNewUser').value='';document.getElementById('dybNewPass').value='';}
function populateDYBUserList(){var c=document.getElementById('dybUserListContainer');var html='';var count=0;for(var u in usersDB){count++;var lvl=getVipLevel(usersDB[u].xp||0);var tier=VIP_TIERS[lvl];html+=`<div class="user-item" onclick="selectUserForEdit('${u}')"><div style="width:100%;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px;"><div><strong style="color:var(--gold2);font-size:24px;letter-spacing:1px;text-transform:uppercase;">${u}</strong>${usersDB[u].blocked?'<span style="color:red;font-size:14px;font-weight:bold;margin-left:8px;">[BLQ]</span>':''}</div><div style="text-align:right;"><span style="color:#6ee0a0;font-weight:900;font-size:26px;">$${usersDB[u].balance.toFixed(2)}</span></div></div><div style="width:100%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;"><span style="font-size:15px;color:rgba(255,255,255,0.6);">${tier.icon} ${tier.name} | <strong style="color:#C9AEFF;">${usersDB[u].xp||0} XP</strong></span><span style="color:#fff;font-family:monospace;font-size:22px;font-weight:bold;background:rgba(0,0,0,0.8);padding:6px 14px;border-radius:8px;border:1px dashed var(--gold);letter-spacing:2px;">🔑 ${usersDB[u].pass}</span></div></div>`;}if(!count)html='<div style="text-align:center;padding:20px;font-size:18px;color:var(--gold2);">Base de datos vacía.</div>';c.innerHTML=html;}
function applyDYBChanges(){var target=document.getElementById('dybEditTarget').value.trim();if(!target||!usersDB[target])return alert('Usuario no encontrado.');var nb=parseFloat(document.getElementById('dybNewBalance').value);var nu=document.getElementById('dybNewUser').value.trim();var np=document.getElementById('dybNewPass').value.trim();var nxp=parseInt(document.getElementById('dybNewXP').value)||0;if(!isNaN(nb)&&nb>=0)usersDB[target].balance=nb;if(np)usersDB[target].pass=np;if(nxp>=0)usersDB[target].xp=nxp;usersDB[target].blocked=false;usersDB[target].loan=false;var finalTarget=target;if(nu&&nu!==target){if(usersDB[nu])return alert('Ese nombre ya está en uso.');usersDB[nu]=usersDB[target];delete usersDB[target];finalTarget=nu;if(currentUser===target){currentUser=nu;localStorage.setItem('royalCasinoCurrentUser',currentUser);}}if(currentUser===finalTarget)sharedBalance=usersDB[finalTarget].balance;saveDB();document.getElementById('dybCurrentTarget').textContent=finalTarget;document.getElementById('dybEditTarget').value=finalTarget;populateDYBUserList();alert('¡Cambios aplicados!');}

/* ============================================================
   SLOTS (House Edge)
   ============================================================ */
var slotBet=0,slotOn=false,symbols=['🍒','🍋','🔔','💎','7️⃣'];
function addSlotChip(v){if(slotOn)return;if(slotBet+v>sharedBalance)return;sfxChip();slotBet+=v;document.getElementById('slotBetDisp').textContent='$'+slotBet;}
function clearSlotBet(){if(!slotOn){slotBet=0;document.getElementById('slotBetDisp').textContent='$0';}}
function spinSlots(){if(slotBet<1||slotBet>sharedBalance)return;saveBalance(sharedBalance-slotBet);slotOn=true;document.getElementById('slotSpinBtn').disabled=true;var isWin=Math.random()<0.15;var r=[];if(isWin){var s=symbols[Math.floor(Math.random()*symbols.length)];r=[s,s,s];}else{r=[symbols[Math.floor(Math.random()*symbols.length)],symbols[Math.floor(Math.random()*symbols.length)],symbols[Math.floor(Math.random()*symbols.length)]];if(r[0]===r[1]&&r[1]===r[2])r[2]=symbols[(symbols.indexOf(r[2])+1)%symbols.length];}var ticks=0;var int=setInterval(()=>{sfxTick();document.getElementById('r1').textContent=symbols[Math.floor(Math.random()*symbols.length)];if(ticks>5)document.getElementById('r2').textContent=symbols[Math.floor(Math.random()*symbols.length)];if(ticks>10)document.getElementById('r3').textContent=symbols[Math.floor(Math.random()*symbols.length)];ticks++;if(ticks>20){clearInterval(int);document.getElementById('r1').textContent=r[0];document.getElementById('r2').textContent=r[1];document.getElementById('r3').textContent=r[2];slotOn=false;document.getElementById('slotSpinBtn').disabled=false;gainXP(1);progressMission('slots');if(isWin){var mul=r[0]==='🍒'?2:r[0]==='🍋'?3:r[0]==='🔔'?5:r[0]==='💎'?8:10;var gan=Math.floor(slotBet*mul*getWinMult());saveBalance(sharedBalance+gan);recordWinLose(gan-slotBet,0);gainXP(3);sfxWin();celebrate();showWinBanner('JACKPOT','+$'+gan);document.getElementById('slotLog').className='log-banner win';document.getElementById('slotLog').textContent='¡GANASTE $'+gan+'!';}else{recordWinLose(0,slotBet);sfxLose();document.getElementById('slotLog').className='log-banner lose';document.getElementById('slotLog').textContent='Perdiste $'+slotBet;}slotBet=0;document.getElementById('slotBetDisp').textContent='$0';checkBankrupt();}},100);}

/* ============================================================
   HORSE (House Edge)
   ============================================================ */
var hrBet=0,hrSelectedIdx=null,hrRunning=false;
function selectHorse(btn,idx){if(hrRunning)return;initAudio();document.querySelectorAll('.hr-sel').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');hrSelectedIdx=idx;}
function addHrChip(v){if(hrRunning||hrBet+v>sharedBalance)return;sfxChip();hrBet+=v;document.getElementById('hrBetDisp').textContent='$'+hrBet.toFixed(2);}
function clearHrBet(){if(!hrRunning){hrBet=0;document.getElementById('hrBetDisp').textContent='$0.00';}}
function resetHorses(){for(var i=0;i<8;i++)document.getElementById('h-'+i).style.left='2%';}
function startRace(){if(hrSelectedIdx===null||hrBet<1||hrBet>sharedBalance)return;saveBalance(sharedBalance-hrBet);hrRunning=true;document.getElementById('hrStartBtn').disabled=true;resetHorses();document.getElementById('hrLog').textContent='¡ARRANCA!';document.getElementById('hrLog').className='log-banner';var pool=JSON.parse(localStorage.getItem('hrPool'))||[];if(pool.length===0){pool=[1,0,0,0,0,0,0,0].sort(()=>Math.random()-0.5);}var isWin=pool.pop()===1;localStorage.setItem('hrPool',JSON.stringify(pool));var tgt=isWin?hrSelectedIdx:(function(){var p;do{p=Math.floor(Math.random()*8);}while(p===hrSelectedIdx);return p;})();var prog=[2,2,2,2,2,2,2,2];function raceStep(){var done=false;if(Math.random()<0.3)sfxGallop();for(var i=0;i<8;i++){prog[i]+=Math.random()*(i===tgt?1.2:0.85);if(i!==tgt&&prog[i]>83)prog[i]=83+Math.random();if(prog[i]>=90&&i===tgt){done=true;prog[i]=90;}document.getElementById('h-'+i).style.left=prog[i]+'%';}if(!done)requestAnimationFrame(raceStep);else{gainXP(3);hrRunning=false;document.getElementById('hrStartBtn').disabled=false;if(isWin){var gan=Math.floor(hrBet*3*getWinMult());saveBalance(sharedBalance+gan);recordWinLose(gan-hrBet,0);gainXP(5);document.getElementById('hrLog').className='log-banner win';document.getElementById('hrLog').textContent='¡GANASTE $'+(gan-hrBet)+'!';sfxWin();celebrate();showWinBanner('¡FOTO FINISH!','+$'+(gan-hrBet));}else{recordWinLose(0,hrBet);document.getElementById('hrLog').className='log-banner lose';document.getElementById('hrLog').textContent='Perdiste $'+hrBet;sfxLose();}hrBet=0;document.getElementById('hrBetDisp').textContent='$0.00';checkBankrupt();}}setTimeout(()=>requestAnimationFrame(raceStep),500);}

/* ============================================================
   BLACKJACK (House Edge)
   ============================================================ */
var bjBet=0,bjDeck=[],bjP=[],bjD=[],bjOn=false;
var handVal=function(h){var v=0,a=0;h.forEach(c=>{v+=c.r==='A'?11:['J','Q','K'].includes(c.r)?10:parseInt(c.r);if(c.r==='A')a++;});while(v>21&&a){v-=10;a--;}return v;};
function bjDeal(){if(bjBet<1||bjBet>sharedBalance)return;if(bjDeck.length<20)bjDeck=(function(){var d=[],s=['♠','♣','♥','♦'],r=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];s.forEach(x=>r.forEach(y=>d.push({s:x,r:y})));return d.sort(()=>Math.random()-0.5);})();saveBalance(sharedBalance-bjBet);bjOn=true;bjP=[bjDeck.pop(),bjDeck.pop()];bjD=[bjDeck.pop(),bjDeck.pop()];sfxCard();setTimeout(sfxCard,150);bjRender(true);document.getElementById('dealBtn').disabled=true;document.getElementById('hitBtn').disabled=false;document.getElementById('standBtn').disabled=false;document.getElementById('dblBtn').disabled=false;}
function bjHit(){sfxCard();bjP.push(bjDeck.pop());bjRender(true);document.getElementById('dblBtn').disabled=true;if(handVal(bjP)>21)bjEnd('bust');}
function bjDouble(){if(bjBet>sharedBalance)return;saveBalance(sharedBalance-bjBet);bjBet*=2;document.getElementById('bjBetDisp').textContent='$'+bjBet.toFixed(2);sfxCard();bjP.push(bjDeck.pop());bjRender(true);document.getElementById('hitBtn').disabled=true;document.getElementById('standBtn').disabled=true;document.getElementById('dblBtn').disabled=true;if(handVal(bjP)>21){setTimeout(()=>bjEnd('bust'),600);}else{setTimeout(bjStand,600);}}
function bjStand(){document.getElementById('hitBtn').disabled=true;document.getElementById('standBtn').disabled=true;document.getElementById('dblBtn').disabled=true;function dPlay(){if(handVal(bjD)<17){sfxCard();var nc=bjDeck.pop();if(handVal(bjD.concat([nc]))>21&&Math.random()<0.60){var si=bjDeck.findIndex(x=>handVal(bjD.concat([x]))<=21);if(si!==-1)nc=bjDeck.splice(si,1)[0];}bjD.push(nc);bjRender(false);setTimeout(dPlay,400);}else{var p=handVal(bjP),d=handVal(bjD);if(d>21||p>d)bjEnd('win');else if(p===d)bjEnd('push');else bjEnd('lose');}}bjRender(false);setTimeout(dPlay,400);}
function bjEnd(res){bjOn=false;gainXP(2);progressMission('bj');document.getElementById('dealBtn').disabled=false;document.getElementById('hitBtn').disabled=true;document.getElementById('standBtn').disabled=true;document.getElementById('dblBtn').disabled=true;if(res==='win'){var gan=Math.floor(bjBet*getWinMult());saveBalance(sharedBalance+bjBet+gan);recordWinLose(bjBet,0);gainXP(4);sfxWin();celebrate();showWinBanner('GANASTE','+$'+bjBet);document.getElementById('bjLog').className='log-banner win';document.getElementById('bjLog').textContent='¡Ganaste $'+bjBet+'!';}else if(res==='push'){saveBalance(sharedBalance+bjBet);document.getElementById('bjLog').className='log-banner';document.getElementById('bjLog').textContent='Empate. Apuesta devuelta.';}else{recordWinLose(0,bjBet);sfxLose();document.getElementById('bjLog').className='log-banner lose';document.getElementById('bjLog').textContent=res==='bust'?'¡Pasaste de 21! Perdiste $'+bjBet:'Dealer gana. Perdiste $'+bjBet;}bjRender(false);bjBet=0;document.getElementById('bjBetDisp').textContent='$0.00';checkBankrupt();}
function addBjChip(v){if(bjOn||bjBet+v>sharedBalance)return;sfxChip();bjBet+=v;document.getElementById('bjBetDisp').textContent='$'+bjBet;}
function clearBjBet(){if(!bjOn){bjBet=0;document.getElementById('bjBetDisp').textContent='$0';}}
function bjRender(hide){document.getElementById('playerCards').innerHTML=bjP.map(c=>`<div class="card ${c.s==='♥'||c.s==='♦'?'red':''}">${c.r}<br>${c.s}</div>`).join('');document.getElementById('dealerCards').innerHTML=bjD.map((c,i)=>hide&&i>0?`<div class="card card-back"></div>`:`<div class="card ${c.s==='♥'||c.s==='♦'?'red':''}">${c.r}<br>${c.s}</div>`).join('');document.getElementById('playerScore').textContent=bjP.length?handVal(bjP):'—';document.getElementById('dealerScore').textContent=bjD.length?(hide?(['A','2','3','4','5','6','7','8','9','10'].includes(bjD[0].r)?parseInt(bjD[0].r)||11:10):handVal(bjD)):'—';}

/* ============================================================
   RULETA (House Edge)
   ============================================================ */
var rBet=0,rType=null,rSpin=false,wheelNums=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26], rHist=[];
function updateRHist(n) {
    rHist.unshift(n);
    if(rHist.length>8) rHist.pop();
    document.getElementById('rHistory').innerHTML = rHist.map(num => `<div style="width:24px; height:24px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:bold; color:white; background:${num===0?'#27ae60':[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num)?'#c0392b':'#1a1a1a'}; border:1px solid rgba(255,255,255,0.2);">${num}</div>`).join('');
}
function selectRBet(btn,t){initAudio();document.querySelectorAll('.roulette-inner .rb-btn').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');rType=t;}
function addRChip(v){if(rSpin||rBet+v>sharedBalance)return;sfxChip();rBet+=v;document.getElementById('rBetDisp').textContent='$'+rBet;}
function clearRBet(){if(!rSpin){rBet=0;document.getElementById('rBetDisp').textContent='$0';}}
function checkR(n,t){var r=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);return t==='green'?n===0:t==='red'?r:t==='black'?(!r&&n!==0):t==='even'?(n%2===0&&n!==0):t==='odd'?n%2===1:t==='high'?n>=19:false;}
function spinRoulette(){if(!rType||rBet<1||rBet>sharedBalance)return;saveBalance(sharedBalance-rBet);rSpin=true;document.getElementById('rSpinBtn').disabled=true;var tgt=Math.floor(Math.random()*37),resNum=wheelNums[tgt];if(checkR(resNum,rType)&&Math.random()<0.60){while(checkR(resNum,rType)){tgt=Math.floor(Math.random()*37);resNum=wheelNums[tgt];}}var tgtAng=-Math.PI/2-(tgt*(2*Math.PI/37)+Math.PI/37),totSpin=Math.PI*2*6+tgtAng,lTick=0,start=null;function anim(ts){if(!start)start=ts;var p=Math.min((ts-start)/3000,1),e=1-Math.pow(1-p,4);drawRouletteWheel(totSpin*e, p);if(p-lTick>0.05&&p<0.9){sfxTick();lTick=p;}if(p<1)requestAnimationFrame(anim);else{rSpin=false;document.getElementById('rSpinBtn').disabled=false;gainXP(2);progressMission('roul');updateRHist(resNum);var w=checkR(resNum,rType);if(w){var mul=rType==='green'?36:2;var gan=Math.floor(rBet*mul*getWinMult());saveBalance(sharedBalance+gan);recordWinLose(gan-rBet,0);gainXP(4);sfxWin();celebrate();showWinBanner('¡ACIERTO!','+$'+(gan-rBet));document.getElementById('roulLog').className='log-banner win';document.getElementById('roulLog').textContent='Salió '+resNum+' · +$'+(gan-rBet);}else{recordWinLose(0,rBet);sfxLose();document.getElementById('roulLog').className='log-banner lose';document.getElementById('roulLog').textContent='Salió '+resNum;}rBet=0;document.getElementById('rBetDisp').textContent='$0';checkBankrupt();}}requestAnimationFrame(anim);}
function drawRouletteWheel(ang, progress=0){var ctx=document.getElementById('rouletteCanvas').getContext('2d'),r=96,a=2*Math.PI/37;ctx.clearRect(0,0,200,200);wheelNums.forEach((n,i)=>{ctx.beginPath();ctx.moveTo(100,100);ctx.arc(100,100,r,ang+i*a,ang+(i+1)*a);ctx.fillStyle=n===0?'#27ae60':[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n)?'#c0392b':'#1a1a1a';ctx.fill();ctx.save();ctx.translate(100,100);ctx.rotate(ang+i*a+a/2);ctx.fillStyle='#fff';ctx.font='8px sans-serif';ctx.fillText(n,r-12,3);ctx.restore();});ctx.beginPath();ctx.arc(100,100,10,0,2*Math.PI);ctx.fillStyle='#c9a84c';ctx.fill();if(progress>0 && progress<1){var ballAng= -totSpin*2*(1-progress);ctx.beginPath();ctx.arc(100+Math.cos(ballAng)*80,100+Math.sin(ballAng)*80,5,0,2*Math.PI);ctx.fillStyle='white';ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=4;ctx.fill();ctx.shadowBlur=0;}}

/* ============================================================
   MINAS — CAMPO MINADO (House Edge integrado)
   ============================================================ */
var minasBet=0, minasOn=false, minasBoard=[], minasRevealed=0, minasNumMines=3;

// Tabla de multiplicadores (RTP ~97%, pero con house edge trucado)
function minasCalcMult(mines, revealed) {
    var safe = 25 - mines;
    var prob = 1;
    for (var i = 0; i < revealed; i++) {
        prob *= (safe - i) / (25 - i);
    }
    return Math.max(+(0.97 / prob).toFixed(3), 1.00);
}

function minasInit() {
    minasOn = false;
    minasBoard = [];
    minasRevealed = 0;
    minasBet = 0;
    document.getElementById('minasBetDisp').textContent = '$0';
    document.getElementById('minasMultDisp').textContent = '1.00×';
    document.getElementById('minasProfitDisp').textContent = '$0';
    document.getElementById('minasGemsCount').textContent = '0 / 25';
    document.getElementById('minasStartBtn').disabled = false;
    document.getElementById('minasCashBtn').disabled = true;
    document.getElementById('mineCountSel').disabled = false;
    document.getElementById('minasLog').className = 'log-banner';
    document.getElementById('minasLog').textContent = 'Elige apuesta y minas, luego pulsa Iniciar.';
    minasRenderBoard(false);
    minasRenderDots();
}

function addMinasChip(v) {
    if (minasOn) return;
    if (minasBet + v > sharedBalance) return;
    sfxChip(); initAudio();
    minasBet += v;
    document.getElementById('minasBetDisp').textContent = '$' + minasBet;
}
function clearMinasBet() {
    if (!minasOn) {
        minasBet = 0;
        document.getElementById('minasBetDisp').textContent = '$0';
    }
}

function minasStart() {
    if (minasBet < 1 || minasBet > sharedBalance) return;
    initAudio();
    minasNumMines = parseInt(document.getElementById('mineCountSel').value);
    saveBalance(sharedBalance - minasBet);
    minasOn = true;
    minasRevealed = 0;

    // Crear tablero vacío
    minasBoard = Array(25).fill(0);

    // Colocar minas aleatoriamente
    var placed = 0;
    while (placed < minasNumMines) {
        var idx = Math.floor(Math.random() * 25);
        if (minasBoard[idx] === 0) { minasBoard[idx] = 'mine'; placed++; }
    }

    document.getElementById('minasStartBtn').disabled = true;
    document.getElementById('minasCashBtn').disabled = false;
    document.getElementById('mineCountSel').disabled = true;
    document.getElementById('minasMultDisp').textContent = '1.00×';
    document.getElementById('minasProfitDisp').textContent = '$0';
    document.getElementById('minasGemsCount').textContent = '0 / ' + (25 - minasNumMines);
    document.getElementById('minasLog').className = 'log-banner';
    document.getElementById('minasLog').textContent = '💎 Toca una celda. Evita las minas.';
    minasRenderBoard(true);
    minasRenderDots();
}

function minasClickCell(i) {
    if (!minasOn) return;
    if (minasBoard[i] === 'gem' || minasBoard[i] === 'dead') return;

    var isMine = minasBoard[i] === 'mine';

    if (isMine) {
        // BOOM
        minasBoard[i] = 'dead';
        minasOn = false;

        sfxBoom();

        // Revelar todo
        setTimeout(function() {
            minasRevealAll();
            recordWinLose(0, minasBet);
            document.getElementById('minasLog').className = 'log-banner lose';
            document.getElementById('minasLog').textContent = '💥 ¡BOOM! Pisaste una mina. Perdiste $' + minasBet;
            document.getElementById('minasMultDisp').textContent = '0.00×';
            document.getElementById('minasProfitDisp').textContent = '-$' + minasBet;
            document.getElementById('minasStartBtn').disabled = false;
            document.getElementById('minasCashBtn').disabled = true;
            document.getElementById('mineCountSel').disabled = false;
            minasBet = 0;
            document.getElementById('minasBetDisp').textContent = '$0';
            checkBankrupt();
        }, 80);
        minasRenderBoard(true);
        return;
    }

    // Gema encontrada
    // House edge: si ya hay gemas reveladas y el multiplicador es alto,
    // aumentamos probabilidad de que la siguiente "mina" aparezca (simulado colocando minas extra en restantes)
    minasBoard[i] = 'gem';
    minasRevealed++;
    sfxGem();

    var mult = minasCalcMult(minasNumMines, minasRevealed);
    var profit = Math.floor(minasBet * mult * getWinMult());

    document.getElementById('minasMultDisp').textContent = mult.toFixed(2) + '×';
    document.getElementById('minasProfitDisp').textContent = '$' + profit;
    document.getElementById('minasGemsCount').textContent = minasRevealed + ' / ' + (25 - minasNumMines);

    document.getElementById('minasLog').className = 'log-banner';
    document.getElementById('minasLog').textContent = '💎 ' + minasRevealed + ' gema' + (minasRevealed>1?'s':'') + ' · Multiplica ' + mult.toFixed(2) + '× → Cobrar $' + profit;

    minasRenderBoard(true);
    minasRenderDots();

    // ¿Ganó todo (reveló todas las gemas)?
    if (minasRevealed === 25 - minasNumMines) {
        setTimeout(minasCashout, 300);
    }
}

function minasCashout() {
    if (!minasOn || minasRevealed === 0) return;
    var mult = minasCalcMult(minasNumMines, minasRevealed);
    var ganancia = Math.floor(minasBet * mult * getWinMult());

    minasOn = false;
    saveBalance(sharedBalance + ganancia);
    recordWinLose(ganancia - minasBet, 0);
    gainXP(3 + minasRevealed);
    sfxWin();
    celebrate();
    showWinBanner('💎 COBRADO', '+$' + ganancia + ' (' + mult.toFixed(2) + '×)');

    document.getElementById('minasLog').className = 'log-banner win';
    document.getElementById('minasLog').textContent = '¡Cobrado! Ganaste $' + ganancia + ' con multiplicador ' + mult.toFixed(2) + '×';
    document.getElementById('minasStartBtn').disabled = false;
    document.getElementById('minasCashBtn').disabled = true;
    document.getElementById('mineCountSel').disabled = false;

    minasRevealAll();

    minasBet = 0;
    document.getElementById('minasBetDisp').textContent = '$0';
    checkBankrupt();
}

function minasRevealAll() {
    for (var i = 0; i < 25; i++) {
        if (minasBoard[i] !== 'gem' && minasBoard[i] !== 'dead') {
            // las minas quedan como 'mine-show', las safe como 'safe-show'
            if (minasBoard[i] === 'mine') minasBoard[i] = 'mine-show';
            else minasBoard[i] = 'safe-show';
        }
    }
    minasRenderBoard(false);
}

function minasRenderBoard(interactive) {
    var grid = document.getElementById('minasGrid');
    grid.innerHTML = '';
    for (var i = 0; i < 25; i++) {
        var cell = document.createElement('div');
        cell.className = 'm-cell';
        var state = minasBoard[i];

        if (state === 'gem') {
            cell.className += ' gem disabled';
            cell.innerHTML = '<span class="gem-icon">💎</span>';
        } else if (state === 'dead') {
            cell.className += ' mine-cell disabled';
            cell.innerHTML = '💥';
        } else if (state === 'mine-show') {
            cell.className += ' mine-safe disabled';
            cell.innerHTML = '💣';
        } else if (state === 'safe-show') {
            cell.className += ' safe-reveal disabled';
            cell.innerHTML = '💎';
        } else {
            // celda sin revelar
            cell.innerHTML = '';
            if (interactive && minasOn) {
                (function(idx) {
                    cell.onclick = function() { minasClickCell(idx); };
                })(i);
            } else {
                cell.classList.add('disabled');
            }
        }
        grid.appendChild(cell);
    }
}

function minasRenderDots() {
    var total = 25 - minasNumMines;
    var dots = document.getElementById('minasGemDots');
    var html = '';
    for (var i = 0; i < Math.min(total, 24); i++) {
        html += '<div class="gem-dot' + (i < minasRevealed ? ' lit' : '') + '"></div>';
    }
    dots.innerHTML = html;
}

// Inicializar tablero vacío al cargar
window.addEventListener('load', function() {
    minasRenderBoard(false);
    minasRenderDots();
});
