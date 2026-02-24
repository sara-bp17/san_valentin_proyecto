
Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI0MTBhMjA3Mi01MjQ3LTRiYjAtODAwOS03OTFmMmZiZjc1ZTEiLCJpZCI6Mzg5MDI0LCJpYXQiOjE3NzA3MDA5NTN9.WrovjXe2zps9O9VrzxUG_sXesquxgUVVM119n7eENww";

const viewer = new Cesium.Viewer("cesiumContainer", {
    animation:false,
    timeline:false
});


viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(-99.1332,19.4326,15000000)
});


const lugares = [
 {lon:139.6917, lat:35.6895, id:"Japon", titulo:"Mi lugar seguro", mensaje:"     Me abrazas, <br> y Japón deja de ser un destino, <br>porque mi lugar seguro siempre <br>eres tú."},
 {lon:9.0765, lat:7.3986, id:"Nigeria", titulo:"Creer", mensaje:"En un mundo que cree en mitos, <br>yo creo en ti."},
 {lon:-43.1729, lat:-22.9068, id:"Brasil", titulo:"El ritmo de tu sonrisa", mensaje:"Qué vicio es mirarte cuando sonríes,<br> ni el carnaval tiene tanto ritmo <br> como mi corazón cuando te ve."},
 {lon:-21.8174, lat:64.1265, id:"Islandia", titulo:"Destino", mensaje:"Hueles a algo que sobrevivió al tiempo,<br> a promesa que cruzó vidas,<br> a destino que por fin <br>me volvió a encontrar contigo."},
 {lon:106.9057, lat:47.8864, altura:2000, id:"Mongolia", titulo:"En todas las vidas", mensaje:"Si el amor puede vivir más de una vez, <br>que sea contigo,<br>en esta vida<br>y en todas las que sigan."},
 {lon:37.6173, lat:55.7558, id:"Rusia", titulo:"Más grande que el mundo", mensaje:"Mi amor por ti es más grande que Rusia, <br> pero mi lugar favorito <br>sigue siendo junto a ti."},
 {lon:-96.7026, lat:40.8136, id:"Nebraska", titulo:"Redención", mensaje:"En tus ojos vive algo que no sé explicar, <br> pero sé que lo amo. <br>Y cuando me miras, todo lo que soy <br>se derrite sin pedir permiso."},
 {lon:8.5417, lat:47.3769, id:"Suiza", titulo:"Hogar", mensaje:"Son tus manos las que me hacen sentir amada,<br> las que me hacen sentir tanto por ti,<br>las que vuelven Suiza cualquier lugar<br>cuando estoy contigo."},
 {lon:-99.1332, lat:19.4326, id:"Mexico", titulo:"Elección", mensaje:"Y siempre que nos derrumbamos,<br>volvemos a buscarnos.<br>Porque nunca pasamos de moda,<br>porque cuando tenemos preguntas,<br>somos la respuesta del otro."},
 {lon:151.2093, lat:-33.8688, id:"Australia", titulo:"No fue Casualidad", mensaje:"No creo en las casualidades.<br>No nací para amarte,<br>nací porque iba a amarte.<br>Y a esta aventura llamada destino,<br>le doy gracias por cruzarte en mi camino."}
];



const corazones = [];
let encontrados = 0;
let esperarCierreUltimo = false;
const TOTAL_CORAZONES = lugares.length;
// CONTADOR VISUAL
const contadorUI = document.createElement("div");
// animación latido
const estilo = document.createElement("style");
estilo.innerHTML = `
@keyframes latido {
   0%   { transform: scale(1); }
   50%  { transform: scale(1.25); }
   100% { transform: scale(1); }
}
.latir {
   animation: latido 0.35s ease;
}
`;
document.head.appendChild(estilo);


contadorUI.style.position = "fixed";
contadorUI.style.bottom = "15px";
contadorUI.style.right = "120px";
contadorUI.style.padding = "10px 20px";
contadorUI.style.borderRadius = "20px";
contadorUI.style.color = "white";
contadorUI.style.fontFamily = "sans-serif";
contadorUI.style.zIndex = "999";

contadorUI.innerText = ` 0/${TOTAL_CORAZONES} corazones encontrados`;


document.body.appendChild(contadorUI);





lugares.forEach(lugar => {

   const posicion = Cesium.Cartesian3.fromDegrees(
   lugar.lon,
   lugar.lat,
   lugar.altura || 0
);

   const corazon = viewer.entities.add({
       position: posicion,
          name:lugar.id,
         description:`
         <h3 style="margin:0;
              font-size:24px;
              font-weight:bold;
              color: rgb(238, 134, 217);">${lugar.titulo}</h3>
         <p style="font-size:20px; color:white;">${lugar.mensaje}</p>
    `,
       model:{
          uri:"recursos/heart.glb",
          scale:300
       }
   });

   corazones.push({
      entidad: corazon,
      posicion: posicion
   });

});


const start = Cesium.JulianDate.now();



viewer.clock.onTick.addEventListener(function(clock){

   const tiempo = Cesium.JulianDate.secondsDifference(clock.currentTime, start);

   corazones.forEach(c => {

      const rotacion = Cesium.Transforms.headingPitchRollQuaternion(
         c.posicion,
         new Cesium.HeadingPitchRoll(tiempo * 2,0,0)

      );

      c.entidad.orientation = rotacion;
   });

});

