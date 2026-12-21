export const SOCIAL_PROFILES_PAGE_TITLE = $localize`:@@socialProfiles.pageTitle:Perfiles de plataformas`;
export const SOCIAL_PROFILES_NEW_BUTTON = $localize`:@@socialProfiles.newButton:Nuevo perfil`;
export const SOCIAL_PROFILES_COL_NAME = $localize`:@@socialProfiles.col.name:Nombre`;
export const SOCIAL_PROFILES_COL_PLATFORM = $localize`:@@socialProfiles.col.platform:Plataforma`;
export const SOCIAL_PROFILES_COL_TOKEN = $localize`:@@socialProfiles.col.token:Token`;
export const SOCIAL_PROFILES_COL_ACTIVE = $localize`:@@socialProfiles.col.active:Activo`;
export const SOCIAL_PROFILES_EMPTY = $localize`:@@socialProfiles.empty:No hay perfiles de plataformas configurados`;
export const SOCIAL_PROFILES_ERRORS_LIST = $localize`:@@socialProfiles.errors.list:No se pudieron cargar los perfiles`;
export const SOCIAL_PROFILES_ERRORS_SAVE = $localize`:@@socialProfiles.errors.save:No se pudo guardar el perfil`;
export const SOCIAL_PROFILES_ERRORS_DELETE = $localize`:@@socialProfiles.errors.delete:No se pudo eliminar el perfil`;
export const SOCIAL_PROFILES_ERRORS_LOAD = $localize`:@@socialProfiles.errors.load:No se pudo cargar el perfil`;
export const SOCIAL_PROFILES_ERRORS_NO_PLATFORMS = $localize`:@@socialProfiles.errors.noPlatforms:No hay redes sociales habilitadas para esta empresa`;
export const SOCIAL_PROFILES_SUCCESS_SAVED = $localize`:@@socialProfiles.success.saved:Perfil guardado`;
export const SOCIAL_PROFILES_SUCCESS_DELETED = $localize`:@@socialProfiles.success.deleted:Perfil eliminado`;
export const SOCIAL_PROFILES_CANCEL = $localize`:@@socialProfiles.cancel:Cancelar`;
export const SOCIAL_PROFILES_SAVE = $localize`:@@socialProfiles.save:Guardar`;
export const SOCIAL_PROFILES_SAVING = $localize`:@@socialProfiles.saving:Guardando...`;
export const SOCIAL_PROFILES_FIELD_NAME = $localize`:@@socialProfiles.field.name:Nombre`;
export const SOCIAL_PROFILES_FIELD_PLATFORM = $localize`:@@socialProfiles.field.platform:Plataforma`;
export const SOCIAL_PROFILES_FIELD_TOKEN = $localize`:@@socialProfiles.field.token:Token de acceso`;
export const SOCIAL_PROFILES_FIELD_TOKEN_HINT = $localize`:@@socialProfiles.field.tokenHint:Deja el token en blanco para conservar el actual`;
export const SOCIAL_PROFILES_FIELD_ACTIVE = $localize`:@@socialProfiles.field.active:Activo`;
export const SOCIAL_PROFILES_DIALOG_NEW = $localize`:@@socialProfiles.dialog.new:Nuevo perfil de plataforma`;
export const SOCIAL_PROFILES_DIALOG_EDIT = $localize`:@@socialProfiles.dialog.edit:Editar perfil de plataforma`;
export const SOCIAL_PROFILES_SEARCH = $localize`:@@socialProfiles.search:Buscar perfil`;

export function socialProfilesDeleteConfirm(name: string): string {
  return $localize`:@@socialProfiles.delete.confirm:¿Eliminar el perfil ${name}?`;
}
