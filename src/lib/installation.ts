/** Le navigateur ne propose pas de lui-même d'installer le site : rien ne passe devant « Être rappelé ». L'installation reste dans son menu. */
export const SCRIPT_INSTALLATION = `;addEventListener("beforeinstallprompt",e=>e.preventDefault())`;