const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

handler.setInputAction(function(click){

   const picked = viewer.scene.pick(click.position);

   if(!Cesium.defined(picked)) return;

   const entidad = picked.id;


   if(!entidad || !entidad.model) return;

  
   if(entidad.encontrado) return;

   entidad.encontrado = true;

   animarEscala(entidad,300,12000);

   encontrados++;
   contadorUI.innerText = ` ${encontrados}/${TOTAL_CORAZONES} corazones encontrados`;

    contadorUI.classList.remove("latir");
    void contadorUI.offsetWidth;
    contadorUI.classList.add("latir");


   console.log("Encontrados:", encontrados,"/",TOTAL_CORAZONES);

   if(encontrados === TOTAL_CORAZONES){
    contadorUI.innerText = "Todos los corazones encontrados";
      esperarCierreUltimo = true;
   }

}, Cesium.ScreenSpaceEventType.LEFT_CLICK);

viewer.selectedEntityChanged.addEventListener(function(entity){
   if(esperarCierreUltimo && !entity){
      esperarCierreUltimo = false;
      mostrarPoema();
   }

});


function mostrarPoema(){

   const cuadro = document.createElement("div");

   cuadro.style.position = "fixed";
   cuadro.style.top = "50%";
   cuadro.style.left = "50%";
   cuadro.style.transform = "translate(-50%,-50%)";
   cuadro.style.background = "rgba(0,0,0,0.85)";
   cuadro.style.padding = "5vw";
   cuadro.style.borderRadius = "20px";
   cuadro.style.color = "white";
   cuadro.style.textAlign = "center";
   cuadro.style.zIndex = "999";
   cuadro.style.width = "90%";
   cuadro.style.maxWidth = "600px";
   cuadro.style.maxHeight = "80vh";
   cuadro.style.overflowY = "auto";
   cuadro.style.fontSize = "15px";
   cuadro.style.lineHeight = "1.6";

   cuadro.innerHTML = `
      <div style="position:absolute;top:10px;right:15px;cursor:pointer;font-size:20px;" id="cerrarCuadro">✖</div>

      <h2 style="color: rgb(240, 247, 28);">Mi Mundo</h2>
      <p>
Porque en un cielo lleno de estrellas, tú eres mi razón de amar.
En ese mismo cielo, por ti me dejo llevar.
Eres la luz que me guía en la oscuridad de mi vida,
el pilar que me sigue sosteniendo cuando siento que ya no puedo más.<br>
<br>
Aunque la vida me golpee y piense que no puedo seguir, ahí estás tú, ayudándome.
Todo mi mundo gira alrededor de ti, porque llegaste cuando menos lo esperaba y me enseñaste tantas cosas.
Me ayudaste cuando más lo necesitaba, llegaste para quedarte,
y aunque la vida intente separarnos, siempre querré regresar a ti.<br>
<br>
Porque aunque sé que soy difícil de amar, me quieres con mis fortalezas y mis defectos.
Me amas incluso con lo complicada que soy.
Y aunque a veces parezca que no sé amar, o que no sé expresar lo que siento,
te juro que te amo y que pienso en ti todos los días, de día y de noche.<br>
<br>
Tú haces mis días más llevaderos.
Y no puedo creer que ya no tenga miedo de volver a amar desde que te conocí.
Encontré a alguien con quien de verdad quisiera pasar toda mi vida,
alguien ante quien puedo ser yo misma, sin miedo a ser juzgada.<br>
<br>
Mi mundo, quiero que experimentes conmigo todas las cosas nuevas,
quiero que nuestra historia sea muy larga,
porque en esta vida llena de incertidumbre, quiero que tú seas mi realidad.
Quiero que nuestro amor florezca de una manera sana,
que nos elijamos cada día, sin lastimarnos, sin perdernos.<br>
<br>
Porque en el reflejo de tu mirada veo un cielo lleno de estrellas.
Cada paso me lleva hacia ti, y no hay nada más que yo pueda pedir.
Y aunque el mundo se caiga, yo te seguiré sin dudar,
porque en un cielo lleno de estrellas, tú eres mi razón de amar,
y por ti, siempre, me dejo llevar.<br>
<br>
Mi mundo, esta carta la escribí desde lo más profundo de mi corazón.
Quiero que sepas que te amo, y que amo todo de ti.
Esta es mi manera de decirte que eres especial para mí,
aunque no lo diga todos los días.
Te amo, y espero que te guste mi regalo.<br>
<br>
Con todo mi amor.
      </p>

      <br>

      <button id="descargarImagen">Descargar imagen </button>
      <br><br>
      <button id="reiniciarBusqueda">Comenzar de nuevo </button>
   `;

   document.body.appendChild(cuadro);

   // cerrar
   document.getElementById("cerrarCuadro").onclick = function(){
      cuadro.remove();
   };

   //  descargar imagen
   document.getElementById("descargarImagen").onclick = function(){
      window.open("recursos/dibujo.png");
   };

   //  reiniciar experiencia
   document.getElementById("reiniciarBusqueda").onclick = function(){
      location.reload();
   };
}
function animarEscala(entidad, inicio, fin){

   let escala = inicio;

   const intervalo = setInterval(function(){

      escala += 300;

      entidad.model.scale = escala;

      if(escala >= fin){
         clearInterval(intervalo);
      }

   },16);
}

