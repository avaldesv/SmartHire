export const PUBGEN_DIALOG_TITLE = $localize`:@@publicationGenerate.dialogTitle:Generar publicación`;
export const PUBGEN_CONTACT_SECTION = $localize`:@@publicationGenerate.contact.section:Contacto en el anuncio`;

export const PUBGEN_FIELD_EMAIL = $localize`:@@publicationGenerate.field.email:Correo de contacto`;
export const PUBGEN_FIELD_PHONE = $localize`:@@publicationGenerate.field.phone:Teléfono de contacto`;
export const PUBGEN_FIELD_FORMAT = $localize`:@@publicationGenerate.field.format:Tipo de documento`;

export const PUBGEN_DIAL_CODES_ERROR = $localize`:@@publicationGenerate.errors.dialCodes:No se pudieron cargar los prefijos telefónicos`;
export const PUBGEN_TEMPLATES_CHECK_ERROR = $localize`:@@publicationGenerate.errors.templatesCheck:No se pudo verificar las plantillas de publicación`;

export const PUBGEN_FORMAT_JPG = $localize`:@@publicationGenerate.format.jpg:JPG`;
export const PUBGEN_FORMAT_PDF = $localize`:@@publicationGenerate.format.pdf:PDF`;

export const PUBGEN_CLOSE = $localize`:@@publicationGenerate.close:Cerrar`;
export const PUBGEN_DOWNLOAD = $localize`:@@publicationGenerate.download:Descargar`;

export const PUBGEN_WHATSAPP_SECTION = $localize`:@@publicationGenerate.whatsapp.section:Compartir`;
export const PUBGEN_EMAIL_SECTION = $localize`:@@publicationGenerate.email.section:Enviar`;
export const PUBGEN_FIELD_SHARE_EMAIL = $localize`:@@publicationGenerate.field.shareEmail:Correo destino`;
export const PUBGEN_SHARE_WHATSAPP = $localize`:@@publicationGenerate.share.whatsapp:Compartir`;
export const PUBGEN_SEND_EMAIL = $localize`:@@publicationGenerate.share.email:Enviar`;
export const PUBGEN_SHARE_JPG_HINT = $localize`:@@publicationGenerate.share.jpgHint:WhatsApp solo envía JPG; cambia el tipo de documento a JPG`;
export const PUBGEN_SHARE_SUCCESS_TITLE = $localize`:@@publicationGenerate.share.successTitle:Publicación enviada`;
export const PUBGEN_SHARE_SUCCESS_ASK = $localize`:@@publicationGenerate.share.successAsk:Publicación enviada por WhatsApp. ¿Desea enviar otra publicación?`;
export const PUBGEN_SHARE_SEND_ANOTHER = $localize`:@@publicationGenerate.share.sendAnother:Enviar otra`;
export const PUBGEN_SHARE_ERROR = $localize`:@@publicationGenerate.share.error:No se pudo compartir por WhatsApp`;
export const PUBGEN_SHARE_LOADING = $localize`:@@publicationGenerate.share.loading:Enviando por WhatsApp…`;
export const PUBGEN_EMAIL_SUCCESS_ASK = $localize`:@@publicationGenerate.email.successAsk:Publicación enviada por correo. ¿Desea enviar otra publicación?`;
export const PUBGEN_EMAIL_ERROR = $localize`:@@publicationGenerate.email.error:No se pudo enviar la publicación por correo`;
export const PUBGEN_EMAIL_LOADING = $localize`:@@publicationGenerate.email.loading:Enviando por correo…`;

export function pubgenEmailSubject(positionId: number): string {
  return $localize`:@@publicationGenerate.email.subject:Publicación posición ${positionId}:positionId:`;
}

export const PUBGEN_PREVIEW_TITLE = $localize`:@@publicationGenerate.preview.title:Vista previa`;
export const PUBGEN_PREVIEW_PDF_ARIA = $localize`:@@publicationGenerate.preview.pdfAria:Vista previa PDF`;
export const PUBGEN_PREVIEW_EMPTY = $localize`:@@publicationGenerate.preview.empty:Generando la vista previa…`;
export const PUBGEN_PREVIEW_MISSING_CONTACT = $localize`:@@publicationGenerate.preview.missingContact:Ingrese los datos para generar la vista previa.`;
export const PUBGEN_PREVIEW_LOADING = $localize`:@@publicationGenerate.preview.loading:Generando anuncio…`;

