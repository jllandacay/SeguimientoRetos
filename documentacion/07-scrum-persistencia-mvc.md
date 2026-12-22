# Guía de clase: persistencia de datos bajo MVC con Scrum en Seguimiento de Retos

Fecha de revisión: 22 de diciembre de 2026. Plataforma: Windows 10/11 de 64 bits y PowerShell.

## Tema de la clase

**Persistencia de datos en aplicaciones web bajo Modelo-Vista-Controlador (MVC).**

- Conexión a una fuente de datos.
- Estructura básica de datos y operaciones de registro, consulta, actualización y eliminación de información (CRUD).

## Propósito y entrega

En esta práctica adaptarás **Seguimiento de Retos** a la metodología **Scrum**. Un reto pasa a ser un *producto* con su **Product Backlog** de historias de usuario, que se planifican en **sprints** de una semana y se mueven en un **tablero** *Por hacer → En progreso → Hecho*.

Scrum se usa aquí como hilo conductor: cada elemento de Scrum es un dato que hay que **guardar, consultar, actualizar y eliminar**. Al seguir una historia de usuario desde la pantalla hasta MySQL, verás qué hace cada capa de MVC.

Al terminar tendrás:

- El modelo `HistoriaUsuario` persistido en MySQL mediante el ORM de Django.
- El CRUD completo de historias en la API REST (`/api/historias/`) y una consulta de **velocidad del equipo**.
- La página **Tablero Scrum** en Ionic, que registra, consulta, actualiza y elimina historias.

Entrega un informe con las evidencias de la lista final. No incluyas contraseñas ni el contenido de `.env`.

## 0. Antes de empezar

Haz este apartado **antes de la clase**. Te deja el proyecto descargado, conectado a **tu** MySQL y en una rama propia. Cada equipo tiene su propio puerto, usuario y contraseña de MySQL, así que no copies los valores de otro compañero.

### 0.1. Requisitos

- Herramientas de la guía **02** instaladas: Git, MySQL 8.4, Python 3.12, Node.js e Ionic CLI.
- Contraseña del usuario `root` de MySQL, la que pusiste al instalarlo.
- No hace falta haber hecho las guías 03 a 06: su código ya viene en el repositorio.
- Para arrancar `runserver` e `ionic serve` cada día, usa la guía **00**, apartado 2.

### 0.2. Descargar el código y hacerlo tuyo

Vas a descargar el proyecto del docente **una sola vez**. Después lo desconectas de su repositorio y queda como **tu propio proyecto**, en tu equipo: todo lo que hagas se guarda en tu copia y no afecta al docente ni a tus compañeros.

> **Regla para todo el apartado 0:** después de cada comando, mira si aparece texto en **rojo**. Si aparece, detente y resuélvelo antes de seguir. Un error que pasa desapercibido hace fallar los pasos siguientes.

**A. Si ya tienes una carpeta `SeguimientoRetos`** de clases anteriores, renómbrala para conservarla. Si no la tienes, salta este paso.

Antes de renombrarla:

1. **Cierra VS Code por completo.** Windows no deja renombrar una carpeta que está abierta en un programa.
2. Detén `runserver` e `ionic serve` (`Ctrl+C`) y cierra las terminales que estén dentro de la carpeta.
3. Abre una **PowerShell nueva** desde el menú Inicio, no desde VS Code.

En esa PowerShell:

```powershell
Set-Location "$env:USERPROFILE\proyectos"
Rename-Item SeguimientoRetos SeguimientoRetos-anterior
Get-ChildItem -Directory
```

Resultado esperado: aparece `SeguimientoRetos-anterior` y **ya no existe** `SeguimientoRetos`.

Si aparece `The process cannot access the file because it is being used by another process`, todavía hay algo abierto dentro de la carpeta: cierra VS Code y las terminales, y repite. **No sigas con el paso B hasta que el cambio de nombre funcione**: si no, el clon falla porque la carpeta ya existe y el paso C desconectaría tu proyecto anterior en lugar del nuevo.

Haz los pasos B y C en esta misma PowerShell. El último comando, `code .`, vuelve a abrir VS Code con el proyecto nuevo.

**B. Descargar el proyecto:**

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\proyectos" | Out-Null
Set-Location "$env:USERPROFILE\proyectos"
git clone -b master --single-branch https://github.com/jllandacay/SeguimientoRetos.git
Set-Location SeguimientoRetos
```

**C. Desconectarlo del repositorio del docente:**

```powershell
git remote remove origin
git remote -v
code .
```

Resultado esperado: `git remote -v` no muestra nada y VS Code se abre con las carpetas `backend`, `documentacion` y `frontend`. Desde ahora el código es tuyo: tus `commit` se guardan solo en tu equipo y no necesitas `git push`.

Si `git commit` te pide tu nombre, configúralo una vez:

```powershell
git config --global user.name "Tu Nombre"
git config --global user.email "tu-correo@ejemplo.com"
```

**Si ya tenías un `.env` que funcionaba**, cópialo de la carpeta anterior y sáltate su configuración en el apartado 0.5:

```powershell
Copy-Item ..\SeguimientoRetos-anterior\backend\.env .\backend\.env
```

### 0.3. Tus datos de conexión

Django se conecta a MySQL con cinco valores. Anota los tuyos antes de seguir:

| Variable de `.env` | Valor de la clase | Cómo saber el tuyo |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | Igual para todos: MySQL está en tu propio equipo |
| `DB_PORT` | `3307` | Comando de abajo. Si instalaste MySQL con las opciones por defecto, suele ser `3306` |
| `DB_NAME` | `seguimiento_retos` | El nombre de la base que creaste en la guía 02 |
| `DB_USER` | `retos_app` | El usuario que creaste en la guía 02 |
| `DB_PASSWORD` | *(la tuya)* | La que pusiste en `IDENTIFIED BY`. Si no la recuerdas, cámbiala en el apartado 0.4 |

Comprueba que MySQL está encendido y en qué puerto escucha:

```powershell
Get-Service MySQL*
Select-String -Path "C:\ProgramData\MySQL\MySQL Server 8.4\my.ini" -Pattern '^port='
```

Resultado esperado: el servicio en `Running` y una línea como `port=3307`. Ese número es tu `DB_PORT`. Si el servicio está `Stopped`, inícialo desde una PowerShell abierta **como administrador** con `Start-Service MySQL84`.

> **En el resto de la guía**, cada vez que un comando `mysql` diga `-P 3307` o `-u retos_app`, cámbialos por tu puerto y tu usuario.

### 0.4. Base de datos, usuario y permisos

Haz este paso si es la primera vez, si no recuerdas la contraseña de `retos_app` o si Django te responde `Access denied`. Entra como `root` (cambia `3307` por tu puerto):

```powershell
$env:Path = "C:\Program Files\MySQL\MySQL Server 8.4\bin;" + $env:Path
mysql -h 127.0.0.1 -P 3307 -u root -p
```

Dentro de MySQL, cambia `TU_CLAVE` por una contraseña propia en las cuatro líneas que la tienen:

```sql
CREATE DATABASE IF NOT EXISTS seguimiento_retos
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'retos_app'@'127.0.0.1' IDENTIFIED BY 'TU_CLAVE';
CREATE USER IF NOT EXISTS 'retos_app'@'localhost' IDENTIFIED BY 'TU_CLAVE';
ALTER USER 'retos_app'@'127.0.0.1' IDENTIFIED BY 'TU_CLAVE';
ALTER USER 'retos_app'@'localhost' IDENTIFIED BY 'TU_CLAVE';

GRANT ALL PRIVILEGES ON seguimiento_retos.* TO 'retos_app'@'127.0.0.1', 'retos_app'@'localhost';
GRANT ALL PRIVILEGES ON `test_seguimiento_retos`.* TO 'retos_app'@'127.0.0.1', 'retos_app'@'localhost';

