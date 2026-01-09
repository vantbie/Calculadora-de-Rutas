const readline = require("readline");
const obstaculos = [1, 2]; // 1 = edificio, 2 = agua

function preguntar(tex, min, max) {
    return new Promise(resolve => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        rl.question(tex, (respuesta) => {
            let num = Number(respuesta);
            rl.close(); // cerramos la interfaz antes de continuar

            //validamos que este dentro del laberinto
            if (isNaN(num) || num < min || num > max) {
                console.log(`Número inválido. Debe estar entre ${min} y ${max}.`);
                resolve(preguntar(tex, min, max)); // nueva llamada, nueva interfaz
            } else {
                resolve(num); // número válido
            }
        });
    });
}

function limpiar() {
    console.clear();
}

function crearMapa(filas, columnas){
    let mapa = [];
    for(let i = 0; i < filas; i++){
        mapa[i] = [];
        for(let j = 0; j < columnas; j++){
            mapa[i][j] = 0;  
        }  
    }
    return mapa;
}

function mostrarMapa(mapa, opciones = {}) {
    const { inicio, fin, ruta } = opciones;

    for (let i = 0; i < mapa.length; i++) {
        let filaVisual = mapa[i].map((valor, j) => {
            if (inicio && i === inicio[0] && j === inicio[1]) return '🚩';
            if (fin && i === fin[0] && j === fin[1]) return '🏁';
            if (ruta && ruta.some(([f, c]) => f === i && c === j)) return '🟩';
            if (valor === 0) return '⬜';
            if (valor === 1) return '🏢';
            if (valor === 2) return '💧';
            if (valor === 3) return '⛔';
        });
        console.log(filaVisual.join(' '));
    }
}


function colocarObstaculos(mapa, cantidad) {
    const filas = mapa.length;
    const columnas = mapa[0].length;

    for (let i = 0; i < cantidad; i++) {
        // Elegimos una posición aleatoria
        let fila = Math.floor(Math.random() * filas);
        let col = Math.floor(Math.random() * columnas);

        // Solo colocamos si la posición está libre (0)
        if (mapa[fila][col] === 0) {
            // Elegimos un tipo de obstáculo aleatorio
            let tipo = obstaculos[Math.floor(Math.random() * obstaculos.length)];
            mapa[fila][col] = tipo;
        } else {
            i--; // Si la celda ya tiene algo, repetimos el intento
        }
    }
}

async function pedirCoordenadasObstaculo(mapa,inicio, fin){
    while (true) {
            let fila = await preguntar(`Ingresa la fila del obstáculo (0-${mapa.length-1}): `, 0, mapa.length - 1);
            let col = await preguntar(`Ingresa la columna del obstáculo (0-${mapa[0].length-1}): `, 0, mapa[0].length - 1);

            // Validar que no pise inicio, fin o celda ocupada
            if (
                (fila === inicio[0] && col === inicio[1]) ||
                (fila === fin[0] && col === fin[1]) ||
                mapa[fila][col] !== 0) {
                    console.log("No se puede colocar aquí, ya hay un obstáculo o es inicio/fin. Intenta otra.\n");
                    continue; // vuelve a pedir fila y columna
                }

            // Coordenadas válidas
            return [fila, col];
        }
}

async function agregarObstaculoTemporal(mapa, ruta, inicio, fin) {
    let continuar = true;

    while (true) {
        // Preguntar si quiere seguir colocando obstáculos
        let opcion = await preguntar("¿Deseas agregar otro obstáculo? 1 = Si, 2 = No: ", 1, 2);
        if (opcion === 2) break;
        
        const [fila, col] = await pedirCoordenadasObstaculo(mapa, inicio, fin);

        // Colocar obstáculo
        mapa[fila][col] = 3;

        // Recalcular ruta solo si bloquea la ruta actual
        if (ruta && ruta.some(([r, c]) => r === fila && c === col)) {
            ruta = buscarRuta(mapa, inicio, fin);
            if (!ruta) {
                limpiar();
                console.log("La ruta fue bloqueada. No hay camino posible.");
                mostrarMapa(mapa, { inicio, fin });
                break; // salir del bucle si no hay ruta
            }
        }

        
        // Mostrar mapa actualizado
        limpiar();
        mostrarMapa(mapa, { inicio, fin, ruta });

    }

    return ruta; // devolvemos la ruta actualizada
}

