(function(){
  var form = document.getElementById('add-form');
  if(!form) return;

  var panes = {
    single: form.querySelector('.pane-single'),
    bulk:   form.querySelector('.pane-bulk')
  };

  /* Only the visible pane is submitted and validated. Disabled fields skip
     constraint validation, so switching tabs can never block a submit. */
  function syncMode(){
    var mode = form.querySelector('.mode-input:checked').value;
    Object.keys(panes).forEach(function(key){
      var on = (key === mode);
      panes[key].querySelectorAll('input,textarea').forEach(function(el){
        el.disabled = !on;
        if(el.dataset.req) el.required = on;
      });
    });
    form.noValidate = false;
  }
  form.querySelectorAll('.mode-input').forEach(function(r){
    r.addEventListener('change', syncMode);
  });
  syncMode();

  form.querySelectorAll('[data-upper]').forEach(function(el){
    el.addEventListener('input', function(){
      var pos = el.selectionStart;
      el.value = el.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
      el.setSelectionRange(pos, pos);
    });
  });

  var ta = document.getElementById('asin_list');
  var readout = document.getElementById('readout');
  var VALID = /^[A-Z0-9]{10}$/;

  function parse(raw){
    var tokens = raw.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
    var seen = Object.create(null), ok = [], dupes = 0, bad = [];
    tokens.forEach(function(t){
      if(!VALID.test(t)){ if(bad.indexOf(t) === -1) bad.push(t); return; }
      if(seen[t]){ dupes++; return; }
      seen[t] = 1; ok.push(t);
    });
    return {ok:ok, dupes:dupes, bad:bad};
  }

  function pill(text, cls){
    return '<span class="pill' + (cls ? ' ' + cls : '') + '">' + text + '</span>';
  }

  function render(){
    var raw = ta.value.trim();
    if(!raw){ readout.hidden = true; readout.innerHTML = ''; return; }

    var r = parse(raw), html = '';
    html += pill(r.ok.length + (r.ok.length === 1 ? ' valid ASIN' : ' valid ASINs'),
                 r.ok.length ? 'pill-ok' : '');
    if(r.dupes) html += pill(r.dupes + ' duplicate' + (r.dupes === 1 ? '' : 's') + ' skipped', 'pill-hot');
    if(r.bad.length){
      html += pill(r.bad.length + ' unrecognised', 'pill-off');
      html += '<p class="bad-list">Not 10 characters: ' +
              r.bad.slice(0,12).map(function(b){
                return b.replace(/&/g,'&amp;').replace(/</g,'&lt;');
              }).join(', ') +
              (r.bad.length > 12 ? ', +' + (r.bad.length - 12) + ' more' : '') + '</p>';
    }
    readout.innerHTML = html;
    readout.hidden = false;
  }

  if(ta){ ta.addEventListener('input', render); render(); }

  form.addEventListener('reset', function(){
    setTimeout(function(){ syncMode(); render(); }, 0);
  });
})();