SHOW GRANTS FOR 'retos_app'@'127.0.0.1';
EXIT;
```

Qué hace cada parte:

- `IF NOT EXISTS` permite ejecutar el bloque aunque la base o el usuario ya existan.
- El usuario se crea para `127.0.0.1` y para `localhost` porque, según la configuración de cada equipo, MySQL identifica la conexión con uno u otro nombre. Si solo existe uno de los dos, aparece `Access denied for user 'retos_app'@'localhost'` aunque la contraseña sea correcta.
- `ALTER USER` fija la contraseña, también si el usuario ya existía con otra.
- El permiso sobre `test_seguimiento_retos` lo necesita `python manage.py test` (apartado 5.5), que crea y borra esa base temporal.

Resultado esperado: `SHOW GRANTS` muestra permisos sobre `seguimiento_retos` y sobre `test_seguimiento_retos`.

### 0.5. Backend: entorno virtual y archivo `.env`

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos\backend"
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Si ya tenías `.venv` de clases anteriores, salta `py -3.12 -m venv .venv`. Si PowerShell bloquea `Activate.ps1`, ejecuta `Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned` y repite la activación.

Crea tu `.env` a partir de la plantilla, si no lo tienes ya, y genera una clave secreta:

```powershell
if (-not (Test-Path .\.env)) { Copy-Item .\.env.example .\.env }
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
code .\.env
```

En `backend\.env` cambia **solo** estas líneas, con tus datos del apartado 0.3:

```text
DB_NAME=seguimiento_retos
DB_USER=retos_app
DB_PASSWORD='TU_CLAVE'
DB_HOST=127.0.0.1
DB_PORT=3307
SECRET_KEY='pega_aqui_la_clave_generada'
```

- Escribe la contraseña entre comillas simples, sobre todo si tiene `#`, espacios o `$`.
- No cambies `SEMESTRE_INICIO`, `SEMANA_DESDE` ni `SEMANA_HASTA`: definen las semanas, es decir los sprints, de toda la clase.
- Guarda con `Ctrl+S`. **El archivo `.env` no se sube a Git** ni se muestra en capturas o vídeos.

### 0.6. Comprobar la conexión y preparar la base

Con `(.venv)` activo y desde `backend`:

```powershell
python manage.py check --database default
python manage.py migrate
python manage.py createsuperuser
```

Resultado esperado: `System check identified no issues (0 silenced).`, migraciones `retos.0001` y `retos.0002` en `OK`, y el superusuario creado. Lo usarás para entrar en `/admin/`. Si ya tenías uno, salta `createsuperuser`.

| Si aparece | Significa | Solución |
|---|---|---|
| `(1045, "Access denied for user 'retos_app'@...")` | La contraseña de `.env` no coincide con la de MySQL | Repite el apartado 0.4 con la misma clave que pusiste en `DB_PASSWORD` |
| `(2002, ...)` o `(2003, "Can't connect ...")` | MySQL está detenido o `DB_PORT` no es tu puerto | Apartado 0.3 |
| `(1049, "Unknown database ...")` | La base no existe o `DB_NAME` está mal escrito | Apartado 0.4 |

### 0.7. Frontend: dependencias

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos\frontend"
npm.cmd ci
```

Resultado esperado: `added ... packages` sin errores. Tarda unos minutos la primera vez. Sin este paso, `npm run build` falla con `Could not find the '@angular/build:application' builder`.

### 0.8. Rama de trabajo

Desde la raíz `SeguimientoRetos`:

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos"
git status
git switch -c feature/scrum
```

Resultado esperado: `git status` dice `nothing to commit, working tree clean` y después aparece `Switched to a new branch 'feature/scrum'`.

Si aparece `fatal: a branch named 'feature/scrum' already exists`, ya habías creado la rama: entra en ella con `git switch feature/scrum`, sin `-c`.

### 0.9. Archivos de esta práctica

```text
SeguimientoRetos/
├── backend/retos/
│   ├── models.py          (se añade HistoriaUsuario)
│   ├── serializers.py     (se añade HistoriaUsuarioSerializer)
│   ├── views.py           (se añade HistoriaUsuarioViewSet y la acción velocidad)
│   ├── urls.py            (se registra /api/historias/)
│   ├── admin.py           (se registra HistoriaUsuario)
│   ├── tests.py           (pruebas CRUD)
│   └── migrations/0003_historiausuario.py   (la genera Django)
└── frontend/src/app/
    ├── core/modelos.ts            (interfaz HistoriaUsuario)
    ├── core/retos-api.service.ts  (métodos CRUD)
    ├── paginas/backlog.page.ts    (nuevo: Tablero Scrum)
    ├── paginas/reto-detalle.page.ts (botón hacia el tablero)
    └── app.routes.ts              (ruta retos/:id/backlog)
```

---

## Plan de la clase (para el docente)

Sesión de 120 minutos. La práctica guiada continúa como trabajo autónomo.

| Tiempo | Momento | Actividad | Apartado |
|---|---|---|---|
| 0–10 min | Activación | Pregunta: «Si cierro la app y apago la PC, ¿dónde quedan mis retos?» | 1.1 |
| 10–25 min | Scrum como dominio | Mapear Scrum sobre la app que ya tienen | 1.2 |
| 25–40 min | MVC en el proyecto | Recorrer el flujo de una petición por las capas | 1.3 |
| 40–55 min | Conexión a la fuente de datos | `.env` → `settings.py` → driver → MySQL | 2 |
| 55–75 min | Estructura de datos | Crear el modelo `HistoriaUsuario` y migrar | 3 |
| 75–95 min | CRUD en tres niveles | ORM (shell), SQL (MySQL) y HTTP (API) | 4 y 5 |
| 95–110 min | La vista | Tablero Scrum en Ionic | 6 |
| 110–120 min | Cierre | Preguntas de reflexión y evidencias | 9 |

Sugerencias didácticas:

- **Proyecta las tres terminales a la vez** (shell de Django, cliente MySQL y navegador) cuando hagas el CRUD del apartado 4: así se ve que la misma fila cambia por tres caminos.
- **Haz que el grupo trabaje como equipo Scrum durante la clase:** el docente es *Product Owner*, un estudiante es *Scrum Master* y el resto es el equipo. Las historias que se registren en la app deben ser las tareas reales de la práctica (por ejemplo, «Crear el modelo HistoriaUsuario»).
- **Repite la misma pregunta en cada apartado:** «¿en qué capa de MVC estamos?».

---

## 1. Conceptos

### 1.1. ¿Qué es la persistencia?

Un dato es **persistente** cuando sobrevive al programa que lo creó. Las variables de Angular o Python viven en memoria RAM y se pierden al cerrar la app. Para que un reto siga existiendo mañana hay que guardarlo en una **fuente de datos**: en este proyecto, la base de datos MySQL.

La persistencia en este proyecto tiene cuatro piezas:

| Pieza | Qué es | Dónde está |
|---|---|---|
| Motor de base de datos | Servidor MySQL 8.4 que guarda las tablas en disco | Servicio `MySQL84`, puerto de tu `DB_PORT` (en el aula, `3307`) |
| Driver | Biblioteca que habla el protocolo de MySQL desde Python | `mysqlclient` (`requirements.txt`) |
| ORM | Traduce clases y objetos Python a tablas y filas SQL | `django.db.models` |
| Modelo | Clase Python que describe una tabla | `backend\retos\models.py` |

### 1.2. Scrum aplicado a Seguimiento de Retos

Scrum organiza el trabajo en ciclos cortos llamados **sprints**. Al inicio de cada sprint el equipo elige, del **Product Backlog**, las historias que se compromete a terminar.

