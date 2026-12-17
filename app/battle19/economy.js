export const PRICES = Object.freeze({shield:75,clue:50,dog:120});
export const MONSTERS = ['pillow','pickpocket','goblin','chicken','witch','dragon'];
export function shuffle(values, random) {
  const out = [...values];
  for (let i=out.length-1;i>0;i--) {
    const j = random(i+1);
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}
export function initHotel(player, hotelId) {
  Object.assign(player,{hotelId,money:500,owed:0,reputation:5,inventory:['clue'],usedNight:0,rescueNight:0,penaltyNight:0,
    consecutiveMisses:0,correct:0,successful:0,caught:0});
}
export function money(player, delta) {
  // Reversing an old paid mark after purchases can leave an outstanding adjustment.
  // Settle it against later income, so repeated accept/undo can never finance extra items.
  const net=player.money-player.owed+delta;
  player.money=Math.max(0,net);
  player.owed=Math.max(0,-net);
}
export function eligible(attacker,target,c,hasLaterBatch) {
  return MONSTERS.filter(m => {
    if (m==='goblin') return target.reputation>1 && hasLaterBatch;
    if (m==='chicken') return c.nightNumber<10 && target.penaltyNight!==c.nightNumber+1;
    if (m==='witch') return target.inventory.length>0 && attacker.inventory.length<2;
    return true;
  });
}
export function rankTeams(players) {
  const metrics = p => [p.money,p.reputation,p.correct,p.successful];
  const sorted = [...players].sort((a,b) => {
    const other=metrics(b), here=metrics(a);
    for(let i=0;i<here.length;i++) if(other[i]!==here[i]) return other[i]-here[i];
    return 0;
  });
  let rank=0, previous='';
  return sorted.map((player,i) => {
    const score=metrics(player).join('|');
    if(score!==previous) rank=i+1;
    previous=score;
    return {player,rank};
  });
}
export function settle(room,c,random) {
  if(room.history[c.caseId]) return;
  const players=room.players, batch=room.active, night=c.nightNumber;
  const result={caseId:c.caseId,night,batch:c.batchNumber,rows:{},assignments:{...batch.assignments},bulk:null};
  const indexes=Object.fromEntries(players.map(p=>[p.id,p]));
  const incoming=Object.fromEntries(Object.entries(batch.assignments).map(([sender,target])=>[target,sender]));
  for(const player of players) {
    const id=player.id, entry=batch.entries[id], attackerId=incoming[id], attack=batch.entries[attackerId];
    const falseGuests=c.privateAnswerKey.impostors;
    const playerGuestId=entry.playerGuestId, wildGuestId=falseGuests.find(g=>g!==playerGuestId)||null;
    const admitted=entry.keys.includes(playerGuestId);
    const genuine=entry.keys.filter(g=>!falseGuests.includes(g)).length;
    const correct=entry.keys.length===2 && genuine===2;
    const catches=entry.keys.length===2 ? falseGuests.filter(g=>!entry.keys.includes(g)).length : 0;
    const infiltrated=batch.entries[batch.assignments[id]];
    const successful=!entry.automatic && infiltrated.keys.includes(infiltrated.playerGuestId);
    const price=25*(entry.openingStars+1)-(entry.ratePenalty?25:0);
    const ledger={opening:player.money,atArrival:entry.openingMoney,priorAdjustment:player.owed,income:genuine*price,
      investigation:correct?100:0,infiltration:successful?100:0,damage:0,transfer:0,writing:0,starsBefore:entry.openingStars,
      rate:price,genuine,effect:'',closing:0};
    result.rows[id]={keys:[...entry.keys],writing:entry.writing,submitted:entry.submitted,decision:'pending',
      correct,catches,successful,attackerId,monster:attack.monster,automatic:attack.automatic,playerGuestId,wildGuestId,
      admitted,shielded:entry.shield && admitted,ledger};
  }
  // Apply local credits first. Each defender receives exactly one attack. All attack
  // debits and inventory eligibility use the same snapshot; cross-hotel gains land last.
  const inventories={},claims=[];
  for(const player of players) {
    const row=result.rows[player.id], l=row.ledger;
    inventories[player.id]=[...player.inventory];
    money(player,l.income+l.investigation+l.infiltration);
    player.correct+=Number(row.correct);
    player.successful+=Number(row.successful);
    player.caught+=row.catches;
  }
  for(const player of players) {
    const row=result.rows[player.id], l=row.ledger;
    if(row.correct) player.reputation=Math.min(5,player.reputation+1);
    if(row.admitted && !row.shielded) {
      const attacker=indexes[row.attackerId], m=row.monster;
      if(m==='pillow' || m==='pickpocket' || m==='dragon') {
        const cap={pillow:100,pickpocket:50,dragon:75}[m];
        const paid=Math.min(cap,player.money);
        l.damage=-paid;
        money(player,-paid);
        if(!row.automatic && m!=='pillow') result.rows[attacker.id].ledger.transfer+=Math.min(paid,m==='dragon'?25:50);
      } else if(m==='goblin') {
        player.reputation=Math.max(1,player.reputation-1);l.effect='One reputation star lost.';
      } else if(m==='chicken') {
        player.penaltyNight=night+1;l.effect='Room rate reduced by $25 next night.';
      } else if(m==='witch') {
        const items=inventories[player.id];
        if(items.length && inventories[attacker.id].length<2) {
          const index=random(items.length), item=items[index];
          player.inventory.splice(index,1);
          if(!row.automatic) claims.push({attacker,item});
          l.effect='One unused '+item+' taken.';
        } else l.effect='No eligible item could be taken.';
      }
    } else if(row.shielded) l.effect='Magic Shield blocked the special effect.';
    l.starsAfter=player.reputation;
  }
  for(const {attacker,item} of claims) attacker.inventory.push(item);
  for(const player of players) {
    const l=result.rows[player.id].ledger;
    money(player,l.transfer);
    l.closing=player.money;
    l.outstanding=player.owed;
  }
  room.history[c.caseId]=result;
}
