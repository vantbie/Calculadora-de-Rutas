const { resolve } = require("path");
const readline = require("readline");

const f = 10;
const c = 15;

function preguntar(tex, min, max){
  return new Promise( resolve => {
    const rl = readline.createInterface( {input: process.stdin,output: process.stdout});

    rl.question(tex, (respuesta) => {
      let num = Number(respuesta);
      rl.close()

      if ( num > max || num < min) {
        console.log("Debe de estar dentro del laberinto ");
        resolve(preguntar(tex,min,max));
      }else{
        resolve(num);
      }
    })
  });
}

function rellenar( fila, columna){
  let mapa = [];
  for (let i = 0; i < fila; i++) {
    mapa[i] = [];
    let linea = "";
    for (let j = 0; j < columna; j++) {
      mapa[i][j] = 0;
      linea += mapa[i][j] + " ";
        
    }
    console.log(linea);
    //console.log("\n");
  }
}

async function main() {
  //const validacion1 = await preguntar("Coloque un numero para la fila: ",0,50);
  //const validacion2 = await preguntar("Coloque un numero para la columna: ",0,50);
  rellenar(f,c);
}

main();