La app ya tiene casi todo. Solo falta el backlog:

| Concepto Scrum | En la app | Modelo Django | Estado |
|---|---|---|---|
| Producto / proyecto | Reto | `Reto` | Ya existe |
| Sprint (1 semana) | Semana 7 a 15 del periodo | `TareaSemanal` | Ya existe |
| Objetivo del sprint (*Sprint Goal*) | «Meta de la semana N» | `TareaSemanal.descripcion` | Ya existe |
| Avance del sprint | Porcentaje y semáforo de la semana | `TareaSemanal.porcentaje` | Ya existe |
| Daily Scrum (bitácora) | Avances del reto | `Avance` | Ya existe |
| Historia de usuario (*Product Backlog Item*) | Tarjeta del tablero | `HistoriaUsuario` | **Nuevo** |
| Product Backlog | Historias del reto sin sprint | `HistoriaUsuario` con `sprint = NULL` | **Nuevo** |
| Sprint Backlog | Historias asignadas a una semana | `HistoriaUsuario` con `sprint` | **Nuevo** |
| Tablero Scrum | Columnas Por hacer, En progreso y Hecho | `HistoriaUsuario.estado` | **Nuevo** |
| Velocidad del equipo | Puntos terminados por sprint | Consulta `GROUP BY` | **Nuevo** |
| Sprint Review / Retrospectiva | Dashboard y reflexión de la semana | Guía 06 | Ya existe |

Una historia de usuario se escribe con la plantilla:

> **Como** *estudiante*, **quiero** *registrar mi avance diario*, **para** *saber si voy a cumplir la meta de la semana*.

Los **puntos de historia** estiman el esfuerzo con la serie de Fibonacci (1, 2, 3, 5, 8, 13). Son relativos: una historia de 8 puntos cuesta más o menos el doble que una de 3 o 5.

### 1.3. MVC en este proyecto

MVC separa la aplicación en tres responsabilidades:

- **Modelo:** los datos y sus reglas. Es lo único que habla con la base de datos.
- **Vista:** lo que ve el usuario. No sabe SQL ni dónde se guardan los datos.
- **Controlador:** recibe la acción del usuario, valida, pide al modelo que lea o escriba y devuelve el resultado a la vista.

En el proyecto, MVC se reparte entre el backend y el frontend:

| Capa MVC | Backend Django | Frontend Ionic/Angular |
|---|---|---|
| **Modelo** | `models.py` (ORM) + tablas MySQL | `core/modelos.ts` (forma de los datos) |
| **Controlador** | `urls.py` (enruta), `views.py` (ViewSets), `serializers.py` (valida y convierte a JSON) | Clase del componente (`backlog.page.ts`) + servicio `RetosApi` |
| **Vista** | JSON de la API (y el panel `/admin/`) | `template` HTML de la página |

> **Nota de vocabulario.** Django llama a su patrón **MTV** (*Model-Template-View*). Lo que Django llama *view* cumple el papel de **controlador** de MVC, y su *template* es la **vista**. En este proyecto la vista no es un template de Django: es la app Ionic, que recibe JSON.

Recorrido de una historia de usuario al pulsar **Agregar al backlog**:

```text
 VISTA                CONTROLADOR (frontend)           CONTROLADOR (backend)                 MODELO
 ─────                ──────────────────────           ─────────────────────                 ──────
 backlog.page.ts      BacklogPage.crear()              urls.py → /api/historias/
 (template)  ──clic──► RetosApi.crearHistoria() ─POST─► HistoriaUsuarioViewSet.create()
                                                        HistoriaUsuarioSerializer.validate()
                                                        serializer.save() ───────────────────► HistoriaUsuario
                                                                                               INSERT INTO MySQL
 tablero se ◄──recarga── 201 Created + JSON ◄──────────  Response(JSON) ◄──────────────────── fila con id
 actualiza
```

### 1.4. CRUD, SQL y HTTP

Cada operación CRUD tiene su equivalente en el ORM, en SQL y en la API REST:

| Operación | ORM de Django | SQL | HTTP (API REST) | Respuesta |
|---|---|---|---|---|
| **C**reate: registrar | `HistoriaUsuario.objects.create(...)` | `INSERT` | `POST /api/historias/` | `201 Created` |
| **R**ead: consultar | `.all()`, `.filter()`, `.get()` | `SELECT` | `GET /api/historias/` y `GET /api/historias/{id}/` | `200 OK` |
| **U**pdate: actualizar | `obj.save()`, `.update()` | `UPDATE` | `PUT` (completo) o `PATCH` (parcial) `/api/historias/{id}/` | `200 OK` |
| **D**elete: eliminar | `obj.delete()` | `DELETE` | `DELETE /api/historias/{id}/` | `204 No Content` |

---

## 2. Conexión a la fuente de datos

Ubicación: `backend`, con `(.venv)` activo (apartado 0.5).

La conexión ya funciona desde el apartado 0. Aquí se explica **cómo** funciona.

### 2.1. Recorrer la configuración

La conexión se define en tres lugares. Ábrelos en VS Code y señálalos en clase:

