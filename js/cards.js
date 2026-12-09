const fmtCard = (t, p) => {
  t = t.replace(/(\d+(?:,\d+)?) (cm|m|pams)(?![\wÀ-ÿ])/g, "<b>$1\u00A0$2</b>");
  return p ? t.replace(/(^|[^\wÀ-ÿ])([ABCDP])(?![\wÀ-ÿ])/g, '$1<span class="pt">$2</span>') : t;
};
/* r109 (owner): surplus data (distractors) appear only with ?distractors=1 in the URL: tree-pole distance (tab 1),
   pole height (tab 2), total height (tabs 3 and 5). DX(s) returns the sentence or null; giv() drops the nulls. */
/* r120 (owner): escenes.html reads its flags from the URL, set by the teacher on index.html: ?tour=1 shows the Tour
   button, ?mides=1 the Mides button, ?distractors=1 the surplus data, ?vista the view read-out (app.js). */
const URLQ = new URLSearchParams(location.search),
  SHOW_TOUR = URLQ.get("tour") === "1",
  SHOW_MIDES = URLQ.get("mides") === "1",
  DISTRACTORS = URLQ.get("distractors") === "1",
  SHOW_INDEX = URLQ.get("index") === "1" /* r130: the "Índex" link back to index.html, hidden by CSS unless ?index=1 */,
  SHOW_EX0 = URLQ.get("initial_example") === "1" /* r146-r147: tab "0 · El semàfor" (code index 6), hidden by CSS unless set; then the first scene */,
  DX = s => (DISTRACTORS ? s : null);
