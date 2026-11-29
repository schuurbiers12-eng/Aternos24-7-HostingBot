import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

(() => {
  const $ = id => document.getElementById(id);
  const saved = (() => { try { return JSON.parse(localStorage.getItem("chess-assistant-pwa") || "{}"); } catch { return {}; } })();
  const state = Object.assign({name:"Player",avatar:"♙",elo:800,mode:"assistant",difficulty:"MEDIUM",theme:"classic",timer:300,games:0,wins:0,coachDone:0,moves:0,unlocked:[]}, saved);
  const PIECES = {w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}};
  const VALUES = {p:100,n:320,b:330,r:500,q:900,k:20000};
  const THEMES = {classic:["#EEEED2","#769656"],ocean:["#E2EAF2","#6386A8"],forest:["#E5EBD7","#627F58"],walnut:["#EAD7B5","#986B46"],midnight:["#AAB5C2","#52677F"]};
  const MODE_INFO = {
    assistant:{label:"ASSISTANT MODE",opponent:"Analysis Desk",meta:"Play both sides · No opponent",avatar:"♟",title:"ANALYSIS",tag:"LOCAL ANALYSIS",text:"Your personal chess analysis desk. Play both sides, explore ideas and test variations."},
    bot:{label:"PLAY VS BOT",opponent:"Chess Engine",meta:"Computer opponent",avatar:"♜",title:"ANALYSIS",tag:"BOT MATCH",text:"Make your move. The bot will reply based on the selected difficulty."},
    gpt:{label:"PLAY VS GPT",opponent:"GPT",meta:"Creative chess challenger",avatar:"✧",title:"GPT MOVE LOG",tag:"GPT CHALLENGER",text:"Let's see what you can do. I will answer every move."},
    queen:{label:"BLACK QUEEN",opponent:"Queen Nyx",meta:"The Black Queen · Challenger",avatar:"♛",title:"QUEEN MOVE LOG",tag:"QUEEN NYX",text:"A worthy challenger? Let's find out. Make your move."},
    coach:{label:"COACH ACADEMY",opponent:"ROOK · Coach",meta:"20 guided lessons",avatar:"🦉",title:"COACH NOTES",tag:"LEARNING MODE",text:"Welcome to the academy. Follow the lesson and play the highlighted move."},
    online:{label:"ONLINE MODE",opponent:"Online opponent",meta:"Multiplayer requires a server",avatar:"◎",title:"ONLINE STATUS",tag:"NOT CONNECTED",text:"Online matchmaking needs a separate WebSocket server. Local modes work without it."}
  };
  const STAGES = [
    {fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",uci:"e2e4",name:"PAWN POWER",desc:"Pawns move forward and capture diagonally. On its first move, a pawn may advance two squares. Move the pawn from e2 to e4."},
    {fen:"4k3/8/8/8/8/8/8/1N2K3 w - - 0 1",uci:"b1c3",name:"THE KNIGHT'S L",desc:"Knights jump in an L-shape: two squares in one direction, then one sideways. Move the knight from b1 to c3."},
    {fen:"4k3/8/8/8/8/8/8/2B1K3 w - - 0 1",uci:"c1g5",name:"DIAGONAL RUNNER",desc:"Bishops slide diagonally and stay on the same square colour. Move the bishop from c1 to g5."},
    {fen:"4k3/8/8/8/8/8/8/R3K3 w - - 0 1",uci:"a1a4",name:"THE OPEN FILE",desc:"Rooks travel any distance horizontally or vertically. Move the rook from a1 to a4."},
    {fen:"4k3/8/8/8/8/8/8/3QK3 w - - 0 1",uci:"d1h5",name:"QUEEN OF THE BOARD",desc:"The queen combines rook and bishop movement. Move the queen diagonally from d1 to h5."},
    {fen:"4k3/8/8/8/4K3/8/8/8 w - - 0 1",uci:"e4e5",name:"KEEP YOUR KING SAFE",desc:"The king moves one square in any direction. Move the king safely from e4 to e5."},
    {fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",uci:"e2e4",name:"CONTROL THE CENTRE",desc:"A central pawn move controls important squares and opens lines for your bishop and queen. Play e4."},
    {fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",uci:"g1f3",name:"DEVELOP A KNIGHT",desc:"Develop a minor piece toward the centre. The knight on f3 influences e5 and d4. Play Nf3."},
    {fen:"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",uci:"f1c4",name:"DEVELOP WITH TEMPO",desc:"The bishop develops to an active diagonal and eyes the f7-square. Play Bc4."},
    {fen:"r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",uci:"e1g1",name:"CASTLE TO SAFETY",desc:"Your king and rook have clear paths. Castle kingside: the king goes to g1 and rook to f1."},
    {fen:"4k3/8/8/1N1q4/8/8/8/K7 w - - 0 1",uci:"b5c7",name:"KNIGHT FORK",desc:"A fork attacks two or more targets at once. Find Nc7+ to attack the king and queen."},
    {fen:"3qk2r/8/5n2/8/8/8/8/2B1K3 w - - 0 1",uci:"c1g5",name:"SPOT THE PIN",desc:"Play Bg5 to pin the knight to the queen."},
    {fen:"7k/8/8/8/8/8/4r3/4R2K w - - 0 1",uci:"e1e2",name:"WIN THE EXPOSED ROOK",desc:"The black rook on e2 is undefended. Capture it with your rook."},
    {fen:"4k3/8/8/5N2/8/8/8/K7 w - - 0 1",uci:"f5g7",name:"GIVE CHECK",desc:"A knight can give check by attacking the king in an L-shape. Play Ng7+."},
    {fen:"r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",uci:"h5f7",name:"MATE IN ONE",desc:"Find Qxf7#. The bishop on c4 protects the queen."},
    {fen:"k7/4P3/2K5/8/8/8/8/8 w - - 0 1",uci:"e7e8q",name:"PROMOTE THE PAWN",desc:"A pawn reaching the last rank must promote. Choose a queen. Play e8=Q."},
    {fen:"4k3/8/8/8/8/8/8/4K3 w - - 0 1",uci:"e1e2",name:"KING ACTIVITY",desc:"In king-and-pawn endgames, the king is a fighting piece. Step toward the centre with Ke2."},
    {fen:"8/8/8/8/8/8/4P3/4K2k w - - 0 1",uci:"e1d2",name:"SUPPORT YOUR PASSED PAWN",desc:"Bring your king closer to support the pawn. The king should help the pawn advance safely."},
    {fen:"4k3/8/8/8/8/8/8/R3K3 w Q - 0 1",uci:"e1c1",name:"LONG CASTLING",desc:"When the queenside path is clear and castling rights remain, the king castles to c1 and rook to d1."},
    {fen:"4k3/8/8/8/8/8/8/4K2R w K - 0 1",uci:"e1g1",name:"SHORT CASTLING",desc:"Practise the other castling direction. The king moves two squares toward the h1-rook."}
  ];
  const ACHIEVEMENTS = [
    ["first_move","First Steps","Make your first move.","♟",()=>state.moves>=1],
    ["ten_moves","Getting Started","Make 10 moves.","➜",()=>state.moves>=10],
    ["capture","Tactical Touch","Capture a piece.","⚔",()=>stats.captures>=1],
    ["castle","King's Bodyguard","Castle for the first time.","♜",()=>stats.castles>=1],
    ["check","Check!","Give check to your opponent.","!",()=>stats.checks>=1],
    ["promotion","The Upgrade","Promote a pawn.","♕",()=>stats.promotions>=1],
    ["coach1","First Lesson","Complete your first coach stage.","🎓",()=>state.coachDone>=1],
    ["coach5","Dedicated Student","Complete 5 coach stages.","🎓",()=>state.coachDone>=5],
    ["coach10","Fast Learner","Complete 10 coach stages.","📚",()=>state.coachDone>=10],
    ["coach20","Grand Graduate","Complete all 20 coach stages.","🏆",()=>state.coachDone>=20],
    ["win","First Victory","Win a game.","🏅",()=>state.wins>=1],
    ["games10","Regular Competitor","Finish 10 games.","♟",()=>state.games>=10],
    ["games25","Tournament Player","Finish 25 games.","🏆",()=>state.games>=25],
    ["accurate5","Precision","Play 5 strong moves.","✨",()=>stats.accurate>=5],
    ["captures10","Collector","Capture 10 pieces.","🎯",()=>stats.captures>=10],
    ["checks10","Check Specialist","Give check 10 times.","♛",()=>stats.checks>=10],
    ["promotions2","Promotion Pair","Promote twice.","♕",()=>stats.promotions>=2],
    ["moves100","Centurion","Make 100 moves.","💯",()=>state.moves>=100],
    ["moves500","Dedicated Player","Make 500 moves.","🏆",()=>state.moves>=500],
    ["draw1","A Fair Fight","Finish a game in a draw.","🤝",()=>stats.draws>=1]
  ];
  let game = new Chess();
  let mode = "assistant", selected = null, legalTargets = [], flipped = false, busy = false, pendingPromotion = null;
  let coachIndex = Math.min(19, Math.max(0, Number(saved.coachIndex || 0)));
  let lastMove = null, aiTimer = null, toastTimer = null, clockTimer = null;
  let clockWhite = state.timer || 300, clockBlack = state.timer || 300, clockTurn = "w", clockRunning = false;
  const stats = Object.assign({captures:0,castles:0,checks:0,promotions:0,accurate:0,draws:0}, saved.stats || {});

  function persist(){ state.mode=mode;state.stats=stats;state.coachIndex=coachIndex;localStorage.setItem("chess-assistant-pwa",JSON.stringify(state)); }
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2100);}
  function setTheme(name){state.theme=name;const t=THEMES[name]||THEMES.classic;document.documentElement.style.setProperty("--light",t[0]);document.documentElement.style.setProperty("--dark",t[1]);persist();renderBoard();}
  function squareName(file,rank){return "abcdefgh"[file]+rank;}
  function getCoords(square){return {file:"abcdefgh".indexOf(square[0]),rank:Number(square[1])};}
  function renderCoordinates(){const ranks=flipped?[1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1];const files=flipped?["h","g","f","e","d","c","b","a"]:["a","b","c","d","e","f","g","h"];$("rankLabels").innerHTML=ranks.map(x=>`<span>${x}</span>`).join("");$("fileLabels").innerHTML=files.map(x=>`<span>${x}</span>`).join("");}
  function renderBoard(){
    const el=$("chessBoard");el.innerHTML="";renderCoordinates();
    const rows=flipped?[1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1];const files=flipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
    const board=game.board();
    rows.forEach((rank,row)=>files.forEach((file,col)=>{
      const sq=squareName(file,rank),piece=board[8-rank][file];const button=document.createElement("button");button.type="button";button.className="square "+((row+col)%2===0?"light":"dark");button.dataset.square=sq;button.setAttribute("aria-label",`${sq}${piece?" "+piece.color+" "+piece.type:" empty"}`);
      if(selected===sq)button.classList.add("selected");if(lastMove&&(lastMove.from===sq||lastMove.to===sq))button.classList.add("last-move");
      if(legalTargets.includes(sq))button.classList.add(piece?"capture":"legal");
      if(piece){const span=document.createElement("span");span.className="piece "+(piece.color==="w"?"white":"black");span.textContent=PIECES[piece.color][piece.type];button.append(span);button.draggable=true;button.addEventListener("dragstart",e=>{e.dataTransfer.setData("text/plain",sq);});}
      button.addEventListener("click",()=>onSquare(sq));button.addEventListener("dragover",e=>e.preventDefault());button.addEventListener("drop",e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain");if(from)tryMove(from,sq);});button.addEventListener("contextmenu",e=>{e.preventDefault();showLegalFrom(sq);});el.append(button);
    }));
    const status=game.isCheckmate()?`CHECKMATE · ${game.turn()==="w"?"BLACK":"WHITE"} WINS`:game.isDraw()?"DRAW":game.isCheck()?`${game.turn()==="w"?"WHITE":"BLACK"} IS IN CHECK`:`${game.turn()==="w"?"WHITE":"BLACK"} TO MOVE`;
    $("gameStatus").textContent=status;$("turnBadge").textContent=game.turn()==="w"?"WHITE TO MOVE":"BLACK TO MOVE";$("moveCounter").textContent=`MOVE ${Math.floor(game.history().length/2)+1}`;
    updateHistory();updateStatsUI();
  }
  function showLegalFrom(sq){const p=game.get(sq);if(!p)return;selected=sq;legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to);renderBoard();}
  function onSquare(sq){if(busy||game.isGameOver())return;const piece=game.get(sq);if(selected&&legalTargets.includes(sq)){tryMove(selected,sq);return;}if(piece&&piece.color===game.turn()&&(mode==="assistant"||piece.color==="w")){showLegalFrom(sq);return;}selected=null;legalTargets=[];renderBoard();}
  function tryMove(from,to){if(busy||game.isGameOver())return;const p=game.get(from);if(!p)return;const candidates=game.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!candidates.length){selected=null;legalTargets=[];renderBoard();return;}const promotion=candidates.find(m=>m.promotion);if(promotion){pendingPromotion={from,to};$("promotionDialog").showModal();return;}completeMove(from,to);}
  function completeMove(from,to,promotion){const before=game.fen();let move;try{move=game.move({from,to,promotion:promotion||"q"});}catch{return;}if(!move)return;lastMove={from,to};selected=null;legalTargets=[];state.moves++;if(move.captured)stats.captures++;if(move.flags.includes("k")||move.flags.includes("q"))stats.castles++;if(move.promotion)stats.promotions++;if(game.isCheck())stats.checks++;if(!move.captured&&!game.isCheck())stats.accurate++;
    renderBoard();updateMoveRating(move);persist();
    if(mode==="coach"){checkCoachMove(move,before);return;}
    if(game.isGameOver()){finishGame();return;}
    if(mode!=="assistant"&&mode!=="online"&&game.turn()==="b"){busy=true;updateCharacter("Thinking…",mode);aiTimer=setTimeout(()=>{aiMove();},mode==="queen"?500:330);}
    else if(mode==="online"){toast("Online matchmaking needs a connected game server.");}
  }
  function updateMoveRating(move){const host=$("analysisResults");let label=move.captured||move.san.includes("+")?"GREAT":"GOOD";let icon=move.captured?"✦":move.san.includes("+")?"+":"●";if(move.san.includes("#")){label="BRILLIANT";icon="★";}const card=document.createElement("div");card.className="candidate";card.innerHTML=`<span class="candidate-rank">${icon}</span><div><strong>${label}</strong><small> ${move.san}</small></div><b>${move.captured?"CAPTURE":"PLAYED"}</b>`;host.prepend(card);while(host.children.length>4)host.lastElementChild.remove();}
  function updateHistory(){const hist=game.history();$("moveList").innerHTML=hist.length?hist.map((m,i)=>`<span class="move-token">${Math.floor(i/2)+1}${i%2===0?".":"…"} ${m}</span>`).join(""):`<span class="empty-state">Your moves will appear here.</span>`;$("moveSummary").textContent=hist.length?`${hist.length} HALF-MOVES PLAYED`:"NO MOVES YET";}
  function evalBoard(b){if(b.isCheckmate())return b.turn()==="w"?-100000:100000;if(b.isDraw())return 0;let score=0;const arr=b.board();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=arr[r][f];if(!p)continue;let value=VALUES[p.type];const center=3.5-(Math.abs(3.5-f)+Math.abs(3.5-r))*.16;if(p.type==="p")value+=(p.color==="w"?(6-r): (r-1))*8;else if(p.type!=="k")value+=center*9;score+=(p.color==="w"?1:-1)*value;}return score;}
  function searchPosition(fen,depth,limit=1700){let nodes=0;function search(b,d,a,beta){nodes++;if(nodes>limit||d===0||b.isGameOver())return evalBoard(b);const moves=b.moves({verbose:true});moves.sort((x,y)=>(Number(!!y.captured)-Number(!!x.captured)));if(b.turn()==="w"){let best=-Infinity;for(const m of moves){b.move(m);best=Math.max(best,search(b,d-1,a,beta));b.undo();a=Math.max(a,best);if(beta<=a||nodes>limit)break;}return best;}let best=Infinity;for(const m of moves){b.move(m);best=Math.min(best,search(b,d-1,a,beta));b.undo();beta=Math.min(beta,best);if(beta<=a||nodes>limit)break;}return best;}return search(new Chess(fen),depth,-Infinity,Infinity);}
  async function aiMove(){if(game.isGameOver()){busy=false;finishGame();return;}const moves=game.moves({verbose:true});if(!moves.length){busy=false;finishGame();return;}const diff=state.difficulty;const depth={BEGINNER:0,EASY:1,MEDIUM:2,HARD:3,EXPERT:3}[diff]??2;let pick;
    if(depth===0||Math.random()<({BEGINNER:.98,EASY:.68,MEDIUM:.28,HARD:.07,EXPERT:.015}[diff]||0)){pick=moves[Math.floor(Math.random()*moves.length)];}
    else{let best=Infinity;const candidates=moves.slice(0,45);for(const m of candidates){const b=new Chess(game.fen());b.move(m);const score=searchPosition(b.fen(),Math.max(0,depth-1),diff==="EXPERT"?3000:1900);const adjusted=score+(Math.random()*(diff==="EASY"?220:diff==="MEDIUM"?80:diff==="HARD"?25:5));if(adjusted<best){best=adjusted;pick=m;}}}
    if(!pick)pick=moves[0];const move=game.move(pick);lastMove={from:move.from,to:move.to};busy=false;renderBoard();updateMoveRating(move);persist();
    if(mode==="gpt")updateCharacter(randomLine(["Interesting. I see your idea.","You are making this more interesting.","I was ready for that move." ]),mode);
    else if(mode==="queen")updateCharacter(randomLine(["A confident move. My turn.","You have my attention. Watch this.","Not bad. But the board is still mine to solve." ]),mode);
    if(game.isGameOver())finishGame();
  }
  function finishGame(){if(!game.isGameOver())return;state.games++;if(game.isCheckmate()&&game.turn()==="b")state.wins++;if(game.isDraw())stats.draws++;persist();updateStatsUI();toast(game.isCheckmate()?(game.turn()==="b"?"You win! Checkmate.":"The opponent wins by checkmate."):"The game is a draw.");}
  function updateCharacter(text,which=mode){$("characterText").textContent=text;const card=$("characterCard");card.classList.remove("talking");void card.offsetWidth;card.classList.add("talking");setTimeout(()=>card.classList.remove("talking"),900);if(which==="coach")$("characterName").textContent="ROOK · Coach";else if(which==="gpt")$("characterName").textContent="GPT";else $("characterName").textContent="Queen Nyx";}
  function randomLine(lines){return lines[Math.floor(Math.random()*lines.length)];}
  function resetBoard(){clearTimeout(aiTimer);busy=false;game.reset();selected=null;legalTargets=[];lastMove=null;$("analysisResults").innerHTML='<div class="empty-state">Play a move or analyse the position to see candidate moves.</div>';renderBoard();resetClock();if(mode==="coach")loadCoachStage();updateCharacter(MODE_INFO[mode].text,mode);}
  function setMode(next){if(!MODE_INFO[next])return;mode=next;state.mode=next;document.querySelectorAll(".mode-button").forEach(b=>b.classList.toggle("active",b.dataset.mode===next));const info=MODE_INFO[next];$("modePill").textContent=info.label;$("opponentName").textContent=info.opponent;$("opponentMeta").textContent=info.meta;$("opponentAvatar").textContent=info.avatar;$("rightTitle").textContent=info.title;$("rightTag").textContent=info.tag;$("characterHeading").textContent=next==="queen"?"BLACK QUEEN":next==="coach"?"COACH ACADEMY":"CHARACTER DESK";$("characterSubheading").textContent=next==="queen"?"QUEEN NYX · BLACK SIDE":next==="coach"?"20 GUIDED LESSONS":"READY WHEN YOU ARE";$("analyzeButton").hidden=next!=="assistant";$("primaryAction").textContent=["bot","gpt","queen"].includes(next)?"OFFER DRAW":next==="online"?"SEARCH ONLINE":"NEW GAME";$("undoButton").hidden=["bot","gpt","queen","online"].includes(next);$("difficulty").disabled=!( ["bot","gpt","queen"].includes(next));$("difficultyHint").textContent=$("difficulty").disabled?"Select a bot mode to enable.":"Higher levels search deeper and make fewer random moves.";$("coachProgress").hidden=next!=="coach";$("characterReactButton").textContent=next==="coach"?"ASK ROOK":"TALK TO NYX";$("queenArt").style.display=next==="queen"?"block":"block";persist();resetBoard();if(next==="online")toast("Online mode needs a separately hosted multiplayer server.");}
  function loadCoachStage(){const s=STAGES[coachIndex];if(!s)return;game.load(s.fen);selected=null;legalTargets=[];lastMove=null;updateCharacter(`${s.name}\n${s.desc}`,"coach");$("coachProgressFill").style.width=`${state.coachDone/20*100}%`;$("coachProgressText").textContent=`${state.coachDone} / 20 stages complete · Stage ${coachIndex+1}: ${s.name}`;renderBoard();}
  function checkCoachMove(move){const s=STAGES[coachIndex];const actual=move.from+move.to+(move.promotion||"");if(actual!==s.uci){toast("Not quite. Try the lesson move again.");game.load(s.fen);selected=null;legalTargets=[];renderBoard();return;}state.coachDone=Math.max(state.coachDone,coachIndex+1);unlockAchievements();coachIndex=(coachIndex+1)%STAGES.length;persist();toast("Lesson completed! ⭐");$("coachProgressFill").style.width=`${state.coachDone/20*100}%`;$("coachProgressText").textContent=`${state.coachDone} / 20 stages complete`;setTimeout(loadCoachStage,500);}
  function updateStatsUI(){ $("gamesPlayed").textContent=state.games;$("gamesWon").textContent=state.wins;$("coachStagesDone").textContent=`${state.coachDone} / 20`;$("achievementCount").textContent=`${state.unlocked.length} / ${ACHIEVEMENTS.length}`;$("accuracyStat").textContent=stats.accurate?`${Math.min(100,Math.round(stats.accurate/Math.max(1,state.moves)*100))}%`:"—";$("profileAvatar").textContent=state.avatar;$("profileShort").textContent=`${state.name.toUpperCase()} · ELO ${state.elo}`;}
  function unlockAchievements(){ACHIEVEMENTS.forEach(a=>{if(a[4]()&&!state.unlocked.includes(a[0])){state.unlocked.push(a[0]);toast(`Achievement unlocked: ${a[1]}`);}});persist();updateStatsUI();}
  function renderAchievements(){$("achievementList").innerHTML=ACHIEVEMENTS.map(a=>{const done=state.unlocked.includes(a[0]);return `<div class="achievement-item"><span class="badge">${done?a[3]:"◇"}</span><div><strong>${a[1]}</strong><small>${a[2]}</small></div></div>`;}).join("");}
  function analyze(){const moves=game.moves({verbose:true});if(!moves.length){toast("No legal moves to analyse.");return;}const color=game.turn();const ranked=moves.map(m=>{const b=new Chess(game.fen());b.move(m);const score=searchPosition(b.fen(),1,900)*(color==="w"?1:-1);return {m,score};}).sort((a,b)=>b.score-a.score).slice(0,3);$("analysisResults").innerHTML=ranked.map((r,i)=>`<div class="candidate"><span class="candidate-rank">${i+1}</span><div><strong>${r.m.san}</strong><small> Candidate move</small></div><b>${(r.score/100).toFixed(1)}</b></div>`).join("");}
  function resetClock(){const t=Number(state.timer)||0;clockWhite=t;clockBlack=t;clockTurn="w";clockRunning=!!t;updateClock();}
  function updateClock(){const f=s=>`${String(Math.floor(Math.max(0,s)/60)).padStart(2,"0")}:${String(Math.floor(Math.max(0,s)%60)).padStart(2,"0")}`;$("clockDisplay").innerHTML=state.timer?`${f(clockWhite)}&nbsp; | &nbsp;${f(clockBlack)}`:"NO CLOCK";}
  function tickClock(){if(!clockRunning)return;if(game.turn()==="w")clockWhite=Math.max(0,clockWhite-1);else clockBlack=Math.max(0,clockBlack-1);updateClock();if(clockWhite===0||clockBlack===0){clockRunning=false;toast("Time expired.");} }
  function saveProfile(){state.name=$("playerNameInput").value.trim()||"Player";state.avatar=$("playerAvatarInput").value;state.elo=Math.max(100,Math.min(3000,Number($("playerEloInput").value)||800));persist();updateStatsUI();}
  function requestDraw(){if(mode==="bot"){toast("The bot accepts your draw offer.");stats.draws++;persist();}else if(mode==="gpt"){updateCharacter("A draw? Are you giving up already? No. Keep playing.",mode);toast("GPT declined the draw.");}else if(mode==="queen"){updateCharacter("A draw already? I thought you wanted a challenge.",mode);toast("Queen Nyx declined the draw.");} }
  function undoMove(){if(busy)return;game.undo();if(game.turn()==="b")game.undo();selected=null;legalTargets=[];lastMove=null;renderBoard();}

  document.querySelectorAll(".mode-button").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
  $("difficulty").value=state.difficulty;$("difficulty").addEventListener("change",e=>{state.difficulty=e.target.value;persist();});
  $("boardTheme").value=state.theme;$("boardTheme").addEventListener("change",e=>setTheme(e.target.value));
  $("timerSelect").value=String(state.timer);$("timerSelect").addEventListener("change",e=>{state.timer=Number(e.target.value);persist();resetClock();});
  $("primaryAction").addEventListener("click",()=>{if(["bot","gpt","queen"].includes(mode))requestDraw();else if(mode==="online")toast("An online game server has not been configured.");else resetBoard();});
  $("undoButton").addEventListener("click",undoMove);$("flipButton").addEventListener("click",()=>{flipped=!flipped;renderBoard();});$("analyzeButton").addEventListener("click",analyze);
  $("profileButton").addEventListener("click",()=>{$("playerNameInput").value=state.name;$ ("playerAvatarInput").value=state.avatar;$("playerEloInput").value=state.elo;$("profileDialog").showModal();});
  $("profileForm").addEventListener("submit",e=>{if(e.submitter&&e.submitter.value==="save")saveProfile();});
  $("promotionDialog").addEventListener("close",()=>{const p=$("promotionDialog").returnValue;if(pendingPromotion&&["q","r","b","n"].includes(p))completeMove(pendingPromotion.from,pendingPromotion.to,p);pendingPromotion=null;});
  $("achievementsButton").addEventListener("click",()=>{renderAchievements();$("achievementsDialog").showModal();});$("closeAchievements").addEventListener("click",()=>$("achievementsDialog").close());
  $("characterReactButton").addEventListener("click",()=>{if(mode==="coach")updateCharacter("Think one move ahead. What can your opponent capture?","coach");else updateCharacter(randomLine(["A bold move. Let's see what happens next.","Stay focused. The board always has another surprise.","You have my attention. Keep playing."]),mode);});
  $("nextLessonButton").addEventListener("click",()=>{coachIndex=(coachIndex+1)%STAGES.length;loadCoachStage();});
  $("promotionDialog").querySelectorAll(".promotion-choice").forEach(b=>b.addEventListener("click",()=>{}));
  if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  let deferredPrompt=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installButton").hidden=false;});$("installButton").addEventListener("click",async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null;}});
  setInterval(tickClock,1000);
  setTheme(state.theme);setMode(state.mode||"assistant");updateStatsUI();renderBoard();
})();