1. **`backend\.env`**: valores privados (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`). No se sube a Git.
2. **`backend\config\settings.py`**, diccionario `DATABASES` (cerca de la línea 79): lee esas variables e indica el motor `django.db.backends.mysql`, el juego de caracteres `utf8mb4` y el modo estricto.
3. **`backend\requirements.txt`**: la línea `mysqlclient==2.3.0` es el driver que usa ese motor.

### 2.2. Comprobar la conexión

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos\backend"
.\.venv\Scripts\Activate.ps1
python manage.py check --database default
python manage.py shell -c "from django.db import connection; connection.ensure_connection(); print('Conectado a', connection.vendor, connection.settings_dict['NAME'], 'puerto', connection.settings_dict['PORT'])"
```

Resultado esperado: `System check identified no issues (0 silenced).` y `Conectado a mysql seguimiento_retos puerto 3307`, con tu propio puerto.

Si aparece un error de conexión, revisa la tabla del apartado 0.6.

**Pregunta para el grupo:** ¿qué pasaría si la contraseña estuviera escrita en `settings.py` y el repositorio fuera público?

---

## 3. Estructura de datos: el modelo `HistoriaUsuario`

### 3.1. Escribir el modelo

Abre `backend\retos\models.py` y añade **al final del archivo**, después de la clase `TareaSemanal`:

```python
class HistoriaUsuario(models.Model):
    """Elemento del Product Backlog. Si tiene sprint, forma parte del Sprint Backlog."""

    class Estado(models.TextChoices):
        POR_HACER = 'POR_HACER', 'Por hacer'
        EN_PROGRESO = 'EN_PROGRESO', 'En progreso'
        HECHO = 'HECHO', 'Hecho'

    class Prioridad(models.IntegerChoices):
        ALTA = 1, 'Alta'
        MEDIA = 2, 'Media'
        BAJA = 3, 'Baja'

    PUNTOS = [(p, str(p)) for p in (1, 2, 3, 5, 8, 13)]

    reto = models.ForeignKey(Reto, on_delete=models.CASCADE, related_name='historias')
    sprint = models.ForeignKey(
        TareaSemanal,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='historias',
        help_text='Semana (sprint) en la que se trabajará. Vacío = Product Backlog.',
    )
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField(blank=True, help_text='Como… quiero… para…')
    criterios_aceptacion = models.TextField(blank=True)
    puntos = models.PositiveSmallIntegerField(choices=PUNTOS, default=1)
    prioridad = models.PositiveSmallIntegerField(
        choices=Prioridad.choices, default=Prioridad.MEDIA
    )
    estado = models.CharField(
        max_length=12, choices=Estado.choices, default=Estado.POR_HACER
    )
    creado = models.DateTimeField(auto_now_add=True)
    actualizado = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['prioridad', 'id']
        verbose_name = 'historia de usuario'
        verbose_name_plural = 'historias de usuario'

    def __str__(self):
        return f'{self.reto} - {self.titulo}'
```

Explica en clase cada decisión:

| Línea | Qué significa en la base de datos | Por qué |
|---|---|---|
| `ForeignKey(Reto, on_delete=CASCADE)` | Columna `reto_id` con clave foránea | Si se borra el reto (producto), se borra su backlog |
| `ForeignKey(TareaSemanal, null=True, on_delete=SET_NULL)` | Columna `sprint_id` que acepta `NULL` | `NULL` = está en el Product Backlog. Si desaparece el sprint, la historia vuelve al backlog en vez de perderse |
| `TextChoices` / `IntegerChoices` | `VARCHAR` / `SMALLINT` con valores permitidos | Las columnas del tablero y la prioridad son listas cerradas |
| `choices=PUNTOS` | `SMALLINT UNSIGNED` | Solo valores de Fibonacci |
| `auto_now_add` / `auto_now` | `DATETIME` | Django rellena las fechas de creación y modificación |
| `ordering = ['prioridad', 'id']` | `ORDER BY` por defecto | El backlog se lee siempre de mayor a menor prioridad |

### 3.2. Generar y aplicar la migración

```powershell
python manage.py makemigrations retos
python manage.py sqlmigrate retos 0003
python manage.py migrate
```

Resultado esperado:

- `makemigrations` crea `retos\migrations\0003_historiausuario.py`.
- `sqlmigrate` **muestra** (no ejecuta) el `CREATE TABLE retos_historiausuario` con las columnas y las claves foráneas `reto_id` y `sprint_id`. Proyéctalo: es el puente entre la clase Python y la tabla.
- `migrate` termina con `Applying retos.0003_historiausuario... OK`.

Si el número no es `0003`, usa el que indicó `makemigrations`.

### 3.3. Ver la tabla en MySQL

En una **segunda terminal**:

```powershell
$env:Path = "C:\Program Files\MySQL\MySQL Server 8.4\bin;" + $env:Path
mysql -h 127.0.0.1 -P 3307 -u retos_app -p seguimiento_retos -e "DESCRIBE retos_historiausuario; SHOW CREATE TABLE retos_historiausuario\G"
```

Cambia `3307` y `retos_app` por tu puerto y tu usuario (apartado 0.3). La contraseña que pide es la de `DB_PASSWORD`.

Resultado esperado: las columnas `id`, `titulo`, `descripcion`, `criterios_aceptacion`, `puntos`, `prioridad`, `estado`, `creado`, `actualizado`, `reto_id` y `sprint_id`, y dos `FOREIGN KEY`.

**Evidencia 1:** salida de `sqlmigrate` y de `DESCRIBE retos_historiausuario`.

### 3.4. Registrar el modelo en el administrador

En `backend\retos\admin.py`, cambia la primera importación:

```python
from .models import Avance, HistoriaUsuario, Reto, TareaSemanal
```

y añade al final:

```python
@admin.register(HistoriaUsuario)
class HistoriaUsuarioAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'reto', 'sprint', 'puntos', 'prioridad', 'estado')
    list_filter = ('estado', 'prioridad', 'reto')
    list_editable = ('estado',)
    search_fields = ('titulo', 'descripcion')
```

Abre `http://127.0.0.1:8000/admin/` y comprueba que aparece **Historias de usuario**. El administrador ya permite un CRUD completo: es la forma más rápida de ver el modelo en acción.

---

## 4. CRUD desde el ORM y desde SQL

Este apartado muestra que **el ORM genera SQL**. Ten abiertas a la vez la terminal de Django y la de MySQL.

### 4.1. CRUD con el ORM (shell de Django)

```powershell
python manage.py shell
```

Escribe línea por línea (no copies `>>>`):

```python
from retos.models import Reto, HistoriaUsuario

reto = Reto.objects.first()
sprint = reto.tareas.order_by('semana').first()
print(reto, '|', sprint)

# C: registrar
h = HistoriaUsuario.objects.create(
    reto=reto,
    titulo='Registrar mi avance diario',
    descripcion='Como estudiante quiero registrar mi avance para ver si cumplo la meta',
    puntos=3,
    prioridad=HistoriaUsuario.Prioridad.ALTA,
)
print(h.id, h.estado, h.sprint)

# R: consultar
print(HistoriaUsuario.objects.filter(reto=reto, sprint__isnull=True).count(), 'en el Product Backlog')
print(HistoriaUsuario.objects.filter(reto=reto).query)

# U: actualizar (Sprint Planning: la historia entra al sprint)
h.sprint = sprint
h.estado = HistoriaUsuario.Estado.EN_PROGRESO
h.save()
print(HistoriaUsuario.objects.get(pk=h.id).estado)

# D: eliminar
h.delete()
print(HistoriaUsuario.objects.filter(pk=h.id).exists())
exit()
```

Resultado esperado: un `id` nuevo con estado `POR_HACER` y sprint `None`; el `SELECT` generado por `.query`; `EN_PROGRESO` después de `save()`; y `False` después de `delete()`.

Si `reto` es `None`, no hay retos: crea uno desde la app o el administrador. Si `sprint` es `None`, abre el reto en la app y pulsa **Generar semanas**.

### 4.2. CRUD con SQL (cliente MySQL)

```powershell
mysql -h 127.0.0.1 -P 3307 -u retos_app -p seguimiento_retos
```

Igual que en 3.3: usa tu puerto y tu usuario. Si `mysql` no se reconoce, repite primero la línea `$env:Path = ...` del apartado 3.3.

```sql
SELECT id, titulo FROM retos_reto;

INSERT INTO retos_historiausuario
  (reto_id, sprint_id, titulo, descripcion, criterios_aceptacion, puntos, prioridad, estado, creado, actualizado)
VALUES
  (1, NULL, 'Ver el semaforo de mi semana', '', '', 5, 2, 'POR_HACER', NOW(), NOW());

SELECT id, titulo, estado, sprint_id FROM retos_historiausuario WHERE reto_id = 1;

UPDATE retos_historiausuario SET estado = 'HECHO' WHERE titulo = 'Ver el semaforo de mi semana';

DELETE FROM retos_historiausuario WHERE titulo = 'Ver el semaforo de mi semana';
EXIT;
```

Sustituye `1` por un `id` que exista en `retos_reto`.

**Pregunta para el grupo:** este `INSERT` aceptó `estado = 'HECHO'` sin problema, pero también aceptaría `'TERMINADO'`. ¿Qué capa impide ese valor cuando se usa la app? (Respuesta: el modelo y el serializador validan `choices`; MySQL no los conoce.)

**Evidencia 2:** captura del CRUD en el shell de Django y del CRUD en MySQL.

---

## 5. El controlador: API REST de historias

### 5.1. Serializador

En `backend\retos\serializers.py`, cambia la importación de modelos:

```python
from .models import Avance, HistoriaUsuario, Reto, TareaSemanal
```

y añade al final:

```python
class HistoriaUsuarioSerializer(serializers.ModelSerializer):
    sprint_semana = serializers.SerializerMethodField()

    class Meta:
        model = HistoriaUsuario
        fields = [
            'id', 'reto', 'sprint', 'sprint_semana', 'titulo', 'descripcion',
            'criterios_aceptacion', 'puntos', 'prioridad', 'estado',
            'creado', 'actualizado',
        ]
        read_only_fields = ['creado', 'actualizado']

    def get_sprint_semana(self, historia) -> int | None:
        return historia.sprint.semana if historia.sprint else None

    def validate(self, datos):
        reto = datos.get('reto', getattr(self.instance, 'reto', None))
        sprint = datos.get('sprint', getattr(self.instance, 'sprint', None))
        if sprint is not None and reto is not None and sprint.reto_id != reto.id:
            raise serializers.ValidationError(
                {'sprint': 'El sprint debe pertenecer al mismo reto que la historia.'}
            )
        return datos
```

La regla de `validate` es una **regla de negocio de Scrum**: una historia solo puede entrar en un sprint de su propio producto. Esa validación se hace en el controlador y no en la vista, para que nadie pueda saltarla, ni siquiera llamando a la API directamente.

### 5.2. ViewSet y consulta de velocidad

En `backend\retos\views.py`:

1. Cambia las importaciones de modelos y serializadores, y añade `Sum`:

```python
from django.db.models import Sum

from .models import Avance, HistoriaUsuario, Reto, TareaSemanal
from .semanas import crear_tareas_semanales
from .serializers import (
    AvanceSerializer,
    HistoriaUsuarioSerializer,
    RetoSerializer,
    TareaSemanalSerializer,
)
```

2. Dentro de la clase `RetoViewSet`, debajo del método `generar_semanas`, añade la acción de velocidad:

```python
    @action(detail=True, methods=['get'])
    def velocidad(self, request, pk=None):
        """Puntos de historia terminados en cada sprint (velocidad del equipo)."""
        filas = (
            self.get_object().historias
            .filter(estado=HistoriaUsuario.Estado.HECHO, sprint__isnull=False)
            .values('sprint__semana')
            .annotate(puntos=Sum('puntos'))
            .order_by('sprint__semana')
        )
        return Response([
            {'semana': f['sprint__semana'], 'puntos': f['puntos']} for f in filas
        ])
```

3. Al final del archivo, añade el ViewSet:

```python
class HistoriaUsuarioViewSet(viewsets.ModelViewSet):
    """Registrar, consultar, actualizar y eliminar historias de usuario."""

    queryset = HistoriaUsuario.objects.select_related('reto', 'sprint')
    serializer_class = HistoriaUsuarioSerializer
    filterset_fields = ['reto', 'sprint', 'estado', 'prioridad']
    search_fields = ['titulo', 'descripcion']
    ordering_fields = ['prioridad', 'puntos', 'estado']
    pagination_class = None
```

`ModelViewSet` ya trae las cinco acciones CRUD: `list`, `retrieve`, `create`, `update`/`partial_update` y `destroy`. `select_related` trae el reto y el sprint en la misma consulta SQL (con un `JOIN`), para no lanzar una consulta adicional por cada historia.

### 5.3. Ruta

En `backend\retos\urls.py`, cambia la importación y registra la ruta:

```python
from .views import AvanceViewSet, HistoriaUsuarioViewSet, RetoViewSet, TareaSemanalViewSet
```

```python
router.register('historias', HistoriaUsuarioViewSet)
```

Coloca el `register` debajo de `router.register('tareas', TareaSemanalViewSet)`.

### 5.4. Probar el CRUD por HTTP

Con `runserver` en marcha, abre `http://127.0.0.1:8000/api/docs/`. En Swagger aparece el grupo **historias** con `GET`, `POST`, `PUT`, `PATCH` y `DELETE`. Pruébalos desde ahí o desde PowerShell, en una segunda terminal:

```powershell
$api = 'http://127.0.0.1:8000/api'
(Invoke-RestMethod "$api/retos/").results | Select-Object id, titulo
```

Elige un `id` de reto y sustitúyelo en `$reto`:

```powershell
$reto = 1

# C: POST
$cuerpo = @{ reto = $reto; titulo = 'Ver mi tablero Scrum'; puntos = 5; prioridad = 1 } | ConvertTo-Json
$h = Invoke-RestMethod -Method Post -Uri "$api/historias/" -Body $cuerpo -ContentType 'application/json'
$h

# R: GET (lista filtrada y detalle)
Invoke-RestMethod "$api/historias/?reto=$reto" | Format-Table id, titulo, estado, sprint_semana
Invoke-RestMethod "$api/historias/$($h.id)/"

# U: PATCH (cambio parcial)
Invoke-RestMethod -Method Patch -Uri "$api/historias/$($h.id)/" -Body (@{ estado = 'HECHO' } | ConvertTo-Json) -ContentType 'application/json'

# Validación: estado inexistente -> 400 Bad Request
try { Invoke-RestMethod -Method Patch -Uri "$api/historias/$($h.id)/" -Body (@{ estado = 'TERMINADO' } | ConvertTo-Json) -ContentType 'application/json' } catch { $_.ErrorDetails.Message }

# D: DELETE
Invoke-RestMethod -Method Delete -Uri "$api/historias/$($h.id)/"
Invoke-RestMethod "$api/historias/?reto=$reto" | Measure-Object
```

Resultado esperado: la historia creada con `estado` `POR_HACER` y `sprint_semana` vacío; el `PATCH` devuelve `HECHO`; el estado inválido responde `400` con un mensaje en el campo `estado` (`"TERMINADO" no es una elección válida.`); y el `DELETE` no devuelve nada (`204`).

Evita tildes en los textos que envíes desde Windows PowerShell 5.1: puede codificarlos mal. Desde la app o desde Swagger no hay problema.

Consulta de velocidad: `http://127.0.0.1:8000/api/retos/1/velocidad/` (con el `id` de tu reto). Devuelve `[]` hasta que haya historias en estado `HECHO` con sprint asignado.

### 5.5. Pruebas automáticas

En `backend\retos\tests.py`, cambia la importación de modelos:

```python
from .models import HistoriaUsuario, Reto, TareaSemanal
```

y añade al final:

```python
class HistoriaUsuarioCrudTests(APITestCase):
    def setUp(self):
        self.reto = Reto.objects.create(titulo='Producto Scrum', fecha_inicio=HOY)
        self.sprint = TareaSemanal.objects.create(
            reto=self.reto, semana=7, fecha_inicio=HOY, fecha_fin=HOY + timedelta(days=6)
        )

    def test_crud_completo(self):
        lista = reverse('historiausuario-list')
        datos = {'reto': self.reto.id, 'titulo': 'Registrar avance', 'puntos': 3}

        creada = self.client.post(lista, datos, format='json')
        self.assertEqual(creada.status_code, status.HTTP_201_CREATED)
        self.assertEqual(creada.data['estado'], 'POR_HACER')
        detalle = reverse('historiausuario-detail', args=[creada.data['id']])

        self.assertEqual(len(self.client.get(lista, {'reto': self.reto.id}).data), 1)

        cambio = {'sprint': self.sprint.id, 'estado': 'HECHO'}
        actualizada = self.client.patch(detalle, cambio, format='json')
        self.assertEqual(actualizada.status_code, status.HTTP_200_OK)
        self.assertEqual(actualizada.data['sprint_semana'], 7)

        velocidad = self.client.get(reverse('reto-velocidad', args=[self.reto.id]))
        self.assertEqual(velocidad.data, [{'semana': 7, 'puntos': 3}])

        self.assertEqual(self.client.delete(detalle).status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(HistoriaUsuario.objects.exists())

    def test_rechaza_sprint_de_otro_reto(self):
        otro = Reto.objects.create(titulo='Otro producto', fecha_inicio=HOY)
        datos = {'reto': otro.id, 'sprint': self.sprint.id, 'titulo': 'Mal asignada'}
        respuesta = self.client.post(reverse('historiausuario-list'), datos, format='json')
        self.assertEqual(respuesta.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('sprint', respuesta.data)
```

Ejecuta:

```powershell
python manage.py test retos
```

Resultado esperado: todas las pruebas en `OK` (las 5 anteriores y las 2 nuevas). Las pruebas usan una base temporal `test_seguimiento_retos`, así que no tocan tus datos.

**Evidencia 3:** CRUD por HTTP (Swagger o PowerShell) y `python manage.py test retos` en `OK`.

---

## 6. La vista: Tablero Scrum en Ionic

Ubicación: `frontend`. Deja `runserver` en ejecución.

### 6.1. Modelo del frontend: `core\modelos.ts`

Añade al final de `frontend\src\app\core\modelos.ts`:

```ts
export type EstadoHistoria = 'POR_HACER' | 'EN_PROGRESO' | 'HECHO';

/** Orden de las columnas del tablero Scrum. */
export const ESTADOS_HISTORIA: EstadoHistoria[] = ['POR_HACER', 'EN_PROGRESO', 'HECHO'];

export const ETIQUETA_HISTORIA: Record<EstadoHistoria, string> = {
  POR_HACER: 'Por hacer',
  EN_PROGRESO: 'En progreso',
  HECHO: 'Hecho',
};

export const ETIQUETA_PRIORIDAD: Record<number, string> = { 1: 'Alta', 2: 'Media', 3: 'Baja' };

/** Serie de Fibonacci para estimar puntos de historia. */
export const PUNTOS_HISTORIA = [1, 2, 3, 5, 8, 13];

export interface HistoriaUsuario {
  id: number;
  reto: number;
  sprint: number | null; // null = Product Backlog
  sprint_semana: number | null;
  titulo: string;
  descripcion: string;
  criterios_aceptacion: string;
  puntos: number;
  prioridad: number;
  estado: EstadoHistoria;
  creado: string;
  actualizado: string;
}

export type NuevaHistoria = Omit<HistoriaUsuario, 'id' | 'sprint_semana' | 'creado' | 'actualizado'>;
```

### 6.2. Servicio: métodos CRUD en `core\retos-api.service.ts`

1. En la importación de `./modelos`, añade `HistoriaUsuario` y `NuevaHistoria`:

```ts
import {
  Avance, HistoriaUsuario, NuevaHistoria, NuevoAvance, NuevoReto, Pagina, Reto, TareaSemanal,
} from './modelos';
```

2. Dentro de la clase `RetosApi`, debajo del método `crearAvance`, añade:

```ts
  // --- Scrum: sprints e historias de usuario (CRUD) ---------------------------

  listarSprints(retoId: number): Observable<TareaSemanal[]> {
    const params = new HttpParams().set('reto', retoId);
    return this.http.get<TareaSemanal[]>(`${this.base}/tareas/`, { params });
  }

  listarHistorias(retoId: number): Observable<HistoriaUsuario[]> {
    const params = new HttpParams().set('reto', retoId);
    return this.http.get<HistoriaUsuario[]>(`${this.base}/historias/`, { params });
  }

  crearHistoria(datos: NuevaHistoria): Observable<HistoriaUsuario> {
    return this.http.post<HistoriaUsuario>(`${this.base}/historias/`, datos);
  }

  actualizarHistoria(id: number, cambios: Partial<NuevaHistoria>): Observable<HistoriaUsuario> {
    return this.http.patch<HistoriaUsuario>(`${this.base}/historias/${id}/`, cambios);
  }

  eliminarHistoria(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/historias/${id}/`);
  }
