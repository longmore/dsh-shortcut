/** Serializable loader configuration for dsh-shortcut. */
import z from 'schemastery'

/** Browser preferences are origin-local, so the host plugin needs no configuration. */
export interface Config {}

/** Loader-visible configuration schema. */
export const Config: z<Config> = z.object({})
