let minesUbication = [];
const sizeTablero = 4; 
const cantidadMinas = 1;
const totalCasillas = sizeTablero * sizeTablero;
let casillasRestantes = 0;

let tiempoInicio = null; 
let juegoIniciado = false; 
let juegoTerminado = false; 
let intervaloTiempo = null;

// ¡NUEVO CONTROL DE SEGURIDAD! Esperamos a que el HTML esté completamente listo
document.addEventListener('DOMContentLoaded', () => {
    
    const tablero = generarTablero(sizeTablero, cantidadMinas); 
    document.body.appendChild(tablero);
    
    // Calculamos los números internos
    numbersUbication(tablero);

    // Contamos las casillas seguras reales del DOM
    const todasLasCeldas = document.querySelectorAll('table td');
    casillasRestantes = Array.from(todasLasCeldas).filter(celda => celda.dataset.valor !== "mina").length;

    // Pintamos el récord inicial en la pantalla de forma segura
    actualizarVistaRecord();

    // REGISTRO DE CLICS: Ahora se añadirán con total seguridad
    todasLasCeldas.forEach((celda) => {
        celda.addEventListener('click', descubrir);
    });

    console.log("Juego inicializado y eventos de clic activados correctamente.");

    // Evento de clic derecho (Banderas)
    const table = document.querySelector("table");
    table.addEventListener("contextmenu", (evento) => {
        evento.preventDefault(); 
        if (juegoTerminado) return; // Si el juego terminó, bloqueamos banderas
    
        const celda = evento.target.closest('td');
        if (!celda) return; 
    
        if (celda.style.backgroundColor === 'white') return;
    
        if (celda.textContent === '🚩') {
            celda.textContent = ''; 
            celda.style.color = '';  
        } else {
            celda.textContent = '🚩'; 
            celda.style.color = 'red'; 
        }
    });

//    const reinicio = document.getElementById("reinicio");
//     reinicio.addEventListener("click", function() {
//         location.reload();
//     }) 
});



function generarTablero(size, mines){
    const tabla = document.createElement("table");
    minesUbication = ubicarMinas(mines, size);

    for(let i = 0; i < size; i++){
        const fila = document.createElement("tr");

        for(let j = 0; j < size; j++){
            const celda = document.createElement("td");

            // CORREGIDO: Comparación real de valores numéricos dentro del array
            if (minesUbication.some(pos => pos[0] === i && pos[1] === j)) {
                celda.dataset.valor = "mina";
            } else {
                celda.dataset.valor = "0"; 
            }

            fila.appendChild(celda);
        }
        tabla.appendChild(fila);
    }    
    return tabla;
}


function ubicarMinas(mines, size){
    let localMines = [];
    for(let i = 0; i < mines; i++){
        let fila, columna;
        do {
            fila = Math.floor(Math.random() * size);
            columna = Math.floor(Math.random() * size);
        } while(localMines.some(pos => pos[0] === fila && pos[1] === columna));
        
        localMines.push([fila, columna]);
    }
    return localMines;
}

function descubrir(evento) {
    if (juegoTerminado) return; // Bloqueo si ya se perdió o ganó

    const celda = evento.target.closest('td');
    if (!celda) return;

    if (!juegoIniciado) {
        tiempoInicio = Date.now(); 
        juegoIniciado = true;      
    }

    const filaIndex = celda.parentElement.rowIndex;
    const columnaIndex = celda.cellIndex;
    
    const tabla = celda.closest('table');
    revelarCasilla(tabla, filaIndex, columnaIndex);
}

function gameOver() {
    if (juegoTerminado) return; // Frenamos cualquier ejecución secundaria idéntica
    juegoTerminado = true;

    alert("GAME OVER 💥");

    const todasLasCeldas = document.querySelectorAll('table td');
    todasLasCeldas.forEach((celda) => {
        const minada = celda.dataset.valor;
        if (minada === "mina") {
            celda.style.backgroundColor = 'black';
            celda.style.color = 'white';
            celda.textContent = '💣'; 
        }
    });

    const tabla = document.querySelector('table');
    if (tabla) {
        tabla.style.pointerEvents = 'none';
    }
}