const CARDS = [
  {
    cap: "Una tarda d’estiu, veig un avet i vull saber quina és la seva altura, però no arribo a dalt de tot.",
    title: "1 · Quina altura té l’arbre?",
    giv: () => {
      const d = V1_[variant];
      return [
        "Ombra de l’arbre: " + fmtNum(d.sh) + " m.",
        DX("Distància entre l’arbre i el pal: " + fmtNum(Math.hypot(0.56 * d.sh, 2.2)) + " m."),
        "Pal: " + fmtNum(d.po) + " m d’altura.",
        "Ombra del pal: " + Math.round(d.ps * 100) + " cm (mesurada a la mateixa hora)."
      ];
    },
    hyp: "Terreny pla; l’arbre i el pal, verticals; els raigs del sol, paral·lels.",
    ask: "Quina altura té l’arbre? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildTree
  },
  {
    cap: "Un riu de muntanya cabdalós segueix el seu curs. Vull saber quina és la seva amplada, però no puc entrar-hi perquè és perillós.<br>Identifico una roca a l’altra riba: és el punt P.",
    title: "2 · Quina és l’amplada del riu?",
    giv: () => {
      const d = V2_[variant];
      return [
        "A és a la meva riba, just davant de P (AP és perpendicular a la riba).",
        "A, B i C estan alineats a la riba, en aquest ordre: AB = " +
          fmtNum(d.ab) +
          " m, BC = " +
          fmtNum(d.bc) +
          " m.",
        "CD = " + fmtNum(d.cd) + " m, perpendicular a la riba.",
        DX("Els pals fan 3 m d’altura."),
        "P, B i D estan alineats: des de D, la companya al punt B tapa exactament el punt P (línia vermella discontínua)."
      ];
    },
    hyp: "Tota la figura és en un mateix pla: el terreny pot estar inclinat, però és una superfície plana.",
    ask: "Quant mesura el segment AP? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildRiver
  },
  {
    cap: "Davant del campanar del poble, em pregunto quina deu ser la seva altura.",
    title: "3 · Quina altura té el campanar?",
    giv: () => {
      const d = V3_[variant];
      return [
        "Els meus ulls són a " + Math.round(d.ey * 100) + " cm del terra.",
        DX("La meva altura total és de " + Math.round(((d.ey * 1.8) / 1.68) * 100) + " cm."),
        "El bassal és a terra, a " + fmtNum(d.e) + " m dels meus peus.",
        "La distància del bassal fins al peu de la vertical del cim del campanar és de " +
          fmtNum(d.d) +
          " m.",
        "Veig el cim del campanar exactament al centre del bassal."
      ];
    },
    hyp: "El terreny és pla; el raig de llum es reflecteix amb angle d’incidència igual a l’angle de reflexió.",
    ask: "Quina altura té el campanar? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildPuddle
  },
  {
    cap: "A l’altra riba del riu hi ha la xemeneia d’una antiga fàbrica. Vull saber quina altura té, però no puc creuar el riu.",
    title: "5 · Quina altura té la xemeneia?",
    giv: () => {
      const d = V4_[variant];
      return [
        "Els dos pals són iguals i fan " + fmtNum(d.h) + " m d’altura.",
        "Distància entre els dos pals: " + fmtNum(d.d) + " m.",
        "Primera observació: els meus peus són a " +
          fmtNum(d.f) +
          " m darrere del pal més proper al riu.",
        "Segona observació: els meus peus són a " + fmtNum(d.b) + " m darrere del segon pal.",
        "Els meus ulls són a " + Math.round(d.e * 100) + " cm del terra.",
        DX("La meva altura total és de " + Math.round(((d.e * 1.8) / 1.68) * 100) + " cm."),
        "En cada observació, l’extrem del pal i el cim de la xemeneia queden alineats amb els meus ulls. La línia vermella discontínua correspon a la segona observació."
      ];
    },
    ask: "Quina altura té la xemeneia? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildChimney
  },
  {
    cap: "Un vespre d’estiu passejo per una plaça il·luminada per un fanal. Em pregunto a quina altura és la bombeta del fanal.",
    title: "4 · Quina altura té el fanal?",
    giv: () => {
      const d = V5_[variant];
      return [
        "La meva altura és de " + Math.round(d.h * 100) + " cm.",
        "Els meus peus són a " + fmtNum(d.x) + " m del peu del fanal.",
        "La meva companya marca amb guix on acaba la meva ombra.",
        "La meva ombra fa " + Math.round(d.s * 100) + " cm."
      ];
    },
    ask: "Quina altura té el fanal? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildLamp
  },
  {
    /* r127 (owner, sixth-scene review S2): draft texts, to be reviewed sentence by sentence. r128 (owner): the three
       measured lengths in hand spans only (PAMS, scene-pati.js); pupils convert to metres at the end. */
    cap: "A quina altura està l’anella de la cistella de bàsquet? No hi arribo, però observo unes ombres ben definides.",
    title: "6 · Quina altura té la cistella?",
    giv: () => {
      const d = V6_[variant];
      return [
        "La porteria de futbol sala fa 10 pams d’altura. El meu pam fa 20 cm.",
        DX("La porteria fa " + PAMS(3) + " d’amplada."),
        "L’ombra d’un pal de la porteria fa " + PAMS(d.gs) + ", des del peu del pal.",
        "Del punt de terra just sota l’anella fins al mur hi ha " + PAMS(d.d) + ".",
        "L’ombra de l’anella puja pel mur: el seu centre és a " + PAMS(d.w) + " del terra."
      ];
    },
    hyp: "Els raigs del sol són paral·lels i arriben perpendiculars al mur.",
    ask: "A quina altura és l’anella de la cistella? Expressa el resultat en metres.",
    sh: "#2f7f86",
    build: buildCourt
  },
  {
    /* r147 (owner): tab 0, the worked example (scene-semafor.js); the card is drawn by semCard() (data + 8 steps) */
    cap: "En un carrer del poble hi ha un semàfor i en volem saber l’altura. No hi podem pujar, però sí que podem mesurar ombres. Al costat hi ha una fita de carretera, com un pal petit. Quina altura té el semàfor?",
    title: "0 · Quina altura té el semàfor?",
    giv: () => ["Ombra del semàfor: 4,5 m.", "Altura de la fita: 1 m.", "Ombra de la fita: 1,5 m."],
    ask: "",
    sh: "#2f7f86",
    build: buildSemafor,
    after: semAfter
  }
];
