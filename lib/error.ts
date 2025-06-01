import SemanticReleaseError from "@semantic-release/error"

import { GoConfig } from "./models/config"

/**
 * linkify returns the right link for semantic-release-go documentation according to input section.
 *
 * @param section the documented section to link.
 *
 * @returns the string link to documented section.
 */
const linkify = (section: string): string => `https://github.com/kilianpaquier/semantic-release-go/blob/master/README.md#${section}`

/**
 * ConfigError represents an error associated to a bad configuration.
 */
interface ConfigError {
    message: string
    details?: string
}

/**
 * configErrors is the global variable with all configuration key with their associated error.
 * It's used in GetConfigError function.
 */
const configErrors: { [k in keyof GoConfig]: (value?: any) => ConfigError } = {
    commit: (value: any) => ({
        details: `[Commit](${linkify("configuration")}) must be a non empty string. Provided value is ${JSON.stringify(value)}.`,
        message: `Invalid 'commit' configuration.`,
    }),
    // shouldn't happen since it comes from semantic-release config
    dryRun: () => ({
        message: "Invalid 'dryRun' configuration (coming from semantic-release options).",
    }),
    // shouldn't happen since it comes from semantic-release config
    repositoryUrl: () => ({
        message: "Invalid 'repositoryUrl' configuration (coming from semantic-release options).",
    }),
    token: () => ({
        details: `[Token](${linkify("configuration")}) must be a non empty string.`,
        message: "Invalid 'token' configuration.",
    }),
    versioningMode: (value: any) => ({
        details: `[VersioningMode](${linkify("configuration")}) must be one of 'module', 'package'. Provided value is ${JSON.stringify(value)}.`,
        message: `Invalid 'versioningMode' configuration.`,
    }),
}

/**
 * getConfigError returns the SemanticReleaseError associated to input configuration key.
 *
 * @param key the configuration key to retrieve the associated error.
 * @param value the bad value associated to key.
 *
 * @returns the SemanticReleaseError.
 */
export const getConfigError = (key: keyof GoConfig, value?: any): SemanticReleaseError => {
    const code = `EINVALID${key.toUpperCase()}`
    const error = configErrors[key](value)
    return new SemanticReleaseError(error.message, code, error.details)
}
