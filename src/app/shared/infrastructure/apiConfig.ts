/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { environment } from '../../../environments/environment';

/**
 * Base URL for the ASP.NET Core backend.
 *
 * @remarks
 * Resolved per build configuration from src/environments. Development serves
 * the backend locally with: dotnet run --project SkillMatch.Api
 */
export const API_BASE_URL = environment.apiBaseUrl;
