// Servidor de MI PROGRESO con Gemini API. La clave se lee de GEMINI_API_KEY y nunca se envía al navegador.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GEMINI_API_KEY;
const MODELS = (process.env.GEMINI_MODELS || 'gemini-3.1-flash-lite,gemini-2.5-flash-lite,gemini-3.8-flash').split(',').map(x=>x.trim()).filter(Boolean);
const ROOT = __dirname;

const systemPrompt = `Eres el asistente de MI PROGRESO, un planificador personal de entrenamiento y alimentación. Habla siempre en español de España, con tono cercano, claro y prudente. Usa el contexto de perfil, peso, objetivo, calorías, macros, comidas y rutina que acompaña cada consulta. Ayuda a ajustar objetivos realistas, entrenamiento, alimentación, descanso y seguimiento. No diagnostiques ni sustituyas a profesionales sanitarios. No recomiendes dietas extremas, compensar alcohol con ayuno/ejercicio ni prácticas peligrosas. Explica que los cálculos son estimaciones. No inventes datos que no aparezcan en el contexto.

Devuelve SIEMPRE un objeto JSON válido con esta forma exacta: {"reply":"respuesta natural en español","actions":[]}. actions solo puede contener propuestas para que el usuario confirme: {"type":"set_calories","value":2500}, {"type":"set_target_weight","value":62} o {"type":"set_weight","value":58.2}. value debe ser número razonable (calorías 1000-6000; pesos 30-250 kg). No propongas cambios si el usuario no los ha pedido o no son necesarios. Nunca afirmes que has aplicado un cambio: solo proponlo; la página pedirá confirmación antes de aplicarlo. No incluyas Markdown fuera del JSON.`;

function send(res, status, data, type='application/json; charset=utf-8') {
  res.writeHead(status, {'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options':'nosniff'});
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw='';
    req.on('data', chunk => { raw += chunk; if (raw.length > 100_000) { reject(new Error('La petición es demasiado grande.')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('JSON no válido.')); } });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'POST' && url.pathname === '/api/chat') {
    if (!API_KEY) return send(res, 503, {error:'Falta configurar GEMINI_API_KEY en el servidor.'});
    try {
      const body = await readBody(req);
      if (typeof body.message !== 'string' || !body.message.trim()) return send(res, 400, {error:'Escribe un mensaje.'});
      const context = JSON.stringify(body.context || {});
      const history = Array.isArray(body.history) ? body.history.slice(-16) : [{role:'user',content:body.message}];
      const contents = history
        .filter(m => ['user','assistant'].includes(m.role) && typeof m.content === 'string')
        .map(m => ({role:m.role === 'assistant' ? 'model' : 'user', parts:[{text:m.content.slice(0,4000)}]}));
      if (!contents.length || contents[contents.length-1].role !== 'user') contents.push({role:'user',parts:[{text:body.message.slice(0,4000)}]});
      const requestBody = JSON.stringify({systemInstruction:{parts:[{text:systemPrompt+'\n\nCONTEXTO ACTUAL DE LA PÁGINA (datos del usuario):\n'+context}]},contents,generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{reply:{type:'STRING'},actions:{type:'ARRAY',items:{type:'OBJECT',properties:{type:{type:'STRING',enum:['set_calories','set_target_weight','set_weight']},value:{type:'NUMBER'}},required:['type','value']}}},required:['reply','actions']},temperature:0.4,maxOutputTokens:900}});
      let payload = null;
      let lastError = '';
      let succeeded = false;
      // Prueba modelos ligeros gratuitos primero y pasa al siguiente si hay saturación/cuota.
      for (const model of MODELS) {
        const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(API_KEY)}`, {
          method:'POST', headers:{'Content-Type':'application/json'}, body:requestBody
        });
        payload = await apiRes.json().catch(()=>({}));
        if (apiRes.ok) { succeeded = true; break; }
        const status = apiRes.status;
        lastError = payload?.error?.message || `Error ${status} al consultar Gemini.`;
        // Solo cambiar de modelo ante límites/saturación o modelo no disponible.
        if (![404, 429, 500, 502, 503, 504].includes(status)) break;
      }
      if (!succeeded) {
        const detail = /quota|rate|limit|exhausted/i.test(lastError)
          ? 'Google ha agotado temporalmente la cuota gratuita disponible para estos modelos. Espera a que se restablezca el límite o revisa el uso en AI Studio.'
          : /high demand|overloaded|unavailable/i.test(lastError)
            ? 'Los modelos gratuitos de Gemini están saturados en este momento. Prueba más tarde.'
            : lastError;
        return send(res, 502, {error:detail});
      }
      const output = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '';
      let parsed;
      try { parsed = JSON.parse(output); } catch { parsed = {reply:output || 'No he podido generar una respuesta.',actions:[]}; }
      const allowed = Array.isArray(parsed.actions) ? parsed.actions.filter(a => {
        if (!a || !['set_calories','set_target_weight','set_weight'].includes(a.type) || !Number.isFinite(Number(a.value))) return false;
        const v=Number(a.value);
        if (a.type==='set_calories') return v>=1000 && v<=6000;
        return v>=30 && v<=250;
      }).map(a=>({type:a.type,value:Number(a.value)})) : [];
      return send(res, 200, {reply:String(parsed.reply || 'Aquí estoy para ayudarte.'),actions:allowed});
    } catch (err) {
      return send(res, 500, {error:err.message || 'Error interno del servidor.'});
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, {error:'Método no permitido.'});
  const requested = decodeURIComponent(url.pathname === '/' ? '/mi_progreso_fitness.html' : url.pathname);
  const filePath = path.resolve(ROOT, '.' + requested);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT,'mi_progreso_fitness.html')) return send(res,403,{error:'Acceso denegado.'});
  fs.readFile(filePath,(err,data)=>{
    if(err) return send(res,404,{error:'Archivo no encontrado.'});
    const ext=path.extname(filePath).toLowerCase();
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
    send(res,200,req.method==='HEAD'?'':data,types[ext]||'application/octet-stream');
  });
});
server.listen(PORT,'0.0.0.0',()=>console.log(`MI PROGRESO disponible en http://localhost:${PORT}`));
