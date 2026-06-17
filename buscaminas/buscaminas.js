
//const size = prompt("Introduce el tamaño del tablero");
//const mines = prompt("Introduce el numero de minas que quieres que haya");

const tablero = generarTablero(8,4);

document.body.appendChild(tablero);

const celdas = document.querySelectorAll('table td');
celdas.forEach((celda) => {
  celda.addEventListener('click', descubrir);
});


function generarTablero(size, mines){

    const tabla = document.createElement("table");
    const minesUbication = ubicarMinas(mines, size);

    for(let i = 0; i < size; i++){
        const fila = document.createElement("tr");

        for(let j = 0; j < size; j++){
            const celda = document.createElement("td");

            if (minesUbication.some(pos => pos[0] === i && pos[1] === j)) {
                celda.textContent = "mina";
            }

            fila.appendChild(celda);
        }
        
        tabla.appendChild(fila);
    }    
    return tabla;

}

function ubicarMinas(mines, size){

    let minesUbication = [];

    for(let i = 0; i < mines; i++){
        let fila, columna;
        do{
            fila = Math.floor(Math.random() * size);
            columna = Math.floor(Math.random() * size);
        }while(minesUbication.some(pos => pos[0] === fila && pos[1] === columna));
        
        minesUbication.push([fila, columna]);
    }

    return minesUbication;

}

function descubrir(evento) {
    const celda = evento.target;
    const minada = celda.textContent;
    if(minada !== "mina"){
        celda.style.backgroundColor = 'white';
    }else{
        
        gameOver();

    }
}

function gameOver(){
    alert("GAME OVER");
        celdas.forEach((celda) => {
            const minada = celda.textContent;
            if(minada === "mina"){
                celda.style.backgroundColor = 'black';
                celda.style.color = 'white';
            }
            celda.removeEventListener("click",descubrir);
        })
}
