import { GoConfig, VersioningMode, defaultCommit } from "./models/config"
import { isBoolean, isString } from "lodash"

import AggregateError from "aggregate-error"
import SemanticReleaseError from "@semantic-release/error"

import { getConfigError } from "./error"
import { token } from "./git"

/**
 * stringNotEmpty validates that an input string is not empty.
 *
 * @param value the string to validate.
 *
 * @returns true if the input is not empty.
 */
const stringNotEmpty = (value: string) => value !== ""

/**
 * validVersioningMode validates an input string versioning mode.
 *
 * @param input the versioning mode to validate.
 *
 * @returns true if the input versioning mode is valid.
 */
const validVersioningMode = (input: VersioningMode): boolean => Boolean(Object.values(VersioningMode)
    .find(mode => input === mode && mode !== VersioningMode.NULL))

/**
 * ensureDefaults takes as input a partial configuration, alongside environment variables
 * and ensure all its fields are valued with the default value or with the input value.
 *
 * @param config the partial input configuration.
 * @param env the environment variables.
 *
 * @returns the full configuration with default values if necessary.
 */
export const ensureDefault = (config: Partial<GoConfig>, env: Record<string, string>): GoConfig => ({
    commit: config.commit ?? defaultCommit,
    dryRun: config.dryRun ?? false, // shouldn't happen since it comes from semantic-release config
    versioningMode: config.versioningMode ?? VersioningMode.NULL,
    repositoryUrl: config.repositoryUrl ?? "",
    token: token(env),
})

/**
 * verifyConfig validates an input full GoConfig.
 *
 * @param config the configuration to validate.
 */
export const verifyConfig = (config: GoConfig): void => {
    const validators: { [k in keyof GoConfig]: ((value: any) => boolean)[] } = {
        commit: [isString, stringNotEmpty],
        dryRun: [isBoolean], // shouldn't happen since it comes from semantic-release config
        versioningMode: [validVersioningMode],
        repositoryUrl: [isString, stringNotEmpty], // shouldn't happen since it comes from semantic-release config
        token: [isString, stringNotEmpty],
    }

    const errors = Object.entries(config).reduce((agg: SemanticReleaseError[], [option, value]) => {
        // @ts-expect-error option is a keyof GoConfig
        for (const validation of validators[option]) {
            if (!validation(value)) { // eslint-disable-line @typescript-eslint/no-unsafe-call
                // @ts-expect-error option is a keyof GoConfig
                return [...agg, getConfigError(option, value)]
            }
        }
        return agg
    }, [])
    if (errors.length > 0) {
        throw new AggregateError(errors)
    }
}
