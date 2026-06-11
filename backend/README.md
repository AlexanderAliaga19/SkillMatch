# SkillMatch Backend

Backend ASP.NET Core para SkillMatch. Esta preparado para trabajarse desde WebStorm en Windows usando la terminal integrada.

## Arquitectura

```txt
backend/
├── SkillMatch.Api              Controllers, Swagger, JWT y configuracion
├── SkillMatch.Application      Servicios, DTOs, contratos y casos de uso
├── SkillMatch.Domain           Entidades y enums del dominio
├── SkillMatch.Infrastructure   EF Core, repositorios, seed y persistencia
└── SkillMatch.sln
```

## Ejecutar

```powershell
cd backend
dotnet restore
dotnet build
dotnet run --project SkillMatch.Api
```

Swagger:

```txt
http://localhost:5201/swagger
```

Health:

```txt
http://localhost:5201/api/health
```

## Configurar MySQL

En MySQL Workbench:

```sql
CREATE DATABASE IF NOT EXISTS skillmatch_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

En `SkillMatch.Api/appsettings.json`, usa el provider MySQL y coloca tu password local:

```json
{
  "Database": {
    "Provider": "MySql"
  },
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=skillmatch_db;User=root;Password=TU_PASSWORD;"
  }
}
```

Al iniciar, la API crea tablas faltantes y asegura datos demo basicos.

## Cuentas Demo

```txt
Student: student@skillmatch.com / student123
Mentor:  mentor@skillmatch.com  / mentor123
Admin:   admin@skillmatch.com   / admin123
```

## Consultas Utiles

```sql
USE skillmatch_db;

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

## Endpoints Principales

```txt
GET    /api/health
POST   /api/auth/sign-in
POST   /api/auth/sign-up
GET    /api/mentors
GET    /api/mentors/{id}
GET    /api/requests
POST   /api/requests
GET    /api/requests/{id}
POST   /api/requests/{id}/assign-mentor
POST   /api/requests/{id}/mark-in-progress
POST   /api/requests/{id}/complete
GET    /api/dashboard/summary
GET    /api/profile/me
PUT    /api/profile/me
GET    /api/admin/summary
POST   /api/admin/users/{id}/suspend
POST   /api/admin/users/{id}/activate
PUT    /api/admin/users/{id}/role
DELETE /api/admin/requests/{id}
```

Las rutas privadas usan el usuario del JWT. Para probar desde Swagger, primero ejecuta `POST /api/auth/sign-in`, copia el token y usalo en `Authorize`.

## Puerto Ocupado

Si ves:

```txt
Failed to bind to address http://127.0.0.1:5201: address already in use
```

el API ya esta corriendo o quedo un proceso anterior vivo.

```powershell
netstat -ano | findstr :5201
Stop-Process -Id PID
```

Reemplaza `PID` por el numero que aparece escuchando en `5201`.

