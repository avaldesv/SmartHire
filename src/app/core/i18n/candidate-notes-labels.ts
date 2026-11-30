export const CANDIDATE_NOTES_TITLE = $localize`:@@candidates.notes.title:Notas del candidato`;
export const CANDIDATE_NOTES_TOOLTIP_HAS = $localize`:@@candidates.notes.tooltip.has:Ver notas del candidato`;
export const CANDIDATE_NOTES_TOOLTIP_NONE = $localize`:@@candidates.notes.tooltip.none:Agregar nota al candidato`;
export const CANDIDATE_NOTES_TOOLTIP_POSITION = $localize`:@@candidates.notes.tooltip.position:Ver notas de esta requisición`;
export const CANDIDATE_NOTES_COL_DATE = $localize`:@@candidates.notes.col.date:Fecha y hora`;
export const CANDIDATE_NOTES_COL_USER = $localize`:@@candidates.notes.col.user:Usuario`;
export const CANDIDATE_NOTES_COL_SCOPE = $localize`:@@candidates.notes.col.scope:Alcance`;
export const CANDIDATE_NOTES_COL_TEXT = $localize`:@@candidates.notes.col.text:Nota`;
export const CANDIDATE_NOTES_SCOPE_GLOBAL = $localize`:@@candidates.notes.scope.global:GLOBAL`;
export const CANDIDATE_NOTES_SHOW_MORE = $localize`:@@candidates.notes.showMore:Mostrar más`;
export const CANDIDATE_NOTES_SHOW_LESS = $localize`:@@candidates.notes.showLess:Mostrar menos`;
export const CANDIDATE_NOTES_ADD = $localize`:@@candidates.notes.add:Agregar nota`;
export const CANDIDATE_NOTES_EDIT = $localize`:@@candidates.notes.edit:Editar nota`;
export const CANDIDATE_NOTES_FIELD_TEXT = $localize`:@@candidates.notes.field.text:Texto de la nota`;
export const CANDIDATE_NOTES_EMPTY = $localize`:@@candidates.notes.empty:Este candidato no tiene notas registradas.`;
export const CANDIDATE_NOTES_LOAD_ERROR = $localize`:@@candidates.notes.loadError:No se pudo cargar las notas del candidato`;
export const CANDIDATE_NOTES_CREATE_ERROR = $localize`:@@candidates.notes.createError:No se pudo guardar la nota`;
export const CANDIDATE_NOTES_UPDATE_ERROR = $localize`:@@candidates.notes.updateError:No se pudo actualizar la nota`;
export const CANDIDATE_NOTES_DELETE_ERROR = $localize`:@@candidates.notes.deleteError:No se pudo eliminar la nota`;
export const CANDIDATE_NOTES_CREATE_SUCCESS = $localize`:@@candidates.notes.createSuccess:Nota guardada`;
export const CANDIDATE_NOTES_UPDATE_SUCCESS = $localize`:@@candidates.notes.updateSuccess:Nota actualizada`;
export const CANDIDATE_NOTES_DELETE_SUCCESS = $localize`:@@candidates.notes.deleteSuccess:Nota eliminada`;
export const CANDIDATE_NOTES_DELETE_CONFIRM_TITLE = $localize`:@@candidates.notes.deleteConfirmTitle:Eliminar nota`;
export const CANDIDATE_NOTES_DELETE_CONFIRM = $localize`:@@candidates.notes.deleteConfirm:¿Eliminar esta nota? Esta acción no se puede deshacer.`;
export const CANDIDATE_NOTES_ASSOCIATE_REQUISITION = $localize`:@@candidates.notes.associateRequisition:Asociar a esta requisición`;
export const CANDIDATE_NOTES_SAVE = $localize`:@@catalogs.common.save:Guardar`;
export const CANDIDATE_NOTES_CANCEL = $localize`:@@common.cancel:Cancelar`;
export const CANDIDATE_NOTES_CLOSE = $localize`:@@common.close:Cerrar`;
/** Scope label for a note row: GLOBAL or requisition number. */
export function candidateNoteScopeLabel(requisitionNo: string | null | undefined): string {
  const code = (requisitionNo ?? '').trim();
  return code ? code : CANDIDATE_NOTES_SCOPE_GLOBAL;
}