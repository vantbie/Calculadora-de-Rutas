# 🧭 Desafio 1: Motor de Búsqueda de Rutas

Este proyecto implementa un sistema inteligente de navegación capaz de encontrar el camino más corto entre dos puntos en un mapa generado dinámicamente, sorteando obstáculos fijos e imprevistos.

## ⚙️ ¿Qué hace este código?

El programa simula un entorno de navegación (un mapa de rejilla) donde:
1.  **Genera un terreno** de dimensiones variables definidas por el usuario.
2.  **Siembra obstáculos** aleatorios (edificios y agua) para crear un laberinto único en cada ejecución.
3.  **Calcula la ruta óptima** desde un punto de partida (🚩) hasta un destino (🏁).
4.  **Responde a cambios:** Permite al usuario colocar nuevos obstáculos en tiempo real. Si uno de estos bloquea el camino actual, el sistema recalcula instantáneamente una nueva ruta alternativa.

## 🧠 ¿Cómo se logró? 

La solución se construyó sobre tres pilares lógicos:

### 1. Modelado de Datos (La Matriz)
El mapa no es una imagen, sino una **matriz bidimensional (Array de Arrays)**. Esto permite tratar el terreno como coordenadas matemáticas `[fila, columna]`, donde cada celda almacena un valor numérico que representa su estado (0 = libre, 1 = edificio, 2 = agua, etc.).

### 2. El Algoritmo de Búsqueda (BFS)
Para garantizar matemáticamente la "ruta más corta" en un entorno no ponderado (donde moverse a cualquier casilla cuesta lo mismo), se implementó el algoritmo **Breadth-First Search (Búsqueda en Anchura)**:
* **Exploración por capas:** El algoritmo se expande desde el inicio como una onda, visitando todos los vecinos inmediatos antes de pasar a los siguientes.
* **Uso de Colas (Queue):** Se utiliza una estructura de datos tipo *FIFO (First In, First Out)* para gestionar el orden de visita de las celdas.

### 3. Backtracking (Reconstrucción del Camino)
El algoritmo no solo busca el final, sino que va dejando "migajas de pan". Se utiliza una matriz paralela de `padres` que registra desde qué celda se llegó a la actual. Una vez encontrado el destino, el código recorre esta cadena hacia atrás para dibujar la ruta definitiva.

### 4. Recálculo Dinámico
El sistema incluye una validación constante:
* Si se agrega un obstáculo nuevo, el código verifica si sus coordenadas coinciden con alguna parte de la ruta actual.
* Si hay coincidencia (bloqueo), se dispara nuevamente la función de búsqueda (`buscarRuta`) para hallar una alternativa sin reiniciar el programa.

---
*Desarrollado con lógica algorítmica pura en JavaScript.*
