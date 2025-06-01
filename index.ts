import { Branch, checkout, fetch, ls, version } from "./lib/git"
import { PrepareContext, VerifyConditionsContext } from 'semantic-release'
import { ensureDefault, verifyConfig } from "./lib/verify-config"

import SemanticReleaseError from "@semantic-release/error"
import debug from "debug"

import { GoConfig, Logger, VersioningMode } from "./lib/models/config"
import semver from "semver"

/**
 * prefix needs to be semantic-release:
 * @see https://github.com/semantic-release/semantic-release/blob/8940f32ccce455a01a4e32c101bb0f4a809ab00d/cli.js#L52
 */
const deblog = debug("semantic-release:go")

/**
 * verifyConditions is the exported function for semantic-release for verifyConditions lifecycle.
 *
 * It verifies the input plugin configuration and throws an error if it's not valid.
 *
 * @param globalConfig the semantic-release-go plugin configuration.
 * @param context the semantic-release context.
 *
 * @returns the validated configuration.
 *
 * @throws an exception in case the input semantic-release-go configuration is invalid
 * or missing inputs like tokens or URLs, etc.
 */
export const verifyConditions = async (globalConfig: GoConfig, context: VerifyConditionsContext): Promise<GoConfig> => {
    try {
        const stdout = await version(context.cwd, context.env);
        (context.logger as Logger).log(`Using git version: '${stdout}'.`)
    } catch (error) {
        throw new SemanticReleaseError("Failed to ensure git is spawnable by semantic-release-go process.", "EGITSPAWN", String(error))
    }

    const config = ensureDefault(globalConfig, context.env)

    // verifyConfig throws an exception in case the configuration is invalid
    // which will make semantic-release fail at verifyConditions step
    verifyConfig(config)

    return config
}

/**
 * prepare is the function for semantic-release prepare lifecycle.
 *
 * It updagres all go files with new major version when the release is behing prepared.
 *
 * @param globalConfig the semantic-release-go plugin configuration.
 * @param context the semantic-release context.
 */
export const prepare = async (globalConfig: GoConfig, context: PrepareContext) => {
    const logger = context.logger as Logger
    const config = await verifyConditions(globalConfig, context)

    // compare major part of previous and next release (the one being made)
    const lastMajor = semver.coerce(semver.major(context.lastRelease.version))!
    const nextMajor = semver.coerce(semver.major(context.nextRelease.version))!
    if (semver.eq(lastMajor, nextMajor)) {
        logger.log(`Next release '${context.nextRelease.version}' isn't major (previous is '${context.lastRelease.version}'), not doing anything.`)
        return // don't do anything if there's no major version being made
    }
    if (config.versioningMode !== VersioningMode.MODULE) {
        logger.log(`Versioning mode is '${config.versioningMode}',
            semantic-release-go only upgrades go.mod (and go files) imports on major upgrades with versioning mode '${VersioningMode.MODULE}'.`)
        return // don't do anything if versioning mode is not module (i.e. package)
    }

    // fetch remote and retrieve all remote branches
    const branches: Branch[] = []
    try {
        // ensure at any time and any moment that the fetch'ed remote url is the same as there
        // https://github.com/semantic-release/git/blob/master/lib/prepare.js#L69
        // it's to ensure that the commit done during @semantic-release/git is backmerged alongside the other commits
        await fetch(config.repositoryUrl, context.cwd, context.env)
        branches.push(...await ls(config.repositoryUrl, context.cwd, context.env))
    } catch (error) {
        throw new SemanticReleaseError("Failed to fetch git remote or list all branches.", "EFECTHLISTREMOTE", String(error))
    }

    // retrieve current released branch informations
    const release = branches.find(branch => branch.name === context.branch.name)
    if (!release) {
        deblog("released branch is not present in branches fetched from git '%j'", branches)
        throw new SemanticReleaseError("Failed to retrieve released branch last commit hash. This shouldn't happen.", "ELISTREMOTE")
    }

    // checkout to ensure released branch is up to date with last fetch'ed remote url
    try {
        await checkout(release, context.cwd, context.env)
    } catch (error) {
        throw new SemanticReleaseError(`Failed to checkout released branch '${release.name}'.`, "EFETCHCHECKOUT", String(error))
    }

    logger.log(`Performing go version upgrade on '${release.name}'.`)

}
