/*
 * RBC27 high-school field art (offline Exhibition and Career). Owns school initials, pixel lettering and atlas decoration.
 * Uses the field switcher's shared bowl geometry, atlas upload and pack loader.
 * Reads the shared high-school field replacement CSV by stable team UID.
 */
(function(root){
  'use strict';
  if(!root || root.RBC27HighSchoolFields)return;
  var LOGO_FONT='RBC27BaseballClub', ENDZONE_FONT='RBC27Colleges';
  var LOGO_STYLE=Object.freeze({family:LOGO_FONT,pixel:2,ss:4,threshold:112});
  var ENDZONE_STYLE=Object.freeze({family:ENDZONE_FONT,pixel:1,ss:6,threshold:88});
  var fontPromises=Object.create(null);
  var replacementPromise=null;
  // The first two CSV columns are machine keys (UID and relative atlas or standalone tile path).
  // Remaining columns are descriptive metadata only; keep paths comma-free.
  function parseReplacements(text){
    var lines=String(text||'').replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    var header=lines.shift().split(',');
    if(header[0].trim()!=='uid'||(header[1]||'').trim()!=='file')throw new Error('Invalid high-school fields CSV header');
    var map=new Map();
    lines.forEach(function(line){
      var row=line.split(','),uid=(row[0]||'').trim(),file=(row[1]||'').trim();
      if(/^\d+$/.test(uid)&&(/^highschool\/[a-z]{2}\/[^/\\,]+\.(?:png|webp|jpg|jpeg)$/i.test(file)||/^tiles\/(?:High School\/[A-Z]{2}\/)?[A-Za-z0-9][A-Za-z0-9 _().-]*\.png$/i.test(file))&&!map.has(uid))map.set(uid,file);
    });
    return map;
  }
  function replacement(team){
    if(!team)return Promise.resolve(null);
    if(!replacementPromise){
      replacementPromise=Promise.resolve().then(function(){
        return root.fetch('html5game/v2/highschools/fields.csv');
      }).then(function(response){
        if(!response.ok)throw new Error('High-school fields CSV unavailable');
        return response.text();
      }).then(parseReplacements).catch(function(error){
        replacementPromise=null;
        console.warn('[Field] High-school replacements unavailable; using generated fields',error);
        return new Map();
      });
    }
    return replacementPromise.then(function(map){return map.get(String(team.uid))||null;});
  }
  function loadFace(name,path){
    if(!fontPromises[name]){
      fontPromises[name]=Promise.resolve().then(function(){
        var face=new root.FontFace(name,'url("'+path+'")');
        return face.load().then(function(loaded){root.document.fonts.add(loaded);return loaded;});
      }).catch(function(e){delete fontPromises[name];throw e;});
    }
    return fontPromises[name];
  }
  function ready(){
    return Promise.all([
      loadFace(LOGO_FONT,'html5game/BaseballClubSolid-E4X69.ttf'),
      loadFace(ENDZONE_FONT,'html5game/colleges.ttf')
    ]);
  }
  function clean(s){return String(s||'').trim().replace(/\s+/g,' ');}
  function initials(name){
    var words=clean(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/\b(?:high[\s-]+school|senior[\s-]+high|junior[\s-]+high|high[\s-]+sch(?:ool)?|h\.?\s*s\.?(?=\s|$))\b/gi,' ')
      .replace(/['’]/g,'').match(/[A-Za-z0-9]+/g)||[];
    var skip=new Set(['HIGH','SCHOOL','HS','THE','OF','AND','CAMPUS']);
    var letters=words.filter(function(w){return !skip.has(w.toUpperCase());}).map(function(w){return w[0].toUpperCase();});
    return letters.join('')||'HS';
  }
  function color(s,fallback){
    var v=String(s||'').replace(/^#/,'').toUpperCase();
    return /^[0-9A-F]{6}$/.test(v)?'#'+v:fallback;
  }
  function palette(team){
    var primary=color(team.primary,'#0B3069'), secondary=color(team.secondary,'#FFFFFF');
    return {primary:primary,secondary:secondary,endzoneOutline:secondary==='#FFFFFF'?null:secondary};
  }
  function signature(team){
    return JSON.stringify([team.uid,team.name,team.mascot,team.primary,team.secondary]);
  }
  function canvas(w,h){
    var c=root.document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  // Separable 5-tap Gaussian on a supersampled alpha mask; no Canvas filter
  // dependency (older mobile WebViews may not support ctx.filter).
  function blurAlpha(rgba,w,h){
    var k=[1,4,6,4,1], tmp=new Uint8Array(w*h), out=new Uint8Array(w*h);
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var sum=0;
      for(var i=-2;i<=2;i++)if(x+i>=0 && x+i<w)sum+=rgba[(y*w+x+i)*4+3]*k[i+2];
      tmp[y*w+x]=Math.round(sum/16);
    }
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var sum=0;
      for(var i=-2;i<=2;i++)if(y+i>=0 && y+i<h)sum+=tmp[(y+i)*w+x]*k[i+2];
      out[y*w+x]=Math.round(sum/16);
    }
    return out;
  }
  // Average the blurred coverage in each mosaic cell, then threshold to
  // opaque/transparent. The result has no antialiased edge pixels.
  function mosaicMask(alpha,w,h,cell,threshold){
    var cols=Math.floor(w/cell),rows=Math.floor(h/cell),mask=new Uint8Array(cols*rows);
    for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
      var sum=0;
      for(var j=0;j<cell;j++)for(var i=0;i<cell;i++)sum+=alpha[(y*cell+j)*w+x*cell+i];
      mask[y*cols+x]=sum>=threshold*cell*cell?1:0;
    }
    return {mask:mask,cols:cols,rows:rows};
  }
  function rgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}
  function inkMask(ctx,grid,pixel,fill,outline){
    var w=grid.cols*pixel,h=grid.rows*pixel,im=ctx.createImageData(w,h),data=im.data;
    var a=rgb(fill),b=outline?rgb(outline):null;
    for(var y=0;y<grid.rows;y++)for(var x=0;x<grid.cols;x++){
      var ink=grid.mask[y*grid.cols+x]?a:null;
      if(!ink && b){
        for(var dy=-1;dy<=1 && !ink;dy++)for(var dx=-1;dx<=1;dx++){
          var nx=x+dx,ny=y+dy;
          if(nx>=0&&nx<grid.cols&&ny>=0&&ny<grid.rows&&grid.mask[ny*grid.cols+nx]){ink=b;break;}
        }
      }
      if(!ink)continue;
      for(var j=0;j<pixel;j++)for(var i=0;i<pixel;i++){
        var p=((y*pixel+j)*w+x*pixel+i)*4;
        data[p]=ink[0];data[p+1]=ink[1];data[p+2]=ink[2];data[p+3]=255;
      }
    }
    ctx.putImageData(im,0,0);
  }
  function metrics(ctx,text){
    var m=ctx.measureText(text);
    var left=Number.isFinite(m.actualBoundingBoxLeft)?m.actualBoundingBoxLeft:0;
    var right=Number.isFinite(m.actualBoundingBoxRight)?m.actualBoundingBoxRight:m.width;
    var ascent=Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:80;
    var descent=Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:20;
    return {text:text,left:left,width:Math.max(1,left+right),ascent:ascent,height:Math.max(1,ascent+descent)};
  }
  function plan(ctx,text,w,h,wrap){
    function candidate(lines){
      var ms=lines.map(function(l){return metrics(ctx,l);});
      var gap=12, width=Math.max.apply(null,ms.map(function(m){return m.width;}));
      var height=ms.reduce(function(n,m){return n+m.height;},0)+gap*(ms.length-1);
      var scale=Math.min(w/width,h/height);
      return {lines:ms,gap:gap,height:height,scale:scale};
    }
    var best=candidate([text]);
    if(wrap){
      var words=text.split(' '),single=best;
      for(var i=1;i<words.length;i++){
        var next=candidate([words.slice(0,i).join(' '),words.slice(i).join(' ')]);
        // Prefer the traditional single line unless wrapping improves size.
        if(next.scale>single.scale*1.25 && next.scale>best.scale)best=next;
      }
    }
    return best;
  }
  function lettering(text,w,h,fill,outline,wrap,style){
    style=style||LOGO_STYLE;
    text=clean(text).toUpperCase();
    if(!text)return null;
    // Endzones use finer one-pixel cells to retain the thin collegiate strokes.
    var pixel=style.pixel, ss=style.ss, cols=Math.floor(w/pixel),rows=Math.floor(h/pixel);
    w=cols*pixel;h=rows*pixel;
    var src=canvas(w*ss,h*ss),ctx=src.getContext('2d',{willReadFrequently:true});
    ctx.font='100px "'+style.family+'","'+LOGO_FONT+'"';ctx.textAlign='left';ctx.textBaseline='alphabetic';
    var lean=style.slant||0,p=plan(ctx,text,(w-8-lean*h*0.6)*ss,(h-8)*ss,wrap),scale=p.scale;
    // Schools paint a long name tall and narrow: one line may grow up the end zone.
    var tall=style.tall&&p.lines.length===1?Math.max(1,Math.min(style.tall,(h-8)*ss/(p.height*scale))):1;
    var top=(src.height-p.height*scale*tall)/2;
    ctx.fillStyle='#FFFFFF';
    for(var i=0;i<p.lines.length;i++){
      var m=p.lines[i],x=(src.width-m.width*scale)/2;
      ctx.save();ctx.translate(x+m.left*scale,top+m.ascent*scale*tall);
      if(lean)ctx.transform(1,0,-lean,1,-lean*m.height*scale*tall/2,0);
      ctx.scale(scale,scale*tall);ctx.fillText(m.text,0,0);ctx.restore();
      top+=(m.height+p.gap)*scale;
    }
    var alpha=blurAlpha(ctx.getImageData(0,0,src.width,src.height).data,src.width,src.height);
    var grid=mosaicMask(alpha,src.width,src.height,pixel*ss,style.threshold);
    var dst=canvas(w,h);inkMask(dst.getContext('2d'),grid,pixel,fill,outline);
    src.width=src.height=1;
    return dst;
  }
  function rotated(ctx,rect,art,direction){
    if(!art)return;
    ctx.save();
    ctx.beginPath();ctx.rect(rect.x,rect.y,rect.w,rect.h);ctx.clip();
    ctx.translate(Math.round(rect.x+rect.w/2),Math.round(rect.y+rect.h/2));
    ctx.rotate(direction*Math.PI/2);
    ctx.drawImage(art,-art.width/2,-art.height/2);
    ctx.restore();
  }
  // Shared initials and pixel lettering, with distinct field and broadcast palettes.
  function midfieldLogo(team){
    var club=root.RL27OT7&&root.RL27OT7.logo&&root.RL27OT7.logo(team.uid); if(club)return club;
    var p=palette(team);
    return lettering(team.badge||initials(team.name),92,53,p.primary,p.secondary,false);
  }
  // Menus use the exact same canvas as midfield; no second artwork style.
  var menuLogos=new Map(), menuFontReady=false, menuFontLoading=false;
  function menuLogoUrl(team){
    if(!team||!team.name)return null;
    if(!menuFontReady){
      if(!menuFontLoading){
        menuFontLoading=true;
        ready().then(function(){menuFontReady=true;},function(){menuFontLoading=false;});
      }
      return null;
    }
    var key=signature(team), hit=menuLogos.get(key);
    if(hit){menuLogos.delete(key);menuLogos.set(key,hit);return hit;}
    var url=midfieldLogo(team).toDataURL('image/png');
    menuLogos.set(key,url);
    if(menuLogos.size>180)menuLogos.delete(menuLogos.keys().next().value);
    return url;
  }
  function menuReady(){return ready().then(function(){menuFontReady=true;});}
  function scorebugLogo(team){
    var club=root.RL27OT7&&root.RL27OT7.logo&&root.RL27OT7.logo(team.uid); if(club)return club;
    var p=palette(team);
    return lettering(team.badge||initials(team.name),92,53,p.secondary,null,false);
  }
  function endzoneLettering(text,w,h,fill,outline){
    return lettering(text,w,h,fill,outline,true,ENDZONE_STYLE);
  }
  // The same end zone letters for the college fields (rl27-endzones.js, rl27-bowls.js). Null until the font is in.
  function block(text,w,h,fill,outline,slant){
    if(!root.document.fonts || !root.document.fonts.check('20px "'+ENDZONE_FONT+'"'))return null;
    text=String(text||'').replace(/\s*\([^)]*\)/g,'');
    return lettering(text,w,h,fill,outline||null,text.trim().length>14,Object.assign({},ENDZONE_STYLE,{tall:1.9,slant:slant?0.24:0}));
  }
  // Schools that share a team are listed together: the first one hosts.
  function hostName(name){
    var full=clean(name), first=clean(full.replace(/\s*[\[(][^\])]*[\])]?/g,'').split('/')[0]);
    return first||full;
  }
  // The stock turf has the old game's marks at midfield and on the 25s. Cover them with the same columns of clean grass.
  function wipe(ctx,row,left,mid){
    var x=left-51;
    function copy(cx,w,from,to,h){ctx.drawImage(ctx.canvas,x+cx-w/2,row+from,w,h,x+cx-w/2,row+to,w,h);}
    if(mid){copy(651,72,136,102,14);copy(651,72,136,116,14);}
    [401,901].forEach(function(cx){copy(cx,30,66,36,26);copy(cx,30,143,171,26);});
  }
  function decorate(ctx,team,geometry){
    // The NFL's numbers sit farther in, so the logo is a little smaller.
    if(team.crest&&root.RL27Turf&&(team.level||root.RL27Turf.level())==='nfl')team=Object.assign({},team,{crest:root.RL27Turf.fit(team.crest,104,62)});
    else if(team.crest&&root.RL27Turf)team=Object.assign({},team,{crest:root.RL27Turf.fit(team.crest,160,86)});
    if(!team.crest)team=Object.assign({},team,{name:hostName(team.name)});
    var p=palette(team),left=geometry.left,right=geometry.right;
    var school=endzoneLettering(team.name,left.h-12,Math.min(68,left.w-12),'#FFFFFF',p.endzoneOutline);
    // The Super Bowl: one end zone for each club.
    var far=team.away?palette(team.away):p;
    var mascot=endzoneLettering(team.away?team.away.mascot:team.mascot,right.h-12,Math.min(68,right.w-12),'#FFFFFF',far.endzoneOutline);
    var mark=team.crest?null:midfieldLogo(team);
    ctx.save();ctx.imageSmoothingEnabled=false;
    try{
      // The supplied bowl slot has legacy RBC markings. Copy its midfield
      // from the clean regular slot, not any unrelated atlas sprite.
      var cx=Math.round((left.x+left.w+right.x)/2);
      var cy=left.y+Math.floor(left.h/2);
      if(geometry.bowlRow!==undefined){
        var dy=geometry.bowlRow-geometry.firstRow, H=team.crest?53:42;
        ctx.drawImage(ctx.canvas,cx-70,cy-H,140,2*H,cx-70,cy+dy-H,140,2*H);
      }
      geometry.rows.forEach(function(row){
        var offset=row-geometry.firstRow;
        if(root.RL27Turf)root.RL27Turf.paint(ctx,left.x-51,row,team.level||root.RL27Turf.level(),team.club||team.name);
        else wipe(ctx,row,left.x,!team.crest);
        var l={x:left.x,y:left.y+offset,w:left.w,h:left.h};
        var r={x:right.x,y:right.y+offset,w:right.w,h:right.h};
        // Same bowl endzone slots and orientation; only the interior is painted.
        ctx.fillStyle=p.primary;ctx.fillRect(l.x,l.y,l.w,l.h);ctx.fillStyle=far.primary;ctx.fillRect(r.x,r.y,r.w,r.h);
        rotated(ctx,l,school,-1);rotated(ctx,r,mascot,1);
        if(mark)ctx.drawImage(mark,cx-mark.width/2,cy+offset-mark.height/2);
        else if(team.crest){
          // Clean turf from the 30 first, or the old painted wordmark shows round the logo.
          if(!root.RL27Turf)ctx.drawImage(ctx.canvas,cx+155,cy+offset-46,90,92,cx-45,cy+offset-46,90,92);
          ctx.drawImage(team.crest,cx-Math.round(team.crest.width/2),cy+offset-Math.round(team.crest.height/2));
          if(team.sides)[-194,194].forEach(function(d){ctx.drawImage(team.sides,cx+d-32,cy+offset-22,64,45);});
        }
      });
    } finally {
      ctx.restore();
      [school,mascot,mark].forEach(function(c){if(c)c.width=c.height=1;});
    }
  }
  root.RBC27HighSchoolFields={ready:ready,replacement:replacement,parseReplacements:parseReplacements,initials:initials,palette:palette,signature:signature,
    blurAlpha:blurAlpha,mosaicMask:mosaicMask,midfieldLogo:midfieldLogo,menuLogoUrl:menuLogoUrl,menuReady:menuReady,scorebugLogo:scorebugLogo,endzoneLettering:endzoneLettering,block:block,decorate:decorate};
})(typeof window!=='undefined'?window:null);