export const PUBGEN_ERROR_GENERATE = $localize`:@@publicationGenerate.errors.generate:No se pudo generar el anuncio`;
export const PUBGEN_CHANNELS_SUBTITLE = $localize`:@@publicationGenerate.channels.subtitle:Email y WhatsApp siempre están disponibles. Facebook aparece si la red está habilitada y hay un perfil activo.`;
export const PUBGEN_CHANNELS_ERROR = $localize`:@@publicationGenerate.channels.error:No se pudieron cargar las plataformas`;
export const PUBGEN_CHANNEL_EMAIL_NAME = $localize`:@@publicationGenerate.channels.emailName:Correo`;
export const PUBGEN_CHANNEL_EMAIL_HINT = $localize`:@@publicationGenerate.channels.emailHint:Plantillas de correo`;
export const PUBGEN_CHANNEL_WHATSAPP_HINT = $localize`:@@publicationGenerate.channels.whatsappHint:Plantillas de WhatsApp`;
export const PUBGEN_CHANNEL_FACEBOOK_HINT = $localize`:@@publicationGenerate.channels.facebookHint:Publicar en páginas`;
export const PUBGEN_COMPOSE_SUBTITLE = $localize`:@@publicationGenerate.compose.subtitle:Revisa el anuncio y completa los datos de envío`;
export const PUBGEN_FIELD_TEMPLATE = $localize`:@@publicationGenerate.field.template:Plantilla`;
export const PUBGEN_FIELD_TEMPLATES = $localize`:@@publicationGenerate.field.templates:Plantillas`;
export const PUBGEN_BACK = $localize`:@@publicationGenerate.back:Volver`;
export const PUBGEN_NEXT = $localize`:@@publicationGenerate.next:Siguiente`;
export const PUBGEN_TAB_CHANNEL = $localize`:@@publicationGenerate.tab.channel:Paso 1 Canal`;
export const PUBGEN_TAB_PREVIEW = $localize`:@@publicationGenerate.tab.preview:Paso 2 Vista previa`;
export const PUBGEN_TAB_PAGES = $localize`:@@publicationGenerate.tab.pages:Paso 3 Páginas de Facebook`;
export const PUBGEN_TABS_ARIA = $localize`:@@publicationGenerate.tabs.aria:Pasos de la publicación`;
export const PUBGEN_FACEBOOK_SECTION = $localize`:@@publicationGenerate.facebook.section:Facebook`;
export const PUBGEN_FIELD_CAPTION = $localize`:@@publicationGenerate.field.caption:Texto de la publicación`;
export const PUBGEN_FACEBOOK_VARIABLES_LABEL = $localize`:@@publicationGenerate.facebook.variablesLabel:Variables`;
export const PUBGEN_FACEBOOK_VARIABLES_HINT = $localize`:@@publicationGenerate.facebook.variablesHint:Haz clic para insertarlas en el texto. Se reemplazan al publicar.`;
export const PUBGEN_FACEBOOK_PAGES_SUBTITLE = $localize`:@@publicationGenerate.facebook.pagesSubtitle:Selecciona una o varias páginas`;
export const PUBGEN_FACEBOOK_PAGES_EMPTY = $localize`:@@publicationGenerate.facebook.pagesEmpty:No se encontraron páginas para los perfiles configurados`;
export const PUBGEN_PAGES_COL_PROFILE = $localize`:@@publicationGenerate.pages.col.profile:Perfil`;
export const PUBGEN_PAGES_COL_PAGE = $localize`:@@publicationGenerate.pages.col.page:Página`;
export const PUBGEN_PAGES_SELECT_ALL_ARIA = $localize`:@@publicationGenerate.pages.selectAllAria:Seleccionar o quitar todas las páginas`;
export const PUBGEN_FACEBOOK_PAGES_ERROR = $localize`:@@publicationGenerate.facebook.pagesError:No se pudieron listar las páginas de Facebook`;
export const PUBGEN_FACEBOOK_PUBLISH = $localize`:@@publicationGenerate.facebook.publish:Publicar selección`;
export const PUBGEN_FACEBOOK_SENT = $localize`:@@publicationGenerate.facebook.sent:La publicación se envió a Facebook. Te avisaremos cuando quede realizada.`;
export const PUBGEN_FACEBOOK_SUCCESS = $localize`:@@publicationGenerate.facebook.success:La publicación quedó realizada`;
export const PUBGEN_FACEBOOK_PARTIAL = $localize`:@@publicationGenerate.facebook.partial:Algunas páginas se publicaron y otras fallaron`;
export const PUBGEN_FACEBOOK_ERROR = $localize`:@@publicationGenerate.facebook.error:No se pudo publicar en Facebook`;
export const PUBGEN_FACEBOOK_IN_PROGRESS = $localize`:@@publicationGenerate.facebook.inProgress:Ya hay una publicación en Facebook en curso para esta posición`;
export const PUBGEN_NO_TEMPLATE_PLATFORM = $localize`:@@publicationGenerate.errors.noTemplatePlatform:No hay plantillas activas para esta plataforma`;

export function pubgenFacebookCaptionDefault(positionName: string): string {
  return $localize`:@@publicationGenerate.facebook.captionDefault:Estamos buscando ${positionName}:positionName:. Postúlate.`;
}

export const PUBGEN_SNACK_CLOSE = $localize`:@@common.close:Cerrar`;
