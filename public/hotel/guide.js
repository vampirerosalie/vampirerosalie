export const hotels = ['The Black Cat Hotel','The Midnight Manor','The Crooked Castle','The Sleeping Dragon','The Haunted Teapot','The Moonlight Inn','The Velvet Coffin','The Grumpy Owl','The Enchanted Pumpkin','The Secret Attic'];
export const monsters = {
  pillow:['The Pillow Eater',"Destroy the hotel's pillows. The hotel loses $100."],
  pickpocket:['The Pickpocket','Steal up to $50 from another hotel.'],
  goblin:['The Review Goblin','Give the hotel a terrible review. It loses one star.'],
  chicken:['The Chicken King',"Reduce the next night’s room rate by $25 per guest."],
  witch:['The Greedy Witch','Steal one unused item from the hotel.'],
  dragon:['The Hungry Dragon','The hotel pays up to $75. You receive up to $25.']
};
export const items = {
  shield:['Magic Shield',75,"Block the incoming monster’s special damage this investigation."],
  clue:['Extra Clue',50,'Open a sealed hint about this investigation.'],
  dog:['Detective Dog',120,'Confirm one genuine guest.'],
  rescue:['Detective Dog',0,'A complimentary visit for this night. Confirm one genuine guest.']
};
const midnightLines={
  pillow:'The Pillow Eater has eaten every pillow in the hotel!',
  pickpocket:'A tiny ghost has escaped with the hotel’s money!',
  goblin:'The Review Goblin has complained about absolutely everything!',
  chicken:'A hundred chickens have taken over the hotel lobby!',
  witch:'The Greedy Witch has disappeared with a magical item!',
  dragon:'The Hungry Dragon has eaten the curtains and half the furniture!'
};
export function revealLine(row){
  if(!row.admitted)return row.correct?'The monster is safely inside the manager’s enchanted suitcase.':'The disguised visitor stayed outside.';
  if(row.shielded)return 'The Magic Shield turned the monster’s trick aside!';
  if(row.monster==='witch' && !row.ledger?.effect?.startsWith('One unused'))return 'The Greedy Witch left with an empty handbag.';
  if(row.monster==='pickpocket' && !row.ledger?.damage)return 'The Pickpocket found an empty cash drawer.';
  return midnightLines[row.monster]||'';
}
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const two = value => String(value).padStart(2,'0');
export const money = value => '$' + Number(value || 0).toLocaleString('en-MY');
export const art = file => '/hotel/art/' + file + '.webp';
export const hotelName = id => hotels[Number(id)-1] || 'Guest hotel';
export function artwork(file, alt='', cls='') {
  return '<img class="'+esc(cls)+'" src="'+art(file)+'" alt="'+esc(alt)+'" decoding="async">';
}
export function portrait(g) {
  const file=String(g.portrait || '').split('/').pop().replace(/\.webp$/i,'');
  return artwork(file,g.name,'portrait');
}
