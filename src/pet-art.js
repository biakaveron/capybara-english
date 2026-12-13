/**
 * Static, self-contained SVG scenes for the capybara companion.
 * All scenery and purchase items are inline vector shapes; no external assets.
 */
function petScene(place, hat, toy, decor) {
  const backgrounds = {
    home: `
      <rect width="640" height="380" fill="#f8e6c6"/>
      <path d="M0 0h640v235H0z" fill="#f6dcb4"/>
      <path d="M0 236h640v144H0z" fill="#d9ad79"/>
      <path d="M0 235h640" stroke="#c69461" stroke-width="5"/>
      <path d="M44 0v236M596 0v236" stroke="#efd0a0" stroke-width="12"/>
      <rect x="55" y="42" width="145" height="122" rx="8" fill="#fff4d9" stroke="#b77b51" stroke-width="7"/>
      <path d="M127 45v114M59 103h137" stroke="#b77b51" stroke-width="6"/>
      <rect x="69" y="54" width="118" height="96" fill="#a8d8dc"/>
      <circle cx="98" cy="78" r="17" fill="#fff0ad"/><path d="M70 135l31-31 20 18 21-27 45 45H70z" fill="#83ad78"/>
      <rect x="470" y="177" width="104" height="59" rx="5" fill="#a85846"/><path d="M455 178h135l-17-23h-102z" fill="#db805e"/>
      <path d="M488 200h67M488 216h67" stroke="#f2bd84" stroke-width="5"/>
      <ellipse cx="322" cy="344" rx="248" ry="19" fill="#ab815c" opacity=".23"/>
      <path d="M45 320q18-38 36 0m-25 0q17-26 34 0" fill="none" stroke="#71936c" stroke-width="5" stroke-linecap="round"/>
      <circle cx="76" cy="294" r="7" fill="#e88780"/><circle cx="47" cy="302" r="6" fill="#f2c65f"/>`,
    lake: `
      <rect width="640" height="380" fill="#bde5dc"/>
      <path d="M0 0h640v158q-150 27-320 0T0 158z" fill="#c9e8bd"/>
      <circle cx="80" cy="77" r="32" fill="#ffe58a"/><path d="M0 158q150-22 320 0t320 0v44q-155 22-320 0T0 202z" fill="#8ac9c1"/>
      <path d="M0 195q150-21 320 0t320 0v185H0z" fill="#81c7c1"/>
      <path d="M0 238q145-18 290 0t350 0M0 290q145-18 290 0t350 0" fill="none" stroke="#a8dfd3" stroke-width="5" opacity=".8"/>
      <path d="M46 158q20-48 38 0m-14 0q18-34 34 0m468 0q17-55 37 0m-15 0q16-33 32 0" fill="none" stroke="#71986e" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="123" cy="264" rx="48" ry="13" fill="#65a77c"/><path d="M123 264q-24-20-42-5 17 20 42 5 20-21 43-9-18 23-43 9" fill="#77bd87"/><circle cx="123" cy="254" r="8" fill="#f4a0a0"/>
      <ellipse cx="514" cy="306" rx="41" ry="11" fill="#65a77c"/><path d="M514 306q-20-18-36-5 15 18 36 5 18-19 37-8-15 20-37 8" fill="#77bd87"/><circle cx="514" cy="297" r="7" fill="#fff1aa"/>
      <ellipse cx="322" cy="349" rx="250" ry="17" fill="#467f72" opacity=".22"/>`,
    beach: `
      <rect width="640" height="380" fill="#bde9ef"/><circle cx="516" cy="70" r="38" fill="#ffdf80"/>
      <path d="M0 183q82-53 164 0t164 0 164 0 148 0v68H0z" fill="#71c8d1"/>
      <path d="M0 226q85-46 170 0t170 0 170 0 130 0v48H0z" fill="#93d6d5"/>
      <path d="M0 260q150-16 310 5t330-1v116H0z" fill="#f3d394"/>
      <path d="M0 282q180 17 330 0t310 0" fill="none" stroke="#fff0c8" stroke-width="8"/>
      <path d="M69 281Q113 184 97 82" fill="none" stroke="#9b6946" stroke-width="18" stroke-linecap="round"/>
      <path d="M98 85Q25 23 8 97Q37 82 98 85Q30 84 39 150Q61 108 98 85Q146 108 152 156Q183 108 98 85Q145 66 201 96Q175 31 98 85Q132 42 100 9Q73 43 98 85" fill="#478f60"/>
      <circle cx="87" cy="93" r="11" fill="#84573d"/><circle cx="105" cy="101" r="12" fill="#b2784e"/>
      <path d="M121 320q26-38 52 0m-18 0q24-29 46 0" fill="none" stroke="#e88a81" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="322" cy="349" rx="250" ry="17" fill="#a58354" opacity=".2"/>
      <path d="M540 277l16 18-16 18-16-18z" fill="#f39b76"/><path d="M540 313v34m0-14-18 12m18-12 18 12" stroke="#a96b51" stroke-width="3" stroke-linecap="round"/>`,
    garden: `
      <rect width="640" height="380" fill="#c9e9cf"/><path d="M0 0h640v218H0z" fill="#c0e4c4"/>
      <circle cx="92" cy="69" r="31" fill="#ffe58b"/>
      <path d="M0 213q150-20 320 0t320 0v167H0z" fill="#a9ce8d"/>
      <path d="M0 300q150-27 320 0t320 0v80H0z" fill="#91bb79"/>
      <path d="M53 236v-61m0 28q-26-26-35-9 13 24 35 25m0-12q22-30 34-14-8 26-34 30M587 237v-71m0 32q-23-27-34-10 12 23 34 26m0-13q23-29 36-12-9 24-36 29" fill="none" stroke="#638f63" stroke-width="7" stroke-linecap="round"/>
      <g fill="#f2949a"><circle cx="41" cy="165" r="8"/><circle cx="66" cy="157" r="8"/><circle cx="574" cy="155" r="8"/><circle cx="601" cy="149" r="8"/></g>
      <g fill="#ffe28d"><circle cx="54" cy="151" r="7"/><circle cx="586" cy="139" r="7"/></g>
      <path d="M58 303q-25-24-42-5 17 22 42 5 23-21 45-7-18 22-45 7" fill="#6ea978"/><path d="M562 323q-24-24-41-6 16 22 41 6 22-20 43-7-18 22-43 7" fill="#6ea978"/>
      <ellipse cx="322" cy="349" rx="250" ry="17" fill="#587d4d" opacity=".2"/>`
  };

  const hats = {
    '': '',
    cap: `<g transform="translate(2 5)"><path d="M255 108q9-43 48-43 38 0 47 43z" fill="#68a9bd" stroke="#447c8b" stroke-width="5"/><path d="M338 103q36 1 43 15-22 10-48 1" fill="#f2ce76" stroke="#447c8b" stroke-width="4"/><path d="M279 87q21-15 44-1" fill="none" stroke="#a9d8db" stroke-width="5" stroke-linecap="round"/></g>`,
    crown: `<g><path d="M263 109l9-45 29 26 23-36 25 37 27-23 7 42z" fill="#f4c84e" stroke="#c99435" stroke-width="5" stroke-linejoin="round"/><path d="M268 100h110v17H268z" fill="#e7aa3e"/><circle cx="319" cy="87" r="6" fill="#fff1ad"/></g>`,
    bow: `<g transform="translate(-32 18)"><path d="M303 91q-32-37-52-13-3 27 47 27zm14 0q32-37 52-13 3 27-47 27z" fill="#e989a4" stroke="#b95e7a" stroke-width="4"/><circle cx="310" cy="98" r="10" fill="#f4b7c5" stroke="#b95e7a" stroke-width="3"/></g>`,
    scarf: `<g transform="translate(-128 132) scale(1.4 1.35)"><path d="M267 103q54 25 108 0l-5 24q-48 22-98 0z" fill="#e88a69" stroke="#b76650" stroke-width="4"/><path d="M348 119l19 11-13 29-20-8z" fill="#e88a69" stroke="#b76650" stroke-width="4"/><path d="M282 113q28 9 57 2" fill="none" stroke="#ffd0a1" stroke-width="4" stroke-linecap="round"/></g>`
  };
  const toys = {
    '': '',
    ball: `<g><circle cx="500" cy="291" r="35" fill="#f28e73" stroke="#bb6255" stroke-width="5"/><path d="M469 284q30-18 62 0M484 263q20 25 0 56m34-55q-20 25 0 55" fill="none" stroke="#ffe2a4" stroke-width="5"/></g>`,
    duck: `<g><ellipse cx="502" cy="299" rx="34" ry="25" fill="#ffdb69" stroke="#d5a843" stroke-width="4"/><circle cx="482" cy="274" r="22" fill="#ffdf76" stroke="#d5a843" stroke-width="4"/><path d="M461 275l-19 8 20 7z" fill="#ed925f" stroke="#c7774d" stroke-width="3"/><circle cx="477" cy="270" r="3.5" fill="#543d34"/><path d="M488 291q20 14 29 0" fill="none" stroke="#f4bd4c" stroke-width="4"/></g>`,
    bear: `<g><circle cx="503" cy="271" r="13" fill="#b97c58"/><circle cx="535" cy="271" r="13" fill="#b97c58"/><path d="M486 291q0-20 33-20t33 20v33q0 11-11 11h-44q-11 0-11-11z" fill="#c58b65" stroke="#936348" stroke-width="4"/><ellipse cx="519" cy="299" rx="16" ry="13" fill="#f0cba3"/><circle cx="508" cy="286" r="3" fill="#49372f"/><circle cx="529" cy="286" r="3" fill="#49372f"/><path d="M515 299q4 5 8 0" fill="none" stroke="#71503d" stroke-width="3" stroke-linecap="round"/><path d="M493 321q26-15 52 0" fill="none" stroke="#e5b48b" stroke-width="4"/></g>`,
    kite: `<g><path d="M508 238l31 31-31 31-31-31z" fill="#78b8cf" stroke="#4e879d" stroke-width="4"/><path d="M508 238v62m-31-31h62" stroke="#e9f4df" stroke-width="3"/><path d="M508 300q-22 22-3 35 19 13 0 26" fill="none" stroke="#8a6654" stroke-width="3"/><path d="M503 312l11 6-10 8" fill="#f29c83"/></g>`
  };
  const decors = {
    '': '',
    flowers: `<g><path d="M100 285v48m0-27q-17-17-28-5 11 18 28 17m0-5q17-17 28-5-11 18-28 17" fill="none" stroke="#5d9767" stroke-width="5"/><g fill="#ef91a1"><circle cx="100" cy="272" r="9"/><circle cx="88" cy="282" r="9"/><circle cx="112" cy="282" r="9"/><circle cx="100" cy="291" r="9"/></g><circle cx="100" cy="282" r="6" fill="#ffdf75"/><path d="M550 285v48m0-27q-17-17-28-5 11 18 28 17m0-5q17-17 28-5-11 18-28 17" fill="none" stroke="#5d9767" stroke-width="5"/><g fill="#f2c85b"><circle cx="550" cy="272" r="9"/><circle cx="538" cy="282" r="9"/><circle cx="562" cy="282" r="9"/><circle cx="550" cy="291" r="9"/></g><circle cx="550" cy="282" r="6" fill="#fff3c1"/></g>`,
    stars: `<g fill="#fff0a1" stroke="#e6ba58" stroke-width="3"><path d="M109 65l7 16 17 1-13 11 4 17-15-9-15 9 4-17-13-11 18-1z"/><path d="M530 87l5 11 12 1-9 8 3 12-11-6-10 6 3-12-9-8 12-1z"/><path d="M560 186l4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1z"/></g>`,
    lamp: `<g><path d="M536 68v168" stroke="#916c52" stroke-width="6"/><path d="M510 105q26-28 52 0l-7 31h-38z" fill="#ffd77c" stroke="#c5964f" stroke-width="4"/><path d="M523 136h27l12 91h-51z" fill="#e8b764" stroke="#a87b45" stroke-width="4"/><ellipse cx="537" cy="233" rx="31" ry="7" fill="#966e4d"/><path d="M526 148v55m20-55v55" stroke="#ffebac" stroke-width="5" opacity=".8"/></g>`,
    flags: `<g><path d="M75 54q240 82 487 0" fill="none" stroke="#9e795c" stroke-width="4"/><path d="M111 67l29 8-7 33-29-8zm90 24 30 4-3 34-30-4zm94 22 30-1 1 34-30 1zm95-13 30-5 6 34-30 5zm91-30 29-9 10 32-29 9z" fill="#f18d91" stroke="#ce6f78" stroke-width="2"/><path d="M207 95l22-4m74 18 22-2m95-12 20-5" stroke="#fff0cc" stroke-width="3"/></g>`
  };

  const scenery = backgrounds[place] || backgrounds.garden;
  const accessoryHat = hats[hat] ?? '';
  const accessoryToy = toys[toy] ?? '';
  const accessoryDecor = decors[decor] ?? '';
  const capybara = `
    <g stroke="#70432c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M206 317Q192 235 242 192L398 192Q448 235 434 317Q420 353 320 353T206 317" fill="#ad653d"/>
      <ellipse cx="320" cy="292" rx="82" ry="56" fill="#dfa06b" stroke="none"/>
      <path d="M236 314q-41 0-33 26 6 13 54 7 12-29-21-33M404 314q41 0 33 26-6 13-54 7-12-29 21-33" fill="#864d32"/>
      <path d="M215 344v-7m12 9v-8m198 6v-7m-12 9v-8" fill="none" stroke-width="3"/>
      <path d="M224 188Q221 110 320 102Q419 110 416 188Q450 259 406 279Q371 296 320 295Q269 296 234 279Q190 259 224 188Z" fill="#ca8550"/>
      <path d="M243 153C192 144 217 85 252 117Q262 127 262 134M397 153C448 144 423 85 388 117Q378 127 378 134" fill="#be7446"/>
      <path d="M245 136q-17-24-16-3 1 8 10 8M395 136q17-24 16-3-1 8-10 8" stroke="#925337" stroke-width="8" fill="none"/>
      <path d="M254 173q9-6 20-4m112 4q-9-6-20-4" fill="none" stroke="#995837"/>
      <g fill="#38231f" stroke="none"><ellipse cx="265" cy="194" rx="10" ry="13"/><ellipse cx="375" cy="194" rx="10" ry="13"/></g>
      <g fill="white" stroke="none"><circle cx="262" cy="190" r="3.6"/><circle cx="372" cy="190" r="3.6"/></g>
      <g fill="#f1a187" stroke="none"><ellipse cx="250" cy="217" rx="17" ry="9"/><ellipse cx="390" cy="217" rx="17" ry="9"/></g>
      <path d="M259 234Q262 202 320 202Q378 202 381 234Q392 282 320 282Q248 282 259 234" stroke="none" fill="#a6603c"/>
      <path d="M287 229q2-12 13-10m53 10q-2-12-13-10M320 229v18m-23 2q11 13 23-2 12 15 23 2" fill="none" stroke="#422720" stroke-width="6"/>
      <g fill="#743f2a" stroke="none"><circle cx="277" cy="243" r="2"/><circle cx="285" cy="251" r="2"/><circle cx="363" cy="243" r="2"/><circle cx="355" cy="251" r="2"/></g>
      <path d="M240 281q-10 49 34 47 28-4 9-30m117-17q10 49-34 47-28-4-9-30" fill="#bd7747"/>
      <path d="M263 326v-9m11 10v-9m92 9v-9m11 8v-9" fill="none" stroke-width="3.5"/>
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380" class="pet-scene" role="img" aria-label="Твоя капибара">
    <g>${scenery}${accessoryDecor}<ellipse cx="320" cy="347" rx="155" ry="12" fill="#634a39" opacity=".17"/>${capybara}${accessoryHat}${accessoryToy}<rect width="640" height="110" fill="#fff" opacity=".08" pointer-events="none"/></g>
  </svg>`;
}
