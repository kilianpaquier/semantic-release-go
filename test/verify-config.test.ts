import { VersioningMode } from "../lib/models/config"
import { describe, expect, test } from "bun:test"
import { ensureDefault, verifyConfig } from "../lib/verify-config"

import { getConfigError } from "../lib/error"

describe("ensureDefault", () => {
    test("should be fine without inputs", () => {
        // Act
        const actual = ensureDefault({}, {})

        // Assert
        expect(actual).toEqual({
            commit: "",
            dryRun: false,
            repositoryUrl: "",
            token: "",
            versioningMode: VersioningMode.NULL,
        })
    })

    test("should be fine with inputs", () => {
        // Act
        const actual = ensureDefault({
            repositoryUrl: "some repository url",
            token: "some token", // ensure it's not taken
            versioningMode: VersioningMode.MODULE,
        }, {})

        // Assert
        expect(actual).toEqual({
            commit: "",
            dryRun: true,
            repositoryUrl: "some repository url",
            token: "",
            versioningMode: VersioningMode.MODULE,
        })
    })
})

describe("verifyConfig", () => {
    const validConfig = ensureDefault({ versioningMode: VersioningMode.PACKAGE }, { GITHUB_TOKEN: "some token" })

    test("should throw an invalid commit with bad format", () => {
        // Arrange
        const config = ensureDefault({
            ...validConfig,
            // @ts-expect-error because we want to check invalid inputs
            commit: { key: "value" },
        }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.toThrowError(getConfigError("commit", config.commit).message)
    })

    test("should throw an invalid dryRun with bad format", () => {
        // Arrange
        const config = ensureDefault({
            ...validConfig,
            // @ts-expect-error because we want to check invalid inputs
            dryRun: { key: "value" },
        }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.toThrowError(getConfigError("dryRun", config.dryRun).message)
    })

    test("should throw an invalid versioning mode with bad format", () => {
        // Arrange
        const config = ensureDefault({
            ...validConfig,
            // @ts-expect-error because we want to check invalid inputs
            versioningMode: { key: "value" },
        }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.toThrowError(getConfigError("versioningMode", config.versioningMode).message)
    })

    test("should throw an invalid versioning mode with bad value", () => {
        // Arrange
        const config = ensureDefault({
            ...validConfig,
            // @ts-expect-error because we want to check invalid inputs
            versioningMode: "some invalid value",
        }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.toThrowError(getConfigError("versioningMode", config.versioningMode).message)
    })

    test("should be fine with minimal inputs", () => {
        // Arrange
        const config = ensureDefault({ repositoryUrl: "some repository url" }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.not.toThrow()
    })

    test("should be fine with some inputs", () => {
        // Arrange
        const config = ensureDefault({
            versioningMode: VersioningMode.MODULE,
            repositoryUrl: "some repository url",
        }, { GITHUB_TOKEN: "some token" })

        // Act
        const matcher = expect(() => verifyConfig(config))

        // Assert
        matcher.not.toThrow()
    })
})
