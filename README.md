# SkillMatch

SkillMatch es una plataforma web full stack de mentoria academica. Permite que estudiantes encuentren mentores, creen solicitudes de ayuda, agenden sesiones, dejen reviews y sigan su progreso desde un dashboard moderno. Tambien incluye experiencia diferenciada para mentores y un panel de administracion.

Este proyecto esta preparado para trabajarse en Windows con WebStorm.

## Stack

- Frontend: Angular moderno, standalone components, Angular Material, signals, ngx-translate, GSAP, AOS y CSS responsive.
- Backend: ASP.NET Core Web API, JWT, Swagger, arquitectura por capas y Entity Framework Core.
- Base de datos: MySQL, revisable desde MySQL Workbench.
- Roles: Student, Mentor y Admin.

## Estructura

```txt
skillMatch/
├── src/                       Angular frontend
├── public/i18n/               Traducciones EN/ES
├── backend/
│   ├── SkillMatch.Api         Controllers, Swagger, JWT y configuracion
│   ├── SkillMatch.Application Servicios, DTOs y casos de uso
│   ├── SkillMatch.Domain      Entidades y enums del dominio
│   ├── SkillMatch.Infrastructure EF Core, repositorios, seed y persistencia
│   └── SkillMatch.sln
└── README.md
```

## Requisitos

- Node.js y npm.
- Angular CLI desde el proyecto con `npm.cmd start`.
- .NET SDK instalado.
- MySQL Server activo.
- MySQL Workbench para revisar tablas y datos.

## Ejecutar En WebStorm

Abre la carpeta completa `skillMatch` en WebStorm y usa dos terminales integradas.

Frontend:

```powershell
npm install
npm.cmd start
```

Angular queda en:

```txt
http://localhost:4200
```

Backend:

```powershell
cd backend
dotnet restore
dotnet run --project SkillMatch.Api
```

Swagger queda en:

```txt
http://localhost:5201/swagger
```

Health check:

```txt
http://localhost:5201/api/health
```

## MySQL Workbench

Crea la base si todavia no existe:

```sql
CREATE DATABASE IF NOT EXISTS skillmatch_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Verifica datos principales:

```sql
USE skillmatch_db;

SHOW TABLES;

SELECT Id, FullName, Email, Role, IsSuspended, CreatedAt
FROM Users
ORDER BY Id DESC;

SELECT Id, FullName, Title, Rating, SessionsCompleted, UserId
FROM MentorProfiles
ORDER BY Rating DESC;

SELECT Id, Title, Course, Skill, Status, StudentUserId, MentorProfileId, CreatedAt, UpdatedAt
FROM HelpRequests
ORDER BY Id DESC;

SELECT Id, MentorProfileId, DayOfWeek, StartTime, EndTime
FROM AvailabilitySlots
ORDER BY MentorProfileId, DayOfWeek, StartTime;

SELECT Id, HelpRequestId, MentorProfileId, StudentUserId, ScheduledAt, DurationMinutes, MeetingLink, Status
FROM MentoringSessions
ORDER BY ScheduledAt DESC;

SELECT Id, HelpRequestId, MentorProfileId, StudentUserId, Rating, Comment, CreatedAt
FROM Reviews
ORDER BY CreatedAt DESC;
```

## Cuentas Demo

La API asegura estas cuentas al iniciar:

```txt
Student: student@skillmatch.com / student123
Mentor:  mentor@skillmatch.com  / mentor123
Admin:   admin@skillmatch.com   / admin123
```

Tambien puedes crear cuentas nuevas desde Sign Up. El rol seleccionado define la experiencia interna.

## Flujo De QA

Student:

1. Iniciar sesion o crear cuenta Student.
2. Entrar a Mentors.
3. Elegir un mentor disponible.
4. Crear request, elegir horario y confirmar.
5. Revisar Requests y Dashboard.
6. Abrir detalle de request.
7. Avanzar el estado hasta completar.
8. Dejar review cuando corresponda.

Mentor:

1. Iniciar sesion o crear cuenta Mentor.
2. Revisar Dashboard de mentor.
3. Gestionar disponibilidad.
4. Revisar requests asignadas.
5. Abrir sesiones proximas.
6. Completar sesiones.
7. Validar que las metricas cambien.

Admin:

1. Iniciar sesion como `admin@skillmatch.com`.
2. Abrir Admin.
3. Filtrar usuarios por rol.
4. Cambiar roles.
5. Suspender y reactivar usuarios.
6. Revisar solicitudes.
7. Abrir y eliminar solicitudes cuando sea necesario.
8. Exportar CSV.

## Comandos De Verificacion

Frontend:

```powershell
npm.cmd run build
```

Backend:

```powershell
cd backend
dotnet build SkillMatch.Api\SkillMatch.Api.csproj
```

API:

```powershell
Invoke-RestMethod -Uri http://localhost:5201/api/health
```

## Problemas Comunes

Si `dotnet run --project SkillMatch.Api` muestra:

```txt
Failed to bind to address http://127.0.0.1:5201: address already in use
```

significa que el backend ya esta corriendo en el puerto `5201`. Puedes usar Swagger directamente o cerrar el proceso anterior.

Para encontrar el proceso:

```powershell
netstat -ano | findstr :5201
```

Para detenerlo:

```powershell
Stop-Process -Id PID
```

Reemplaza `PID` por el numero mostrado por `netstat`.

## Estado Tecnico

- Autenticacion con JWT.
- Rutas privadas protegidas.
- Dashboard conectado al usuario logueado.
- Requests persistidas en MySQL.
- Mentores conectados al backend.
- Perfiles Student y Mentor conectados al backend.
- Disponibilidad real de mentor.
- Flujo de sesiones con horario, meeting link y estado.
- Reviews conectadas a requests completadas.
- Panel Admin con usuarios, roles, suspensiones, solicitudes y exportacion.
- Interfaz responsive con tema oscuro premium, animaciones y microinteracciones.