```

Cada método corresponde a un verbo HTTP y a una operación CRUD. El servicio no guarda estado ni muestra mensajes: solo habla con el backend.

### 6.3. Página: `paginas\backlog.page.ts`

Crea el archivo `frontend\src\app\paginas\backlog.page.ts`:

```ts
import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { BehaviorSubject, catchError, combineLatest, map, of, shareReplay, switchMap } from 'rxjs';

import {
  ESTADOS_HISTORIA,
  ETIQUETA_HISTORIA,
  ETIQUETA_PRIORIDAD,
  EstadoHistoria,
  HistoriaUsuario,
  NuevaHistoria,
  PUNTOS_HISTORIA,
} from '../core/modelos';
import { RetosApi, mensajeError } from '../core/retos-api.service';

/** En los <ion-select>, 0 representa "sin sprint" (Product Backlog). */
const SIN_SPRINT = 0;

interface Columna {
  estado: EstadoHistoria;
  historias: HistoriaUsuario[];
  puntos: number;
}

@Component({
  selector: 'app-backlog',
  imports: [
    AsyncPipe, ReactiveFormsModule, IonBackButton, IonBadge, IonButton, IonButtons, IonCard,
    IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCol, IonContent, IonGrid,
    IonHeader, IonInput, IonItem, IonList, IonRow, IonSelect, IonSelectOption, IonText,
    IonTextarea, IonTitle, IonToolbar,
  ],
  styles: `
    .columna { background: var(--ion-color-light); border-radius: 8px; padding: 8px; min-height: 120px; }
    .columna h3 { display: flex; justify-content: space-between; margin: 4px; }
    ion-card { margin: 8px 0; }
  `,
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="'/retos/' + id"></ion-back-button>
        </ion-buttons>
        <ion-title>Tablero Scrum</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- C: registrar una historia en el Product Backlog -->
      <form [formGroup]="form" (ngSubmit)="crear()">
        <ion-list>
          <ion-item>
            <ion-input label="Historia de usuario" labelPlacement="stacked" formControlName="titulo"
              [maxlength]="150" placeholder="Ej.: Registrar mi avance diario"></ion-input>
          </ion-item>
          <ion-item>
            <ion-textarea label="Como… quiero… para…" labelPlacement="stacked"
              formControlName="descripcion" [autoGrow]="true"></ion-textarea>
          </ion-item>
          <ion-item>
            <ion-select label="Puntos" formControlName="puntos">
              @for (p of puntos; track p) {
                <ion-select-option [value]="p">{{ p }}</ion-select-option>
              }
            </ion-select>
          </ion-item>
          <ion-item>
            <ion-select label="Prioridad" formControlName="prioridad">
              <ion-select-option [value]="1">Alta</ion-select-option>
              <ion-select-option [value]="2">Media</ion-select-option>
              <ion-select-option [value]="3">Baja</ion-select-option>
            </ion-select>
          </ion-item>
          <ion-item>
            <ion-select label="Sprint" formControlName="sprint">
              <ion-select-option [value]="sinSprint">Product Backlog</ion-select-option>
              @for (s of (sprints$ | async) ?? []; track s.id) {
                <ion-select-option [value]="s.id">Semana {{ s.semana }}</ion-select-option>
              }
            </ion-select>
          </ion-item>
        </ion-list>
        <ion-button expand="block" type="submit" [disabled]="form.invalid">Agregar al backlog</ion-button>
      </form>

      <!-- R: consultar las historias agrupadas por estado -->
      @if (tablero$ | async; as t) {
        <ion-grid>
          <ion-row>
            @for (col of t.columnas; track col.estado) {
              <ion-col size="12" size-md="4">
                <div class="columna">
                  <h3>{{ etiquetaEstado[col.estado] }} <ion-badge color="medium">{{ col.puntos }} pts</ion-badge></h3>

                  @for (h of col.historias; track h.id) {
                    <ion-card>
                      <ion-card-header>
                        <ion-card-title>{{ h.titulo }}</ion-card-title>
                        <ion-card-subtitle>
                          {{ h.puntos }} pts · {{ etiquetaPrioridad[h.prioridad] }} ·
                          {{ h.sprint_semana ? 'Sprint semana ' + h.sprint_semana : 'Product Backlog' }}
                        </ion-card-subtitle>
                      </ion-card-header>
                      <ion-card-content>
                        @if (h.descripcion) { <p>{{ h.descripcion }}</p> }

                        <!-- U: Sprint Planning (asignar sprint) -->
                        <ion-select label="Sprint" [value]="h.sprint ?? sinSprint"
                          (ionChange)="cambiarSprint(h, $any($event).detail.value)">
                          <ion-select-option [value]="sinSprint">Product Backlog</ion-select-option>
                          @for (s of t.sprints; track s.id) {
                            <ion-select-option [value]="s.id">Semana {{ s.semana }}</ion-select-option>
                          }
                        </ion-select>

                        <!-- U: mover en el tablero -->
                        <ion-button size="small" fill="outline" [disabled]="h.estado === 'POR_HACER'"
                          (click)="mover(h, -1)" aria-label="Mover a la columna anterior">◀</ion-button>
                        <ion-button size="small" fill="outline" [disabled]="h.estado === 'HECHO'"
                          (click)="mover(h, 1)" aria-label="Mover a la columna siguiente">▶</ion-button>

                        <!-- D: eliminar -->
                        <ion-button size="small" fill="clear" color="danger" (click)="eliminar(h)">Eliminar</ion-button>
                      </ion-card-content>
                    </ion-card>
                  } @empty {
                    <ion-text color="medium"><p>Sin historias.</p></ion-text>
                  }
                </div>
              </ion-col>
            }
          </ion-row>
        </ion-grid>
      } @else {
        <ion-text color="medium"><p>Cargando tablero…</p></ion-text>
      }
    </ion-content>
  `,
})
export class BacklogPage {
  private readonly api = inject(RetosApi);
  private readonly toast = inject(ToastController);
  private readonly alerta = inject(AlertController);
  protected readonly id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  protected readonly puntos = PUNTOS_HISTORIA;
  protected readonly sinSprint = SIN_SPRINT;
  protected readonly etiquetaEstado = ETIQUETA_HISTORIA;
  protected readonly etiquetaPrioridad = ETIQUETA_PRIORIDAD;

  /** shareReplay: el formulario y el tablero comparten una sola petición de sprints. */
  protected readonly sprints$ = this.api
    .listarSprints(this.id)
    .pipe(catchError(() => of([])), shareReplay(1));

  /** Cada next() vuelve a consultar el backend: así la vista refleja lo que hay en MySQL. */
  private readonly recargar$ = new BehaviorSubject<void>(undefined);

  protected readonly tablero$ = combineLatest([
    this.recargar$.pipe(switchMap(() => this.api.listarHistorias(this.id))),
    this.sprints$,
  ]).pipe(
    map(([historias, sprints]) => ({
      sprints,
      columnas: ESTADOS_HISTORIA.map((estado): Columna => {
        const delEstado = historias.filter((h) => h.estado === estado);
        return { estado, historias: delEstado, puntos: delEstado.reduce((s, h) => s + h.puntos, 0) };
      }),
    })),
    catchError((e) => {
      void this.mostrar(mensajeError(e), 'danger');
      return of(null);
    }),
  );

  protected readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    descripcion: new FormControl('', { nonNullable: true }),
    puntos: new FormControl(1, { nonNullable: true }),
    prioridad: new FormControl(2, { nonNullable: true }),
    sprint: new FormControl(SIN_SPRINT, { nonNullable: true }),
  });

  /** C: registrar. */
  protected crear(): void {
    const v = this.form.getRawValue();
    const nueva: NuevaHistoria = {
      reto: this.id,
      sprint: v.sprint || null,
      titulo: v.titulo,
      descripcion: v.descripcion,
      criterios_aceptacion: '',
      puntos: v.puntos,
      prioridad: v.prioridad,
      estado: 'POR_HACER',
    };
    this.api.crearHistoria(nueva).subscribe({
      next: () => {
        this.form.reset();
        this.recargar$.next();
        void this.mostrar('Historia agregada al backlog.', 'success');
      },
      error: (e) => void this.mostrar(mensajeError(e), 'danger'),
    });
  }

  /** U: mover a la columna anterior (-1) o siguiente (+1). */
  protected mover(h: HistoriaUsuario, paso: -1 | 1): void {
    const estado = ESTADOS_HISTORIA[ESTADOS_HISTORIA.indexOf(h.estado) + paso];
    this.actualizar(h, { estado }, `«${h.titulo}» → ${ETIQUETA_HISTORIA[estado]}.`);
  }

  /** U: Sprint Planning. */
  protected cambiarSprint(h: HistoriaUsuario, valor: number): void {
    const sprint = Number(valor) || null;
    if (sprint !== h.sprint) {
      this.actualizar(h, { sprint }, sprint ? 'Historia asignada al sprint.' : 'Historia devuelta al backlog.');
    }
  }

  /** D: eliminar, con confirmación. */
  protected async eliminar(h: HistoriaUsuario): Promise<void> {
    const confirmacion = await this.alerta.create({
      header: 'Eliminar historia',
      message: `¿Eliminar «${h.titulo}»? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.api.eliminarHistoria(h.id).subscribe({
              next: () => {
                this.recargar$.next();
                void this.mostrar('Historia eliminada.', 'success');
              },
              error: (e) => void this.mostrar(mensajeError(e), 'danger'),
            });
          },
        },
      ],
    });
    await confirmacion.present();
  }

  private actualizar(h: HistoriaUsuario, cambios: Partial<NuevaHistoria>, mensaje: string): void {
    this.api.actualizarHistoria(h.id, cambios).subscribe({
      next: () => {
        this.recargar$.next();
        void this.mostrar(mensaje, 'success');
      },
      error: (e) => void this.mostrar(mensajeError(e), 'danger'),
    });
  }

  private async mostrar(mensaje: string, color: 'success' | 'danger'): Promise<void> {
    const aviso = await this.toast.create({ message: mensaje, color, duration: 2500 });
    await aviso.present();
  }
}
```

Señala en clase las tres capas dentro del mismo archivo:

- **Vista:** el `template`. Solo muestra datos y emite eventos (`(click)`, `(ionChange)`, `(ngSubmit)`).
- **Controlador:** los métodos `crear`, `mover`, `cambiarSprint` y `eliminar`. Deciden qué pedir al backend.
- **Modelo:** no está aquí. Los datos llegan del backend y se guardan en MySQL; después de cada cambio, `recargar$.next()` vuelve a consultarlos. La pantalla nunca «inventa» el estado.

### 6.4. Ruta

En `frontend\src\app\app.routes.ts`, añade esta entrada **antes** de la ruta `retos/:id`:

```ts
  {
    path: 'retos/:id/backlog',
    loadComponent: () => import('./paginas/backlog.page').then((m) => m.BacklogPage),
  },