// Contamos los vecinos modificando el dataset sin romper la vista HTML
function numbersUbication(tabla){
    minesUbication.forEach((mina) => {
        for(let fila = -1; fila < 2; fila++){
            for(let columna = -1; columna < 2; columna++){
                const fIndex = mina[0] + fila;
                const cIndex = mina[1] + columna;

                // Verificamos límites del tablero (0 a 7)
                if (fIndex >= 0 && fIndex < sizeTablero && cIndex >= 0 && cIndex < sizeTablero) {
                    const filaTabla = tabla.rows[fIndex];
                    const celdaTabla = filaTabla.cells[cIndex];
                    
                    // Comprobamos el valor real oculto en el dataset
                    if (celdaTabla.dataset.valor !== "mina") {
                        let valor = Number(celdaTabla.dataset.valor);
                        valor++;
                        celdaTabla.dataset.valor = valor.toString(); // Guardamos el nuevo número oculto
                    }
                }               
            }
        }
    });
}

function revelarCasilla(tabla, f, c) {
    if (juegoTerminado) return;

    const fila = tabla.rows[f];
    if (!fila) return;
    const celda = fila.cells[c];
    if (!celda) return;

    if (celda.textContent === '🚩') return;
    if (celda.style.backgroundColor === 'white') return;

    const minada = celda.dataset.valor; 

    if (minada === "mina") {
        gameOver();
        return;
    }

    celda.style.backgroundColor = 'white';
    
    // Mostramos visualmente el número real que estaba en el dataset
    // Si es "0", dejamos la celda en blanco para cumplir las reglas clásicas del buscaminas
    celda.textContent = minada === "0" ? "" : minada; 

    casillasRestantes--; 

    console.log(casillasRestantes);
    if (casillasRestantes === 0) {
        victoria();
        return;
    }

    if (minada === "1") { celda.style.color = "green"; }
    else if (minada === "2") { celda.style.color = "blue"; }
    else if (minada === "3") { celda.style.color = "red"; }
    else if (minada >= "4") { celda.style.color = "orange"; }
    
    // Si es "0", expandimos recursivamente
    if (minada === "0") {
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue; 
                revelarCasilla(tabla, f + i, c + j);
            }
        }
    }
}

function victoria() {
    if (juegoTerminado) return;
    juegoTerminado = true;

    const tiempoFin = Date.now();
    const milisegundosTotales = tiempoFin - tiempoInicio;
    const segundosTotales = Math.floor(milisegundosTotales / 1000);

    const tabla = document.querySelector('table');
    if (tabla) tabla.style.pointerEvents = 'none';

    // === LÓGICA DE LOCALSTORAGE ===
    // 1. Creamos una clave única basada en la configuración actual (ej: "buscaminas_record_8_10")
    const claveRecord = `buscaminas_record_${sizeTablero}_${cantidadMinas}`;
    
    // 2. Intentamos obtener el récord anterior (si no existe, guardamos null)
    const recordAnterior = localStorage.getItem(claveRecord);
    let mensajeRecord = "";

    if (recordAnterior === null) {
        // Es la primera vez que se gana en esta dificultad
        localStorage.setItem(claveRecord, segundosTotales);
        mensajeRecord = `\n\n¡Has establecido el primer récord para este tablero! 🥇`;
    } else {
        const mejorTiempo = parseInt(recordAnterior);
        
        if (segundosTotales < mejorTiempo) {
            // El jugador ha superado el récord anterior
            localStorage.setItem(claveRecord, segundosTotales);
            mensajeRecord = `\n\n¡NUEVO RÉCORD PERSONAL! 🥳 (Superaste el anterior de ${mejorTiempo}s)`;
        } else {
            // No superó el récord, le mostramos cuál es el actual
            mensajeRecord = `\n\nEl récord actual para este tablero es de ${mejorTiempo} segundos.`;
        }
    }

    // Actualizamos el texto de la pantalla con el nuevo récord conseguido
    actualizarVistaRecord();

    setTimeout(() => {
        alert(`¡Felicidades! Has ganado la partida en ${segundosTotales} segundos. 🏆`);
    }, 100);
}

function actualizarVistaRecord() {
    const elementoRecord = document.getElementById('record');
    if (!elementoRecord) return;

    // Generamos la misma clave única basada en la dificultad actual
    const claveRecord = `buscaminas_record_${sizeTablero}_${cantidadMinas}`;
    const recordGuardado = localStorage.getItem(claveRecord);

    if (recordGuardado === null) {
        elementoRecord.textContent = "Record por establecer";
    } else {
        elementoRecord.textContent = `Record: ${recordGuardado}s`;
    }
}

