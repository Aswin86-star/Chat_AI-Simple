const messagesEl = document.getElementById('messages');
const inputEl = document.getElementById('input');
const sendBtn = document.getElementById('send');
const micBtn = document.getElementById('micBtn');

let memory = { name: null };

// Helper: render message bubble
function renderMessage(msg){
  const el = document.createElement('div');
  el.className = 'msg ' + (msg.role === 'user' ? 'user' : 'ai');
  el.textContent = msg.text;
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Typing animation
function renderTyping(){
  const el = document.createElement('div'); 
  el.className = 'msg ai';
  const dots = document.createElement('div'); 
  dots.className = 'typing-dots';
  for(let i=0;i<3;i++){ const span=document.createElement('span'); dots.appendChild(span); }
  el.appendChild(dots);
  messagesEl.appendChild(el);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return el;
}

// Safe math evaluation
function safeEvalMath(expr){
  if(!/^[0-9+\-*/().,\s%^ ]+$/.test(expr)) return 'Invalid math';
  try { return new Function('return (' + expr.replace(/\^/g,'**') + ')')(); }
  catch(e){ return 'Error'; }
}

// Mini AI response
async function generateReply(text){
  const t = text.toLowerCase().trim();

  // Remember name
  const nameMatch = text.match(/my name is (\w+)/i);
  if(nameMatch){ memory.name=nameMatch[1]; return `Nice to meet you, ${memory.name}!`; }

  // Math expressions
  if(/^[0-9+\-*/().,\s%^]+$/.test(text)){ return 'Result: '+safeEvalMath(text); }

  // Predefined responses
  if(t.includes('hi')||t.includes('hello')) return memory.name?`Hi ${memory.name}!`:'Hello!';
  if(t.includes('how are you')) return 'I am a bot, I am doing great!';
  if(t.includes('time')) return 'Time: '+new Date().toLocaleTimeString();
  if(t.includes('date')) return 'Date: '+new Date().toLocaleDateString();
  if(t.includes('joke')) return 'Why did the programmer quit? Because he didn’t get arrays.';

  return 'I am a free AI bot. I can chat, solve math, tell time/date, jokes, and remember your name.';
}

// Send message
async function handleSend(){
  const text = inputEl.value.trim();
  if(!text) return;
  renderMessage({role:'user', text});
  inputEl.value = '';

  const typingEl = renderTyping();
  const reply = await generateReply(text);
  typingEl.remove();
  renderMessage({role:'ai', text:reply});
}

// Buttons
sendBtn.addEventListener('click', handleSend);
inputEl.addEventListener('keydown', e => { if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); handleSend(); } });

// Voice input
let recognition = null;
if('webkitSpeechRecognition' in window || 'SpeechRecognition' in window){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang='en-US';
  recognition.interimResults=false;
  recognition.onresult = e => { inputEl.value = e.results[0][0].transcript; handleSend(); };
}
micBtn.addEventListener('click',()=>{ if(recognition) recognition.start(); else alert('Voice not supported'); });

// Welcome message
renderMessage({
  role:'ai',
  text:'Hello! I am Orb AI Free. Ask me anything! Type math, time/date, jokes, or say "my name is ..." to introduce yourself.'
});