```

### 6.5. Botón en el detalle del reto

En `frontend\src\app\paginas\reto-detalle.page.ts`:

1. En la importación de `@angular/router` (línea 5), añade `RouterLink`:

```ts
import { ActivatedRoute, RouterLink } from '@angular/router';
```

2. En el arreglo `imports` del componente (líneas 47 a 52; `IonToolbar` está en la línea 51), añade `RouterLink` al final, después de `IonToolbar`.

3. En el `template`, dentro de la primera `<ion-card>` y justo antes de su cierre `</ion-card>` (después del bloque `@if (reto.descripcion) { ... }`; el cierre `</ion-card>` está en la línea 79), añade:

```html
          <ion-button fill="clear" [routerLink]="['/retos', reto.id, 'backlog']">
            Tablero Scrum
          </ion-button>
```

### 6.6. Compilar y probar

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos\frontend"
npm.cmd run build
ionic.cmd serve --project=frontend --port=8100
```

Abre `http://localhost:8100`, entra a un reto y pulsa **Tablero Scrum**. Simula un sprint completo:

1. **Product Backlog (C):** registra cuatro historias con distintos puntos y prioridades, sin sprint.
2. **Sprint Planning (U):** asigna dos de ellas a la semana actual.
3. **Daily Scrum (U):** mueve una a *En progreso* y otra a *Hecho* con ◀ y ▶. Los puntos de cada columna se recalculan.
4. **Persistencia (R):** recarga la página con `F5`. Todo sigue igual porque los datos vienen de MySQL.
5. **Eliminar (D):** borra una historia y confirma.
6. **Velocidad:** abre `http://127.0.0.1:8000/api/retos/{id}/velocidad/` y comprueba los puntos terminados del sprint.
7. **Las tres puertas:** busca la misma historia en `/admin/` y en MySQL (`SELECT * FROM retos_historiausuario;`).

