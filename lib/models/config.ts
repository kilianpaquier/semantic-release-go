/**
 * VersioningMode represents the available versioing mode with Go versioning.
 * 
 * @see https://go.dev/blog/v2-go-modules#major-version-strategies
 * @see https://go.dev/doc/modules/release-workflow#breaking
 */
export enum VersioningMode {
    MODULE = "module",
    PACKAGE = "package",
    NULL = "null",
}

/**
 * GoConfig represesents all the configurable fields (with some exceptions like token, debug and dryRun) for semantic-release-go.
 */
export interface GoConfig {
    commit: string
    dryRun: boolean // comes from semantic-release config
    repositoryUrl: string // comes from semantic-release config
    token: string
    versioningMode: VersioningMode
}

/**
 * Logger is a simple interface to ensure eslint doesn't show invalid errors with semantic-release context logger.
 */
export interface Logger {
    error(...data: any[]): void
    log(...data: any[]): void
    warn(...data: any[]): void
}

/**
 * defaultCommit is the default commit message for a merge commit.
 * It's interpolated by lodash before being used.
 */
export const defaultCommit = "chore(release): merge branch ${ from } into ${ to } [skip ci]" // eslint-disable-line no-template-curly-in-string
