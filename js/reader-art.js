// One scene stays mounted as the planner changes dates. The moving pages are
// drawn between the reader and the book cover so the binding stays in place.
const ReaderArt=(()=>{
  const nook=document.querySelector('#nook')
  nook.innerHTML=`<svg class="reading-scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMax meet" width="100%" height="100%" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hair" x1="0" y1="0" x2=".42" y2="1"><stop stop-color="#594373"/><stop offset=".45" stop-color="#362a59"/><stop offset="1" stop-color="#241e45"/></linearGradient>
      <linearGradient id="sweater" x2=".2" y2="1"><stop stop-color="#ffd3ef"/><stop offset=".62" stop-color="#fda6d9"/><stop offset="1" stop-color="#d581bf"/></linearGradient>
      <linearGradient id="skin" x2=".5" y2="1"><stop stop-color="#efa38e"/><stop offset=".7" stop-color="#ffcfb6"/><stop offset="1" stop-color="#ffc0a7"/></linearGradient>
      <linearGradient id="bound" x2=".95" y2=".1"><stop stop-color="#51438e"/><stop offset=".63" stop-color="#7864bd"/><stop offset="1" stop-color="#9987dd"/></linearGradient>
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#eed6ef"/><stop offset="1" stop-color="#cebdeb"/></linearGradient>
      <radialGradient id="blush"><stop stop-color="#f47c91" stop-opacity=".75"/><stop offset="1" stop-color="#f8869e" stop-opacity="0"/></radialGradient>
      <radialGradient id="bulb"><stop stop-color="#fffce6"/><stop offset=".3" stop-color="#fff6bd" stop-opacity=".85"/><stop offset="1" stop-color="#ffc1d9" stop-opacity="0"/></radialGradient>
      <path id="glint" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11" fill="#fff7da"/>
      <g id="flower"><g fill="#ffb7e3"><circle r="6" cy="-6"/><circle r="6" cx="6" cy="-1"/><circle r="6" cx="4" cy="6"/><circle r="6" cx="-4" cy="6"/><circle r="6" cx="-6" cy="-1"/></g><circle fill="#ffe695" r="4"/></g>
      <g id="leaf"><path fill="#458b83" d="M0 0Q-19-22-8-43Q10-39 0 0"/><path fill="#80cbbc" d="M0 0Q11-28-8-43Z"/></g>
    </defs>
    <!-- The table, reading lamp and a pile of well-loved books. -->
    <ellipse fill="url(#wood)" opacity=".75" cx="307" cy="324" rx="325" ry="31"/>
    <ellipse cx="316" cy="325" rx="284" ry="16" fill="#77559e" opacity=".19"/>
    <g transform="translate(80 82)">
      <path fill="none" stroke="#594878" stroke-width="8" stroke-linejoin="round" d="M-8 219L-37 110 42 28"/>
      <circle cx="-37" cy="110" r="10" fill="#5a4c82"/><circle cx="-37" cy="110" r="5" fill="#ffe2a1"/>
      <path fill="#5a4c82" d="M-42 222q3-14 30-14t31 14Z"/>
      <g transform="translate(48 32) rotate(-32)">
        <rect x="-12" y="-19" width="24" height="24" rx="6" fill="#5a4c82"/>
        <path fill="#fff6cb" opacity=".21" d="M-42 40h84l38 119-165 16Z"/>
        <circle cy="47" r="46" fill="url(#bulb)" class="lamp-light"/>
        <circle cy="43" r="14" fill="#fffade"/>
        <path fill="#4c998f" d="M-44 45Q-37-3 0-3T44 45Z"/>
        <path fill="#96e4d1" d="M-30 43Q-26 5 3-3Q39-1 44 43Z"/>
        <path d="M-44 44H44" stroke="#ebfff7" stroke-width="6" stroke-linecap="round"/>
        <path d="M11 8q15 4 19 19" stroke="#d9fff6" stroke-linecap="round" stroke-width="5" fill="none"/>
      </g>
    </g>
    <g stroke-linejoin="round">
      <g transform="translate(29 297)"><path d="M115 0H8Q0 0 0 10T8 20h107" stroke="#5b4a85" stroke-width="5" fill="#ffeede"/><path fill="#7661ac" d="M7 0h14v20H7Q-6 12 7 0"/><path d="M32 8h76m-76 6h47" stroke="#cfb3be"/></g>
      <g transform="translate(36 276)"><rect width="120" height="19" rx="5" fill="#e079ba"/><path stroke="#ffd1e5" stroke-width="2" d="M12 2v15M16 2v15M106 2v15M51 10h25"/></g>
      <g transform="translate(42 255) rotate(-3)"><path d="M0 0H99Q110 0 110 10T99 21H0" stroke="#448d89" stroke-width="5" fill="#fff2db"/><path fill="#ff89ca" d="M17 10h12v23l-6-5-6 5Z"/><path fill="#65bfb6" d="M85 0h15q17 11 0 21H85Z"/></g>
    </g>
    <g class="steam" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M80 187c-15-17 16-19 2-40"/><path d="M98 184c-10-12 11-15 4-30"/></g>
    <path fill="none" stroke="#fff4fc" stroke-width="9" d="M65 211q-36-2-25 17 5 9 26 8"/>
    <path fill="#ffeafb" d="M58 200h66q1 49-14 51H76q-19-4-18-51"/>
    <ellipse cx="91" cy="200" rx="33" ry="6" fill="#fffbef"/><ellipse cx="91" cy="201" rx="29" ry="4" fill="#a76f72"/>
    <path fill="#e886b4" d="M93 223c-9-13-22 1 0 13 21-12 9-26 0-13Z"/>
    <!-- Reader, hair and oversized knit sweater. -->
    <path fill="url(#hair)" d="M246 78q7-55 72-51 76-1 86 80c10 44 2 61 32 96q24 31 3 79l-253 15q-28-60 7-105c31-40 13-80 53-114Z"/>
    <path d="M225 128q-4 35-23 62t-18 48m213-120q-1 43 22 67t25 57" stroke="#775989" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path fill="url(#sweater)" d="M239 191q35-20 67-21t68 18q41 7 56 48l24 57q10 31-35 34H190q-39-4-30-35l26-66q12-32 53-35Z"/>
    <path fill="#c979b2" d="M197 296q19-53 20-70 26 69 42 80h90q31-8 47-78 5 42 26 70l-7 22H195Z"/>
    <path fill="#da80b5" d="M254 188q5-29 57-24 37-2 58 21l-12 30-95-1Z"/>
    <path fill="#ffcfdf" d="M266 178q38 22 90-2l6 13q-61 28-101 1Z"/>
    <g class="reader-head">
      <g transform="rotate(-5 307 124)">
        <path fill="#42315f" d="M310 49c29-65 119-43 96 23q-12 37-53 28Z"/>
        <path fill="none" stroke="#695081" stroke-width="6" stroke-linecap="round" d="M337 30q30-20 52 12m-27-17q37 13 30 45"/>
        <path fill="none" stroke="#413159" stroke-width="3" stroke-linecap="round" d="M375 20c-4-24 20-16 13 3q22-20 21 6"/>
        <path fill="#91dfc9" d="M331 43q28-20 62 30l-7 13-54-29Z"/>
        <path fill="url(#hair)" d="M214 151C176 28 282 1 337 29Q430 53 391 166l-54 11-101-12Z"/>
        <path fill="#efa38e" d="M238 128q-30-22-26 8t34 16m125-24q31-22 27 8t-33 16"/>
        <path fill="url(#skin)" d="M232 109q6-58 76-57 77 2 72 68l-6 26q-4 26-39 39-32 15-65-4-35-15-37-42Z"/>
        <path fill="#3c2b55" d="M229 143Q193 77 259 44q84-45 129 39l-10 52q-9-44-47-55l12 16q-35-10-47-28-15 28-58 39l16-17q-23 16-25 53Z"/>
        <path fill="none" stroke="#64497a" stroke-linecap="round" stroke-width="6" d="M219 96q9-41 55-52m-31 26q16-17 38-22m30-7q26-3 51 22"/>
        <path fill="none" stroke="#402d58" stroke-width="5" stroke-linecap="round" d="M230 109q-11 42 10 66m142-64q10 32-8 67"/>
        <g transform="translate(380 80)"><use href="#flower"/><use href="#flower" transform="translate(-17 -11) scale(.73)"/><circle r="4" cx="-2" cy="-17" fill="#ffefae"/></g>
        <ellipse cx="252" cy="148" rx="22" ry="13" fill="url(#blush)"/>
        <ellipse cx="357" cy="148" rx="22" ry="13" fill="url(#blush)"/>
        <g fill="none" stroke-linecap="round">
          <path d="M254 111q14-9 26-1m48 0q14-7 26 1" stroke="#724459" stroke-width="3.5"/>
          <g class="reader-eyes" stroke="#382748" stroke-width="4">
            <path d="M254 132q12 9 24 2m51 0q13 7 25-2"/>
            <path stroke-width="2.5" d="M258 134l-4 3m96-3 4 3"/>
          </g>
          <path stroke="#c66f70" stroke-width="2.5" d="M303 138l-3 7 5 2m-8 12q8 6 17-1"/>
          <g stroke="#654362" stroke-width="2.8">
            <circle cx="267" cy="132" r="26" fill="#fff" fill-opacity=".11"/><circle cx="342" cy="132" r="26" fill="#fff" fill-opacity=".11"/>
            <path d="M293 130q12-7 23 0m-75-3-13-7m140 7 12-6"/>
          </g>
          <path d="M247 125q2-8 12-12m63 12q2-8 12-12" stroke="#fff8ef" stroke-width="3.5"/>
        </g>
        <circle cx="223" cy="151" r="4" fill="#ffebad"/><circle cx="386" cy="152" r="4" fill="#ffebad"/>
      </g>
    </g>
    <!-- Open book and turning leaves. -->
    <path fill="#fdf0db" stroke="#c99bad" stroke-width="2" d="M196 200l9-15q49-6 99 21 56-30 102-21l10 14-13 104-100 19-94-16Z"/>
    <path fill="none" stroke="#dfb4be" stroke-width="2" d="M204 191q54-3 100 22 52-26 105-22"/>
    <path class="book-leaf" fill="#fff7e6" stroke="#dfacc3" stroke-width="2" d="M304 213Q332 173 395 168L386 284Q341 287 304 321Z"/>
    <path fill="url(#bound)" stroke="#4b3873" stroke-linejoin="round" stroke-width="4" d="M193 196q58-4 111 19 50-23 112-19l-11 115q-49-1-101 18-49-19-102-18Z"/>
    <path fill="#524289" d="M294 212q10 4 21 0l-1 113-10 4-10-4Z"/>
    <path fill="none" stroke="#f6dab4" stroke-width="1.7" d="M205 205q43 0 80 15l2 93q-34-12-76-12Zm118 14q38-14 83-14l-10 96q-35 1-74 13Z"/>
    <path fill="#ffda93" d="M252 232a22 22 0 1 0 17 32q-27 4-17-32"/>
    <use href="#glint" x="264" y="240"/><use href="#glint" transform="translate(232 283) scale(.6)"/>
    <path fill="#fc8bcf" d="M371 193l14-2-1 48-8-7-8 9Z"/>
    <text x="357" y="255" font-size="10" text-anchor="middle" font-weight="600" letter-spacing="2" fill="#ffeaca">PAGE</text>
    <text id="story-page" x="356" y="285" font-family="Georgia,serif" font-size="32" text-anchor="middle" fill="#fff5d9">1</text>
    <path fill="#ff8fc5" d="M300 323h9v27l-5-5-5 5Z"/>
    <!-- Hands curled around the cover. -->
    <g fill="url(#skin)" stroke="#bc777f" stroke-width="2" stroke-linejoin="round">
      <path id="hand" d="M181 287q-12-27 4-41l20-9q15-2 8 10l-10 4q23-8 16 6l-11 4q20-3 10 9l-13 5q17-1 10 10l-17 12Z"/>
      <use href="#hand" transform="translate(608 0) scale(-1 1)"/>
    </g>
    <path fill="url(#sweater)" d="M171 275q-30 46 14 51l37-9-20-34Zm267 0q27 46-14 51l-37-9 20-34Z"/>
    <path fill="none" stroke="#c470a5" stroke-width="3" d="M179 278l7 13m4-11 7 14m233-16-7 13m-4-11-7 14"/>
    <!-- A sleeping cat and a potted plant. -->
    <g transform="translate(576 243)">
      <use href="#leaf" transform="rotate(-32) scale(1.7)"/><use href="#leaf" transform="rotate(24) scale(2.3)"/>
      <use href="#leaf" transform="rotate(61) scale(1.6)"/><use href="#leaf" transform="rotate(-5) scale(1.45)"/>
      <path fill="#a37bc8" d="M-35-4H35L25 59h-50Z"/><rect x="-38" y="-7" width="76" height="13" rx="4" fill="#cf9ce6"/>
      <use href="#glint" y="29"/>
    </g>
    <g transform="translate(458 253)">
      <path class="cat-tail" d="M87 63q48 11 51-12t-14-18" fill="none" stroke="#d48a75" stroke-width="16" stroke-linecap="round"/>
      <ellipse cx="65" cy="69" rx="71" ry="8" fill="#5e4778" opacity=".24"/>
      <path fill="#eda783" d="M22 52Q32 0 79 13q38 8 36 46-1 15-36 12H24Z"/>
      <path d="M72 15l2 12m12-9 1 10m12-4-1 9" stroke="#cb796f" stroke-width="7" stroke-linecap="round"/>
      <g class="sleeping-cat">
        <path fill="#ffdfc1" d="M1 26Q0-1 4-3L23 9q10-4 23 0L66-4q4 8-1 30 10 31-30 36Q-8 58 1 26Z"/>
        <path fill="#eda783" d="M1 26Q0-1 4-3L23 9l9-2q-4 24-31 19m45-17L66-4q4 8-1 30-16-1-19-17"/>
        <path d="M10 34q6 6 13 0m19 0q7 6 13 0M27 43q4 5 6 0 3 5 6 0" stroke="#633c5a" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="33" cy="41" rx="3.5" ry="2.5" fill="#b86570"/>
        <path d="M9 42l-16 1m17 4-14 4m60-9 15 1m-15 4 14 4" stroke="#945f6b" stroke-width="1.5"/>
      </g>
      <ellipse cx="18" cy="63" rx="20" ry="9" fill="#fff1d9"/><ellipse cx="53" cy="63" rx="17" ry="9" fill="#fff1d9"/>
    </g>
    <g class="magic-stars"><use href="#glint" x="154" y="169"/><use href="#glint" x="459" y="123"/><use href="#glint" x="503" y="192"/><use href="#glint" x="168" y="40"/></g>
  </svg>
  <button class="turn-page" title="Turn the page" aria-label="Turn to the next day"></button>`
  let displayed
  const button=nook.querySelector('button')
  button.addEventListener('click',()=>document.querySelector('[data-action="next"]').click())
  function show(number){
    const leaf=nook.querySelector('.book-leaf')
    const backwards=displayed>number
    if(displayed!==undefined && displayed!==number && !document.body.classList.contains('still')){
      leaf.getAnimations().forEach(animation=>animation.cancel())
      leaf.animate([{transform:'scaleX(1) skewY(0deg)'},{transform:'scaleX(.48) skewY(-28deg)',offset:.29},
        {transform:'scaleX(-.5) skewY(28deg)',offset:.73},{transform:'scaleX(-1) skewY(0deg)'}],
        {duration:680,easing:'ease-in-out',direction:backwards?'reverse':'normal'})
    }
    displayed=number
    nook.querySelector('#story-page').textContent=number
    button.disabled=number===365
    button.title=number===365?'The last page of 2027':'Page '+number+' of 365 · Turn to the next day'
  }
  return {show}
})()