Para Android, repite `npm.cmd run build` y `npx.cmd cap sync android` (guía 00, apartado 3).

**Evidencia 4:** tablero con historias en las tres columnas, la misma historia en MySQL y la respuesta de `/velocidad/`.

---

## 7. Guardar el trabajo

```powershell
Set-Location "$env:USERPROFILE\proyectos\SeguimientoRetos"
git add backend/retos frontend/src/app documentacion
git status
git commit -m "feat(scrum): agrega historias de usuario, tablero Scrum y velocidad del sprint"
```

Comprueba en `git status` que **no** aparecen `backend/.env` ni `backend/.venv`.

Cuando el docente lo indique, fusiona la rama en `master` y etiqueta la versión:

```powershell
git switch master
git merge --no-ff feature/scrum
git tag -a v1.2.0 -m "Seguimiento de retos con Scrum"
git log --oneline -3
```

---

## 8. Errores frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `Access denied for user 'retos_app'@'localhost'` (1045) | La contraseña de `.env` no coincide con la de MySQL, o el usuario solo existe para `127.0.0.1` | Apartado 0.4 |
| `Can't connect to MySQL server` (2002 o 2003) | MySQL detenido o `DB_PORT` distinto de tu puerto | Apartado 0.3 |
| `fatal: a branch named 'feature/scrum' already exists` | La rama ya existe | `git switch feature/scrum`, sin `-c` |
| `fatal: destination path 'SeguimientoRetos' already exists` al clonar | Ya tenías la carpeta | Apartado 0.2, paso A |
| `being used by another process` al renombrar la carpeta | VS Code o una terminal la tienen abierta | Ciérralos y renombra desde una PowerShell del menú Inicio (apartado 0.2, paso A) |
| `Cannot find path ...SeguimientoRetos-anterior\backend\.env` | El paso A no se completó | Apartado 0.2, paso A |
| `Permission denied` o `403` al hacer `git push` | Intentaste subir al repositorio del docente | No hace falta `git push`: tu trabajo se guarda con `git commit` en tu equipo (apartado 0.2, paso C) |
| `Could not find the '@angular/build:application' builder` | Faltan las dependencias del frontend | `npm.cmd ci` en `frontend` (apartado 0.7) |
| `Got an error creating the test database` (1044) | Falta el permiso sobre `test_seguimiento_retos` | Apartado 0.4 |
| `NameError: name 'TareaSemanal' is not defined` al migrar | `HistoriaUsuario` quedó encima de `TareaSemanal` | Mueve la clase al final de `models.py` |
| `No changes detected` en `makemigrations` | Archivo sin guardar o modelo en otra app | `Ctrl+S` en `models.py` y repite |
| `Table 'seguimiento_retos.retos_historiausuario' doesn't exist` | Falta `migrate` | `python manage.py migrate` |
| `404` en `/api/historias/` | Ruta sin registrar o servidor sin reiniciar | Revisa `retos\urls.py` (apartado 5.3) |
| `NoReverseMatch: 'historiausuario-list'` en las pruebas | Igual que el anterior | Apartado 5.3 |
| `400` con `{"sprint": [...]}` | El sprint es de otro reto | Elige una semana del mismo reto |
| Lista vacía en *Sprint* del formulario | El reto no tiene semanas | En el detalle del reto, pulsa **Generar semanas** |
| `TS2305: Module '"../core/modelos"' has no exported member 'HistoriaUsuario'` | Falta el apartado 6.1 | Añade las interfaces y guarda |
| `NG8002: Can't bind to 'routerLink'` | Falta `RouterLink` en `imports` | Apartado 6.5, paso 2 |
| El tablero no cambia tras pulsar ▶ | Error HTTP silencioso | Revisa el aviso rojo y la terminal de `runserver` |

