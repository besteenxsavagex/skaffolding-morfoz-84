
(() => {
(function(){
  var svg=document.getElementById('calcDraw');
  var sLen=document.getElementById('calcLen');
  var sHigh=document.getElementById('calcHigh');
  var oLen=document.getElementById('calcLenOut');
  var oHigh=document.getElementById('calcHighOut');
  var oArea=document.getElementById('calcArea');
  var oFrames=document.getElementById('calcFrames');
  var oLinks=document.getElementById('calcLinks');
  var oDiag=document.getElementById('calcDiag');
  var oFeet=document.getElementById('calcFeet');
  var oAnch=document.getElementById('calcAnch');

  function el(t,a){var e=document.createElementNS('http://www.w3.org/2000/svg',t);for(var k in a)e.setAttribute(k,a[k]);return e}

  function draw(){
    var len=+sLen.value, high=+sHigh.value;
    var bayW=2, tierH=2;
    var bays=Math.max(1,Math.round(len/bayW));
    var tiers=Math.max(1,Math.round(high/tierH));
    var frames=bays*tiers;
    var hLinks=bays*(tiers-1)+tiers;
    var diag=bays*tiers;
    var feet=bays+1;
    var anch=Math.max(2,Math.round(bays*Math.ceil(tiers/2)));
    var area=bays*bayW*tiers*tierH;

    oLen.textContent=len+' м';
    oHigh.textContent=high+' м';
    oArea.textContent=area;
    oFrames.textContent=frames;
    oLinks.textContent=hLinks;
    oDiag.textContent=diag;
    oFeet.textContent=feet;
    oAnch.textContent=anch;

    sLen.style.setProperty('--f',(len/60*100)+'%');
    sHigh.style.setProperty('--f',((high-4)/36*100)+'%');

    var W=720,H=460,pad=40;
    var drawW=W-pad*2, drawH=H-pad*2-30;
    var cw=drawW/bays, ch=drawH/tiers;
    var baseY=H-pad-10;

    var f='';
    /* Building facade */
    f+='<rect x="'+pad+'" y="'+(baseY-drawH-20)+'" width="'+drawW+'" height="'+(drawH+30)+'" rx="2" class="w"/>';
    /* Windows */
    var winCols=Math.min(bays,8), winRows=Math.min(tiers,6);
    var ww=Math.min(cw*.5,28), wh=Math.min(ch*.45,22);
    for(var r=0;r<winRows;r++) for(var c=0;c<winCols;c++){
      var wx=pad+c*(drawW/winCols)+(drawW/winCols-ww)/2;
      var wy=baseY-drawH-10+r*((drawH+10)/winRows)+((drawH+10)/winRows-wh)/2;
      var lit=(r+c)%3===0?'lit':'win';
      f+='<rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" rx="1" class="'+lit+'"/>';
    }

    /* Scaffolding — LRSP frame style */
    var ox=pad-4, oy=baseY;
    /* Vertical frames (standards) */
    for(var c=0;c<=bays;c++){
      var x=ox+c*cw;
      f+='<line x1="'+x+'" y1="'+oy+'" x2="'+x+'" y2="'+(oy-drawH)+'" class="s"/>';
    }
    /* Horizontal ledgers */
    for(var r=0;r<=tiers;r++){
      var y=oy-r*ch;
      f+='<line x1="'+ox+'" y1="'+y+'" x2="'+(ox+bays*cw)+'" y2="'+y+'" class="s"/>';
    }
    /* Diagonal braces (every other bay, alternating direction) */
    for(var r=0;r<tiers;r++){
      for(var c=0;c<bays;c++){
        if((r+c)%2===0) continue;
        var x1=ox+c*cw, y1=oy-r*ch;
        var x2=x1+cw, y2=y1-ch;
        f+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="d"/>';
      }
    }
    /* Couplers at intersections */
    for(var r=0;r<=tiers;r++){
      for(var c=0;c<=bays;c++){
        var x=ox+c*cw, y=oy-r*ch;
        f+='<circle cx="'+x+'" cy="'+y+'" r="3.5" class="clamp"/>';
      }
    }
    /* Planks on working levels */
    for(var r=1;r<=tiers;r++){
      if(r%2===0) continue;
      var y=oy-r*ch;
      f+='<rect x="'+(ox+2)+'" y="'+(y-4)+'" width="'+(bays*cw-4)+'" height="5" rx="1" class="plank"/>';
    }
    /* Base plates / screw jacks */
    for(var c=0;c<=bays;c++){
      var x=ox+c*cw;
      f+='<line x1="'+(x-6)+'" y1="'+(oy+6)+'" x2="'+(x+6)+'" y2="'+(oy+6)+'" class="k"/>';
      f+='<line x1="'+x+'" y1="'+oy+'" x2="'+x+'" y2="'+(oy+8)+'" class="k"/>';
    }
    /* Wall anchors (top and mid) */
    for(var c=0;c<bays;c++){
      var ax=ox+c*cw+cw/2;
      var ay=oy-drawH+ch*.5;
      f+='<line x1="'+ax+'" y1="'+ay+'" x2="'+(ax-12)+'" y2="'+ay+'" class="r" stroke-dasharray="4 3"/>';
      var ay2=oy-drawH*.5;
      f+='<line x1="'+ax+'" y1="'+ay2+'" x2="'+(ax-12)+'" y2="'+ay2+'" class="r" stroke-dasharray="4 3"/>';
    }
    /* Dimension labels */
    f+='<text x="'+(W/2)+'" y="'+(H-6)+'" class="dim">'+len+' м</text>';
    f+='<text x="14" y="'+(H/2)+'" class="dim" transform="rotate(-90,14,'+(H/2)+')">'+high+' м</text>';
    /* Bay dimension */
    if(bays<=10){
      for(var c=0;c<bays;c++){
        var mx=ox+c*cw+cw/2;
        f+='<text x="'+mx+'" y="'+(baseY+22)+'" class="dim">2м</text>';
      }
    }

    svg.innerHTML=f;
  }

  sLen.addEventListener('input',draw);
  sHigh.addEventListener('input',draw);
  draw();

  /* FX effects */
  if(typeof FX!=='undefined'){
    FX.aurora('#calculator',['#0e1215','#1e252e','#E85D04']);
    FX.magnet('#calculator .btn');
  }
})();
})();
