# Prompt para NotebookLM: diapositivas de persistencia bajo MVC con Scrum

Uso: generar en NotebookLM las diapositivas de apoyo para la clase de la guía **07**.

## 1. Fuentes que hay que cargar en el cuaderno

Crea un cuaderno nuevo en NotebookLM y sube estas fuentes (**Añadir fuente > Subir archivo** o **Texto copiado**):

| # | Fuente | Para qué sirve |
|---|---|---|
| 1 | `documentacion/07-scrum-persistencia-mvc.md` | Fuente principal: tema, Scrum, MVC, CRUD y código |
| 2 | `documentacion/00-arranque-del-ambiente.md` | Arquitectura y direcciones del ambiente |
| 3 | `backend/retos/models.py` (con `HistoriaUsuario` ya añadido) | Estructura de datos real |
| 4 | `backend/config/settings.py`, solo el bloque `DATABASES` | Conexión a la fuente de datos |
| 5 | [La Guía Scrum 2020 (PDF en español)](https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-Latin-South-American.pdf) | Definiciones oficiales de Scrum |

Si NotebookLM no acepta archivos `.md` o `.py`, abre el archivo en VS Code, copia el contenido y pégalo como **Texto copiado**. **No subas `backend\.env`** ni ningún archivo con contraseñas.

## 2. Cómo generarlas

1. En el panel **Studio**, elige **Presentación** (*Slide deck*) y pulsa el icono de lápiz para personalizarla.
2. Formato: **Presentación detallada**, que se puede proyectar en clase. Idioma: **español**.
3. Pega el prompt del apartado 3 en el cuadro de descripción y pulsa **Generar**.
4. Revisa las diapositivas: comprueba los nombres de archivos, modelos y comandos con la guía 07 antes de usarlas en clase.

Si tu versión de NotebookLM no tiene **Presentación**, pega el mismo prompt en el chat del cuaderno: obtendrás el guion diapositiva por diapositiva para armarlo en PowerPoint o Google Slides.

## 3. Prompt (copiar desde aquí)

El cuadro de personalización de NotebookLM admite poco texto, así que el prompt es corto. Los detalles (código, comandos, tablas) los toma de las fuentes.

```text
Presentación en español, 15 diapositivas, para estudiantes universitarios. Tema: "Persistencia
de datos en aplicaciones web bajo MVC: conexión a una fuente de datos, estructura de datos y
CRUD". Caso: la app Seguimiento de Retos (Django + MySQL + Ionic) adaptada a Scrum.
Orden: 1) portada; 2) qué es la persistencia; 3) Scrum básico; 4) mapeo Scrum-app (Reto =
producto, TareaSemanal = sprint, Avance = daily, HistoriaUsuario = backlog); 5) MVC y MTV de
Django; 6) MVC en el proyecto; 7) flujo de un clic hasta MySQL; 8) conexión .env-settings-MySQL;
9) modelo HistoriaUsuario y migraciones; 10) diagrama entidad-relación; 11) CRUD: ORM, SQL y
HTTP; 12) validación en el controlador; 13) Tablero Scrum; 14) demo de un sprint; 15) preguntas
de cierre.
Una idea por diapositiva, tablas y diagramas, poco código. Usa solo nombres de las fuentes.
```

## 4. Prompts complementarios (opcionales)

Pégalos en el chat del mismo cuaderno o en otras opciones de **Studio**:

- **Notas del presentador** (en el chat): `Escribe notas del presentador para cada diapositiva: qué decir y una pregunta para el grupo.`
- **Resumen en audio:** `10 minutos: cómo una historia de usuario recorre Modelo, Vista y Controlador hasta MySQL.`
- **Cuestionario:** `10 preguntas de opción múltiple sobre persistencia, MVC y CRUD, con explicación.`
- **Tarjetas didácticas:** `15 tarjetas sobre ORM, migración, clave foránea, CRUD, backlog, sprint y velocidad.`
