/* Ficha del curso de comandos eléctricos. */
(window.CURSOS = window.CURSOS || []).push({
  id:'electrico', clave:'nexo-electrico-v1', nombre:'Comandos eléctricos',
  modulos:window.MODULOS, simple:window.SIMPLE, comparador:[],
  glosario:{ 'NA':'Contacto abierto en reposo; cierra al accionarlo.', 'NC':'Contacto cerrado en reposo; abre al accionarlo.', 'Bobina':'Electroimán del contactor (A1-A2).', 'Sello':'Contacto propio en paralelo con la marcha que mantiene el contactor.', 'Enclavamiento':'Bloqueo para que dos contactores no entren juntos.', 'AC-3':'Categoría de contactor para motores de jaula.', 'Relé térmico':'Protege contra sobrecarga; no contra cortocircuito.', 'Guardamotor':'Protege contra sobrecarga y cortocircuito.', 'Ip/In':'Veces la corriente nominal que toma al arrancar.', 'RETIE':'Reglamento técnico obligatorio de instalaciones eléctricas.', 'NTC 2050':'Código Eléctrico Colombiano.' },
  labs:[['guias','Laboratorios paso a paso'],['simulador','Simulador de arranques'],['libre','Armar mi circuito'],['retos','Retos de fallas'],['calculadora','Calculadora de motor'],['revisar','Por revisar por un electricista']],
  buscar:'🔍 Buscar tema: contactor, bomba, sello…',
  libreta:'Anota aquí tus cuentas: corriente, contactor, cable…',
  portada:{
    titulo:'Comandos eléctricos y arranque de motores',
    lead:'Desde qué es un contacto hasta armar y buscar fallas en un arranque de motor, con simulador.',
    guia:`<h2>Si nunca has hecho esto</h2><p>Sigue el índice en orden. Cada módulo explica primero y pregunta después. Los laboratorios y retos dicen qué módulo leer antes.</p>
<h2>Cómo estudiar</h2><ol><li>Lee el módulo y presenta su prueba.</li><li>Practica en el simulador y en los laboratorios.</li><li>Resuelve los retos de fallas.</li><li>Presenta el examen final y genera tu constancia.</li></ol>`,
    nota:'Material de estudio. No reemplaza la formación ni habilita para trabajar en instalaciones: eso exige personal calificado y cumplir RETIE y NTC 2050.'
  },
  alcance:`<h1>Alcance del curso</h1><div class="caja"><h3>Lo que sí cubre</h3><p>Seguridad, electricidad básica, componentes, motores monofásicos y trifásicos, ocho arranques con simulador, 20 arranques paso a paso (10 monofásicos y 10 trifásicos) con diagramas y cableado, puntas de motores de 4, 6, 9 y 12, aparatos de protección, mando y campo con dibujo, presupuesto, ejemplos de cálculo, tablero, cálculo de partida, montaje y fallas.</p></div>
  <div class="caja"><h3>Lo que no</h3><p>No es un título ni habilita para ejercer. Variadores, arrancadores suaves y PLC se ven como introducción, sin programación avanzada. No cubre media tensión ni diseño completo de tableros. El contenido no ha sido revisado todavía por un electricista: mira <a href="#revisar">los puntos por revisar</a>.</p></div>`,
  constancia:n => `completó los ${n} módulos del curso de comandos eléctricos`,
  aviso:'Autoestudio. No es un título ni habilita para trabajar en instalaciones eléctricas.',
  examenes:{
    final:{ t:'Examen final de comandos eléctricos', n:40, min:50 },
    empresa:{ t:'Examen de componentes', n:25, min:30, base:['contactos','contactor','protecciones','termico','temporizadores','diagramas'] },
    mikrotik:{ t:'Examen de arranques', n:25, min:30, base:['directo','dossitios','inversion','estrella','bomba','secuencia','monoinversion', ...Array.from({ length:20 }, (_, i) => 'a' + String(i + 1).padStart(2, '0'))] }
  }
});
