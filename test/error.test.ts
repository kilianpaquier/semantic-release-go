import { describe, expect, test } from "bun:test"

import { getConfigError } from "../lib/error"

describe("getConfigError", () => {
    test("should have a valid commit error", () => {
        // Arrange
        const code = "EINVALIDCOMMIT"

        // Act
        const error = getConfigError("commit", true)

        // Assert
        expect(error.code).toEqual(code)
        expect(error.message).toContain("'commit'")
        expect(error.details).toContain("must be a non empty string")
        expect(error.details).toContain("true")
    })

    test("should have a valid token error", () => {
        // Arrange
        const code = "EINVALIDTOKEN"

        // Act
        const error = getConfigError("token", "shouldn't be logged")

        // Assert
        expect(error.code).toEqual(code)
        expect(error.message).toContain("'token'")
        expect(error.details).toContain("must be a non empty string")
        expect(error.details).not.toContain("shouldn't be logged")
    })

    test("should have a valid versioning mode error", () => {
        // Arrange
        const code = "EINVALIDVERSIONINGMODE"

        // Act
        const error = getConfigError("versioningMode", "some invalid versioning mode")

        // Assert
        expect(error.code).toEqual(code)
        expect(error.message).toContain("'versioningMode'")
        expect(error.details).toContain("must be one of 'bitbucket', 'bitbucket-cloud', 'gitea', 'github', 'gitlab'")
        expect(error.details).toContain("some invalid versioning mode")
    })

    test("should have a valid dryRun error", () => {
        // Arrange
        const code = "EINVALIDDRYRUN"

        // Act
        const error = getConfigError("dryRun", "some invalid dryRun")

        // Assert
        expect(error.code).toEqual(code)
        expect(error.message).toContain("'dryRun'")
        expect(error.details).toBeEmpty()
    })

    test("should have a valid repositoryUrl error", () => {
        // Arrange
        const code = "EINVALIDREPOSITORYURL"

        // Act
        const error = getConfigError("repositoryUrl", "some invalid repository url")

        // Assert
        expect(error.code).toEqual(code)
        expect(error.message).toContain("'repositoryUrl'")
        expect(error.details).toBeEmpty()
    })
})