async function pedirCoordenada(nombre, mapa) {
    while (true) {
        let fila = await preguntar(`Ingresa fila del ${nombre} (0-${mapa.length-1}): `, 0, mapa.length-1);
        let col = await preguntar(`Ingresa columna del ${nombre} (0-${mapa[0].length-1}): `, 0, mapa[0].length-1);

        if (mapa[fila][col] !== 0) {
            console.log("Esa posición está ocupada por un obstáculo. Intenta otra.");
        } else {
            return [fila, col]; // coordenadas válidas
        }
    }
}

function buscarRuta(mapa, inicio, fin) {
    const filas = mapa.length;
    const columnas = mapa[0].length;

    const queue = []; // cola de nodos a visitar
    const visitados = Array.from({length: filas}, () => Array(columnas).fill(false));
    const padres = Array.from({length: filas}, () => Array(columnas).fill(null));

    const [comienzoFila, comienzoCol] = inicio;
    const [finalFila, finalCol] = fin;

    queue.push([comienzoFila, comienzoCol]);
    visitados[comienzoFila][comienzoCol] = true;

    const direcciones = [
        [-1, 0], // arriba
        [1, 0],  // abajo
        [0, -1], // izquierda
        [0, 1]   // derecha
    ];

    while (queue.length > 0) {
        const [fila, col] = queue.shift();

        // Si se llega al destino reconstruimos la ruta
        if (fila === finalFila && col === finalCol) {
            const ruta = [];
            let actual = [fila, col];
            while (actual) {
                ruta.push(actual);
                actual = padres[actual[0]][actual[1]];
            }
            return ruta.reverse(); // ruta de inicio a fin
        }

        // vemos los vecinos
        for (const [df, dc] of direcciones) {
            const nuevaFila = fila + df;
            const nuevaCol = col + dc;

            // Verificar límites y obstáculos
            if (
                nuevaFila >= 0 && nuevaFila < filas &&
                nuevaCol >= 0 && nuevaCol < columnas &&
                !visitados[nuevaFila][nuevaCol] &&
                mapa[nuevaFila][nuevaCol] === 0 // solo caminos libres
            ) {
                queue.push([nuevaFila, nuevaCol]);
                visitados[nuevaFila][nuevaCol] = true;
                padres[nuevaFila][nuevaCol] = [fila, col];
            }
        }
    }

    // si es que no se encontro una ruta
    return null;
}

async function main() {
    const F = await preguntar("Ingresa número de filas (0-30): ", 0, 30);
    const C = await preguntar("Ingresa número de columnas (0-30): ", 0, 30);

    let mapa = crearMapa(F, C);

    const maxObstaculos = F * C - 10; 
    const cantidadObstaculos = await preguntar(`Ingresa la cantidad de obstáculos (1-${maxObstaculos}): `, 1, maxObstaculos);

    colocarObstaculos(mapa, cantidadObstaculos);
    mostrarMapa(mapa, {});
    console.log("\n");

    // Pedimos inicio y fin, validando que no sean obstáculo
    const inicio = await pedirCoordenada("inicio", mapa);
    console.log("\n");
    const fin = await pedirCoordenada("fin", mapa);
    console.log("\n");

    console.log("Inicio:", inicio);
    console.log("Fin:", fin);
    
    let ruta = buscarRuta(mapa, inicio, fin);
    // si no hay ruta termina el programa
    if (ruta === null) {
        console.log("No se puede encontrar ninguna ruta entre inicio y fin.");
        console.log("Programa finalizado.");
        mostrarMapa(mapa, {inicio,fin,ruta});
        return;
    }

    limpiar();
    mostrarMapa(mapa, {inicio,fin,ruta});

    ruta = await agregarObstaculoTemporal(mapa, ruta, inicio, fin);

    console.log("Programa finalizado");
    //mostrarMapa(mapa, { inicio, fin, ruta });
}

main();