---

## 9. Cierre de la clase

### 9.1. Lista de entrega

- [ ] `sqlmigrate` y `DESCRIBE retos_historiausuario` (Evidencia 1).
- [ ] CRUD en el shell de Django y en MySQL (Evidencia 2).
- [ ] CRUD por HTTP y `python manage.py test retos` en `OK` (Evidencia 3).
- [ ] Tablero Scrum con un sprint simulado y la consulta de velocidad (Evidencia 4).
- [ ] Commit en la rama `feature/scrum` (captura de `git log --oneline -3`).

### 9.2. Preguntas de reflexión

1. **Persistencia:** ¿qué diferencia hay entre el arreglo de historias que tiene Angular en memoria y la tabla `retos_historiausuario`? ¿Qué pasa con cada uno al pulsar `F5`?
2. **Conexión:** ¿qué archivos tendrías que cambiar para usar PostgreSQL en lugar de MySQL? ¿Tendrías que cambiar `models.py` o la app Ionic? ¿Por qué?
3. **Estructura de datos:** ¿por qué `sprint` usa `SET_NULL` y `reto` usa `CASCADE`? ¿Qué pasaría en Scrum si fuera al revés?
4. **MVC:** ubica cada archivo de la práctica en su capa (Modelo, Vista o Controlador). ¿Por qué la regla «el sprint debe ser del mismo reto» está en el serializador y no en la página?
5. **CRUD:** ¿cuándo usarías `PUT` y cuándo `PATCH`? ¿Qué operación hace la app al mover una tarjeta?
6. **Scrum:** con la consulta de velocidad de dos o tres sprints, ¿cuántos puntos debería comprometer el equipo en el siguiente sprint? ¿Qué información de Scrum *no* guarda todavía la app (por ejemplo, roles o impedimentos) y cómo la modelarías?

### 9.3. Reto opcional

Añade un modelo `Impedimento` (bloqueos reportados en el Daily Scrum), con `historia` (FK), `descripcion`, `resuelto` (booleano) y `creado`, y expón su CRUD en `/api/impedimentos/`. Aplica los mismos pasos: modelo → migración → serializador → ViewSet → ruta → prueba.

## Fuentes oficiales y referencias

**Scrum:**

- [La Guía Scrum 2020 (español)](https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-Latin-South-American.pdf)

**Django y persistencia:**

- [Modelos](https://docs.djangoproject.com/en/5.2/topics/db/models/) · [Consultas (ORM)](https://docs.djangoproject.com/en/5.2/topics/db/queries/) · [Migraciones](https://docs.djangoproject.com/en/5.2/topics/migrations/)
- [Bases de datos: notas de MySQL](https://docs.djangoproject.com/en/5.2/ref/databases/#mysql-notes)
- [Django REST Framework: ViewSets](https://www.django-rest-framework.org/api-guide/viewsets/) · [Serializadores](https://www.django-rest-framework.org/api-guide/serializers/)

**HTTP y frontend:**

- [Métodos de petición HTTP (MDN)](https://developer.mozilla.org/es/docs/Web/HTTP/Methods)
- [Angular: HttpClient](https://angular.dev/guide/http) · [Ionic: ion-select](https://ionicframework.com/docs/api/select)
