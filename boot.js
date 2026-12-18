/* Arranque: la app vive dentro del APK (abre sin internet) y, cuando hay señal,
   se trae sola la versión nueva del sitio para la próxima vez que la abras. */
(function(){
  var KEY='bb-ota', SRC='https://boxscore-baseball.vercel.app', BUILD='b200b7a05a67';
  var host=location.hostname;
  var local=location.protocol==='file:'||host==='localhost'||host==='127.0.0.1'||host==='[::1]'||host==='::1';
  var native=host==='localhost';
  var get=function(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
  var put=function(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  var o=get(), used=false;

  if(native&&o&&o.code&&o.base===BUILD&&o.state!=='bad'){
    if(o.state==='trying'){
      /* la vez pasada esa versión no llegó a arrancar: la descartamos */
      put({build:o.build,base:BUILD,state:'bad'});o=null;
    }else{
      try{
        put({build:o.build,base:BUILD,code:o.code,state:o.state==='ok'?'ok':'trying'});
        /* se define antes de correr: la app lo llama en cuanto arranca bien */
        window.__otaOk=function(){var c=get();if(c&&c.state==='trying'){c.state='ok';put(c)}};
        var s=document.createElement('script');s.textContent=o.code;document.head.appendChild(s);used=true;
      }catch(e){used=false;try{delete window.__otaOk}catch(x){}}
    }
  }
  if(!used){var t=document.createElement('script');t.src='app.js';document.head.appendChild(t)}

  if(!local&&location.protocol.indexOf('http')===0&&'serviceWorker' in navigator)
    addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});

  if(native)setTimeout(function(){
    if(!navigator.onLine)return;
    var cur=(o&&o.code&&o.base===BUILD&&o.state!=='bad')?o.build:BUILD;
    fetch(SRC+'/build.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      if(!j||!j.build||j.build===cur)return;
      var bad=get();if(bad&&bad.state==='bad'&&bad.build===j.build)return;
      return fetch(SRC+'/app.js?b='+j.build,{cache:'no-store'}).then(function(r){return r.text()}).then(function(code){
        if(!code||code.length<20000||code.indexOf('Boxscore')<0)return;
        put({build:j.build,base:BUILD,code:code,state:'pending'});
      });
    }).catch(function(){});
  },5000);
})();
